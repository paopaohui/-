import React, { useEffect, useRef, useState, useMemo } from "react";
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { 
  Compass, 
  Sparkles, 
  Eye, 
  EyeOff, 
  Navigation, 
  RotateCcw, 
  Info, 
  HelpCircle, 
  Activity, 
  ChevronRight, 
  Globe 
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Star, Constellation } from "./types";
import { CONSTELLATIONS, ALL_STARS, ALL_CONSTELLATION_STARS, INDIVIDUAL_STARS } from "./data/stars";

// Utility to convert celestial coordinates (RA/Dec) to Cartesian 3D coordinates on a sphere
function celToCartesian(raHours: number, raMinutes: number, decDegrees: number, radius: number = 500) {
  const raRad = ((raHours + raMinutes / 60) * 15 * Math.PI) / 180;
  const decRad = (decDegrees * Math.PI) / 180;
  
  // X = R * cos(dec) * cos(ra)
  // Z = R * cos(dec) * sin(ra)
  // Y = R * sin(dec)
  const x = radius * Math.cos(decRad) * Math.cos(raRad);
  const z = radius * Math.cos(decRad) * Math.sin(raRad);
  const y = radius * Math.sin(decRad);
  
  return new THREE.Vector3(x, y, z);
}

// Generate procedurally styled star glow texture with a rich, soft, multi-layered halo
function createStarTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  
  const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  // Brilliant hyper-white core
  gradient.addColorStop(0, "rgba(255, 255, 255, 1)");
  // Inner hot-spot
  gradient.addColorStop(0.06, "rgba(255, 255, 255, 0.98)");
  // Mid-corona with subtle spectral cool-blue shifts
  gradient.addColorStop(0.18, "rgba(235, 245, 255, 0.85)");
  // Broad outer soft glow
  gradient.addColorStop(0.4, "rgba(165, 215, 255, 0.42)");
  // Volumetric dissipation zone
  gradient.addColorStop(0.7, "rgba(56, 189, 248, 0.12)");
  // Soft feathering boundaries
  gradient.addColorStop(1, "rgba(0, 0, 0, 0)");
  
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 128, 128);
  
  return new THREE.CanvasTexture(canvas);
}

// Procedural star surface noise texture
function createStarSurfaceTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, 128, 128);
  
  for (let i = 0; i < 40; i++) {
    const x = Math.random() * 128;
    const y = Math.random() * 128;
    const r = 5 + Math.random() * 15;
    const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, "rgba(230, 230, 230, 0.45)");
    grad.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  
  ctx.strokeStyle = "rgba(180, 180, 180, 0.15)";
  ctx.lineWidth = 1;
  for (let i = 0; i < 15; i++) {
    ctx.beginPath();
    ctx.moveTo(Math.random() * 128, Math.random() * 128);
    ctx.quadraticCurveTo(
      Math.random() * 128, Math.random() * 128,
      Math.random() * 128, Math.random() * 128
    );
    ctx.stroke();
  }
  
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

// Spectral properties mapping for different stars
function getStarSpectralDetails(star: Star) {
  const id = star.id.toLowerCase();
  
  if (
    id.includes("betelgeuse") || 
    id.includes("antares") || 
    id.includes("aldebaran") ||
    id.includes("arcturus")
  ) {
    return {
      color: new THREE.Color(0xff8855),
      sphereColor: new THREE.Color(0xff4411),
      typeName: "红巨星 (Red Giant)",
      radiusScale: 1.8
    };
  } else if (
    id.includes("sirius") || 
    id.includes("rigel") || 
    id.includes("vega") ||
    id.includes("spica") ||
    id.includes("achernar")
  ) {
    return {
      color: new THREE.Color(0x88ccff),
      sphereColor: new THREE.Color(0x2288ff),
      typeName: "蓝巨星 (Blue Giant)",
      radiusScale: 1.4
    };
  } else if (
    id.includes("capella") || 
    id.includes("procyon") || 
    id.includes("altair") ||
    id.includes("pollux") ||
    id.includes("fomalhaut") ||
    id.includes("polaris")
  ) {
    return {
      color: new THREE.Color(0xffeaad),
      sphereColor: new THREE.Color(0xffcc44),
      typeName: "黄矮星 (Yellow Dwarf)",
      radiusScale: 1.0
    };
  } else {
    const isBlue = star.magnitude < 2.5;
    return {
      color: isBlue ? new THREE.Color(0xccddee) : new THREE.Color(0xffffff),
      sphereColor: isBlue ? new THREE.Color(0x88bbee) : new THREE.Color(0xeeeeee),
      typeName: isBlue ? "蓝白矮星 (Blue-White Dwarf)" : "白矮星 (White Dwarf)",
      radiusScale: 0.8
    };
  }
}

// Helper to clean up redundant constellation prefixes from star names
function getCleanStarName(star: Star, constellationName?: string): string {
  if (constellationName && star.name.startsWith(constellationName)) {
    let clean = star.name.substring(constellationName.length).trim();
    if (clean.startsWith("-")) {
      clean = clean.substring(1).trim();
    }
    return clean || star.name;
  }
  return star.name;
}

// Easing for cinematic camera flights
function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

interface Meteor {
  startPos: THREE.Vector3;
  endPos: THREE.Vector3;
  progress: number;
  speed: number;
  color: THREE.Color;
  length: number;
  line: THREE.Line;
}

export default function App() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // States
  const [showLines, setShowLines] = useState(true);
  const [showNames, setShowNames] = useState(false);
  const [showAmbientStars, setShowAmbientStars] = useState(true);
  const [hoveredStar, setHoveredStar] = useState<Star | null>(null);
  const [selectedConstellation, setSelectedConstellation] = useState<Constellation | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [expandedCategory, setExpandedCategory] = useState<"zodiac" | "northern" | "southern" | null>("zodiac");

  const zodiacConstellations = useMemo(() => CONSTELLATIONS.filter(c => c.category === "zodiac"), []);
  const northernConstellations = useMemo(() => CONSTELLATIONS.filter(c => c.category === "northern"), []);
  const southernConstellations = useMemo(() => CONSTELLATIONS.filter(c => c.category === "southern"), []);

  // Real-time Observatory Telemetry
  const [telemetry, setTelemetry] = useState({
    ra: "00h 00m 00s",
    dec: "+00° 00' 00\"",
    dist: "0.0 光年",
    pitchDeg: "0.0°",
    yawDeg: "0.0°"
  });

  // Cursor trail references
  const cursorRef = useRef<HTMLDivElement>(null);
  const trail1Ref = useRef<HTMLDivElement>(null);
  const trail2Ref = useRef<HTMLDivElement>(null);
  const trail3Ref = useRef<HTMLDivElement>(null);
  const trail4Ref = useRef<HTMLDivElement>(null);

  // Keyboard references for WASD roaming
  const keysPressed = useRef<Record<string, boolean>>({});

  // Mouse positions
  const mousePos = useRef({ x: 0, y: 0 }); // normalized [-1, 1] relative to center
  const mouseClientPos = useRef({ x: window.innerWidth / 2, y: window.innerHeight / 2 });

  // Camera orientation parameters
  const yaw = useRef(Math.PI / 2); // Initial look angle
  const pitch = useRef(0);
  const yawVelocity = useRef(0);
  const pitchVelocity = useRef(0);
  const flightVelocity = useRef(0); // For scroll wheel

  // Camera focus animation state
  const isTransitioning = useRef(false);
  const transitionProgress = useRef(0);
  const transitionStartPos = useRef(new THREE.Vector3());
  const transitionTargetPos = useRef(new THREE.Vector3());
  const transitionStartPitch = useRef(0);
  const transitionTargetPitch = useRef(0);
  const transitionStartYaw = useRef(0);
  const transitionTargetYaw = useRef(0);

  // Three.js instances mapped to refs to handle updates inside the loop
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const composerRef = useRef<EffectComposer | null>(null);
  const linesObjectRef = useRef<THREE.LineSegments | null>(null);
  const ambientStarsRef = useRef<THREE.Points | null>(null);
  const celestialSphereRef = useRef<THREE.Group | null>(null);
  const starMeshesRef = useRef<Record<string, THREE.Mesh>>({});
  const starSpritesRef = useRef<Record<string, THREE.Sprite>>({});
  const nebulaGroupRef = useRef<THREE.Group | null>(null);
  const lockRotationUntilRef = useRef<number>(0);
  const meteorsRef = useRef<Meteor[]>([]);
  const spawnMeteorRef = useRef<(() => void) | null>(null);

  // Memoized procedural star surface texture
  const surfaceTex = useMemo(() => createStarSurfaceTexture(), []);

  // Pre-calculate 3D Cartesian coordinates for all stars
  const starPositions = useMemo(() => {
    const dict: Record<string, THREE.Vector3> = {};
    ALL_STARS.forEach((star) => {
      dict[star.id] = celToCartesian(star.raHours, star.raMinutes, star.decDegrees, 500);
    });
    return dict;
  }, []);

  // Descriptions of constellations
  const constellationInfo: Record<string, string> = {
    ursa_major: "大熊座是北天极附近最著名的星座，在中国古代天文学中，其最亮的天枢、天璇、天玑、天权、玉衡、开阳、摇光七颗星合称为「北斗七星」，形如舀水的勺子，常用于在夜间指示正北方向。",
    orion: "猎户座是赤道带最醒目、最华丽的星座，被誉为「群星之王」。其亮星排布对称，中间并排的三颗亮星「参宿一、二、三」被称为猎户腰带，在中国传统文化中对应「三星高照，新春来到」的美好寓意。",
    cassiopeia: "仙后座是北天拱极星座之一，位于银河之中。其最亮的五颗恒星呈独特的「W」或「M」形排布，在秋季星空中极为瞩目。当北斗七星地平高度较低时，常通过仙后座的W形来寻找北极星。",
    leo: "狮子座是黄道十二星座之一，春季星空的重要地标。其头部多颗星组成一个反写的问号，称为「镰刀」，最亮的主星「轩辕十四」位于镰刀底端，散发着蓝白色的光芒，代表着狮子的心脏。",
    scorpius: "天蝎座是黄道带中最美丽、最瞩目的南部星座。其主体呈完美的「S」形，神似一只翘起毒针的巨蝎。其心脏部位的「心宿二」是一颗红超巨星，中国古代称之为「大火」，是夏季夜空最瞩目的红星。",
    cygnus: "天鹅座是北天著名的银河星座，呈巨大的十字形，因此又被称为「北十字」。它就像一只在天河中展翅飞翔的天鹅，主星「天津四」是天鹅的尾羽，它与织女星、牛郎星共同组成了著名的「夏季大三角」。",
    ursa_minor: "小熊座是靠近北天极的重要拱极星座。虽然它的恒星普遍较暗，但其尾端的「勾陈一」（即著名的北极星）是当前最靠近天球北极的亮星，在定位导航中具有极其重要的战略地位。"
  };

  // Setup Three.js Scene
  useEffect(() => {
    if (!canvasRef.current) return;

    // 1. Core Scene and Camera Setup
    const width = window.innerWidth;
    const height = window.innerHeight;
    const scene = new THREE.Scene();
    sceneRef.current = scene;
    scene.background = new THREE.Color(0x000000);

    const camera = new THREE.PerspectiveCamera(65, width / height, 0.1, 2000);
    camera.position.set(0, 0, 0.1); // Start slightly offset from center
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({
      canvas: canvasRef.current,
      antialias: true,
      alpha: false,
      powerPreference: "high-performance"
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    rendererRef.current = renderer;

    // Initialize Post-processing chain with high-quality bloom
    const composer = new EffectComposer(renderer);
    const renderPass = new RenderPass(scene, camera);
    composer.addPass(renderPass);

    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(width, height),
      1.5,  // Strength: elegant cinematic glow
      0.45, // Radius: soft dispersion width
      0.15  // Threshold: keeps background deep space crisp black
    );
    composer.addPass(bloomPass);

    const outputPass = new OutputPass();
    composer.addPass(outputPass);
    composerRef.current = composer;

    // Create the master celestial sphere group that will rotate slowly
    const celestialSphere = new THREE.Group();
    celestialSphere.name = "celestialSphere";
    scene.add(celestialSphere);
    celestialSphereRef.current = celestialSphere;

    // 2. Faint Background Ambient Stars (Deep sky starlight noise)
    const ambientGeo = new THREE.BufferGeometry();
    const ambientCount = 6500;
    const ambientPos = new Float32Array(ambientCount * 3);
    const ambientColors = new Float32Array(ambientCount * 3);

    for (let i = 0; i < ambientCount; i++) {
      // Distribute points uniformly on a celestial sphere of radius 850 to 950
      const u = Math.random();
      const v = Math.random();
      const theta = u * 2.0 * Math.PI;
      const phi = Math.acos(2.0 * v - 1.0);
      const r = 850 + Math.random() * 100;

      ambientPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      ambientPos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      ambientPos[i * 3 + 2] = r * Math.cos(phi);

      // Random astronomical colors (faint blues, warm oranges, crisp whites)
      const colorRand = Math.random();
      if (colorRand < 0.2) {
        ambientColors[i * 3] = 0.65;     // Red
        ambientColors[i * 3 + 1] = 0.8;  // Green
        ambientColors[i * 3 + 2] = 1.0;  // Blue
      } else if (colorRand < 0.4) {
        ambientColors[i * 3] = 1.0;
        ambientColors[i * 3 + 1] = 0.9;
        ambientColors[i * 3 + 2] = 0.75;
      } else {
        ambientColors[i * 3] = 0.95;
        ambientColors[i * 3 + 1] = 0.95;
        ambientColors[i * 3 + 2] = 0.95;
      }
    }

    ambientGeo.setAttribute("position", new THREE.BufferAttribute(ambientPos, 3));
    ambientGeo.setAttribute("color", new THREE.BufferAttribute(ambientColors, 3));

    const ambientMat = new THREE.PointsMaterial({
      size: 1.3,
      vertexColors: true,
      transparent: true,
      opacity: 0.6,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true
    });

    const ambientStars = new THREE.Points(ambientGeo, ambientMat);
    celestialSphere.add(ambientStars);
    ambientStarsRef.current = ambientStars;

    // 3. Bright Named Stars (Rendered individually using Sprite for beautiful custom glows and sizes)
    const starTex = createStarTexture();
    const starGroup = new THREE.Group();
    starGroup.name = "starGroup";

    // Reusable sphere geometry for LOD meshes
    const sphereGeo = new THREE.SphereGeometry(1, 32, 32);
    const starMeshes: Record<string, THREE.Mesh> = {};
    const starSprites: Record<string, THREE.Sprite> = {};

    ALL_STARS.forEach((star) => {
      const pos = starPositions[star.id];
      if (!pos) return;

      const spectral = getStarSpectralDetails(star);

      // Brighter magnitude stars are rendered larger
      const baseSize = Math.max(2.2, 9.0 - star.magnitude * 1.6);
      const spriteMat = new THREE.SpriteMaterial({
        map: starTex,
        color: spectral.color,
        transparent: true,
        blending: THREE.AdditiveBlending,
        opacity: 0.95,
        depthWrite: false
      });

      const sprite = new THREE.Sprite(spriteMat);
      sprite.position.copy(pos);
      sprite.scale.set(baseSize, baseSize, 1);
      
      // Store reference to raw star data on the object for custom raycasting / collision
      sprite.userData = { starData: star };
      starGroup.add(sprite);
      starSprites[star.id] = sprite;

      // Create solid 3D Sphere mesh for LOD rendering (closest distance)
      const sphereMat = new THREE.MeshBasicMaterial({
        color: spectral.sphereColor,
        map: surfaceTex,
        transparent: true,
        opacity: 0.95
      });
      const mesh = new THREE.Mesh(sphereGeo, sphereMat);
      mesh.position.copy(pos);
      mesh.scale.set(0, 0, 0); // Scale down to 0 initially (hidden far away)
      starGroup.add(mesh);
      starMeshes[star.id] = mesh;
    });
    celestialSphere.add(starGroup);
    starMeshesRef.current = starMeshes;
    starSpritesRef.current = starSprites;

    // 4. Constellation Lines (星图线)
    const linePositions: number[] = [];
    CONSTELLATIONS.forEach((c) => {
      c.connections.forEach(([s1, s2]) => {
        const p1 = starPositions[s1];
        const p2 = starPositions[s2];
        if (p1 && p2) {
          linePositions.push(p1.x, p1.y, p1.z);
          linePositions.push(p2.x, p2.y, p2.z);
        }
      });
    });

    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute("position", new THREE.Float32BufferAttribute(linePositions, 3));

    const lineMat = new THREE.LineBasicMaterial({
      color: 0x14b8a6, // Cyan teal
      transparent: true,
      opacity: 0.35,
      blending: THREE.AdditiveBlending,
      linewidth: 1
    });

    const linesObject = new THREE.LineSegments(lineGeo, lineMat);
    celestialSphere.add(linesObject);
    linesObjectRef.current = linesObject;

    // ================= 5. COSMIC DEEP-SPACE REAL NEBULA SYSTEM =================
    // Load high-quality real NASA/Hubble nebula textures from Wikimedia (CORS-friendly)
    const nebulaGroup = new THREE.Group();
    nebulaGroup.name = "nebulaGroup";
    
    const texLoader = new THREE.TextureLoader();
    texLoader.setCrossOrigin("anonymous");
    const realNebulaUrls = [
      "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f1/Helix_Nebula_by_Hubble.jpg/1024px-Helix_Nebula_by_Hubble.jpg", // Helix Nebula
      "https://upload.wikimedia.org/wikipedia/commons/thumb/0/0e/NGC_6302_Hubble_2009.jpg/1024px-NGC_6302_Hubble_2009.jpg", // Butterfly Nebula
      "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f3/Orion_Nebula_-_Hubble_2006_mosaic_18000.jpg/1024px-Orion_Nebula_-_Hubble_2006_mosaic_18000.jpg", // Orion Nebula
      "https://upload.wikimedia.org/wikipedia/commons/thumb/0/00/Crab_Nebula.jpg/1024px-Crab_Nebula.jpg" // Crab Nebula
    ];
    const realNebulaTextures = realNebulaUrls.map(url => texLoader.load(url));
    
    // Distribute 14 high-quality real NASA/Hubble photography nebula sprites across the background sky
    for (let j = 0; j < 14; j++) {
      const mapTexture = realNebulaTextures[j % realNebulaTextures.length];
      
      const nebulaMat = new THREE.SpriteMaterial({
        map: mapTexture,
        color: new THREE.Color(0xffffff),
        transparent: true,
        blending: THREE.AdditiveBlending,
        opacity: 0.12 + Math.random() * 0.16, // Soft gas clusters that look incredibly detailed
        depthWrite: false
      });
      
      const nebSprite = new THREE.Sprite(nebulaMat);
      
      // Distribute in a spherical region surrounding the stars/constellation coordinate radius (deep space background)
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 2 - 1);
      const r = 240 + Math.random() * 210; // Placed further away, between 240-450 radius
      
      nebSprite.position.set(
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.sin(phi) * Math.sin(theta),
        r * Math.cos(phi)
      );
      
      // Giant fluffy volumetric look
      const size = 220 + Math.random() * 180;
      nebSprite.scale.set(size, size, 1);
      
      nebulaGroup.add(nebSprite);
    }
    
    celestialSphere.add(nebulaGroup);
    nebulaGroupRef.current = nebulaGroup;

    // 6. Ambient deep sky dust or grid
    const gridHelper = new THREE.GridHelper(1000, 50, 0x1e293b, 0x0f172a);
    gridHelper.position.y = -490; // Put grid helper deep at bottom sphere
    gridHelper.material.transparent = true;
    gridHelper.material.opacity = 0.12;
    scene.add(gridHelper);

    // Initial positioning
    setIsLoading(false);

    // Dynamic Meteor (Shooting Star) Spawning
    const spawnMeteor = () => {
      if (!celestialSphereRef.current) return;
      // Meteors spawn on a background sphere of radius ~450
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 2 - 1);
      const r = 450;
      const startPos = new THREE.Vector3(
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.sin(phi) * Math.sin(theta),
        r * Math.cos(phi)
      );

      // Travel direction: slight tangent angle across the sphere
      const dTheta = (Math.random() - 0.5) * 0.45;
      const dPhi = (Math.random() - 0.5) * 0.45;
      const endPos = new THREE.Vector3(
        r * Math.sin(phi + dPhi) * Math.cos(theta + dTheta),
        r * Math.sin(phi + dPhi) * Math.sin(theta + dTheta),
        r * Math.cos(phi + dPhi)
      );

      const lineGeo = new THREE.BufferGeometry();
      const positions = new Float32Array(6);
      positions[0] = startPos.x; positions[1] = startPos.y; positions[2] = startPos.z;
      positions[3] = startPos.x; positions[4] = startPos.y; positions[5] = startPos.z;
      lineGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));

      const colors = [
        new THREE.Color(0xffffff), // pure white
        new THREE.Color(0xa5f3fc), // bright cyan
        new THREE.Color(0x38bdf8), // electric sky blue
      ];
      const color = colors[Math.floor(Math.random() * colors.length)];

      const lineMat = new THREE.LineBasicMaterial({
        color: color,
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
        linewidth: 2,
      });

      const line = new THREE.Line(lineGeo, lineMat);
      celestialSphere.add(line);

      meteorsRef.current.push({
        startPos,
        endPos,
        progress: 0,
        speed: 1.8 + Math.random() * 2.2, // fast flash
        color,
        length: 22 + Math.random() * 28,
        line,
      });
    };
    spawnMeteorRef.current = spawnMeteor;

    // Window resize handler
    const handleResize = () => {
      if (!rendererRef.current || !cameraRef.current) return;
      const w = window.innerWidth;
      const h = window.innerHeight;
      cameraRef.current.aspect = w / h;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(w, h);
      if (composerRef.current) {
        composerRef.current.setSize(w, h);
      }
    };
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      spawnMeteorRef.current = null;
      // Clean up any remaining meteors
      if (meteorsRef.current) {
        meteorsRef.current.forEach(m => {
          if (celestialSphereRef.current) {
            celestialSphereRef.current.remove(m.line);
          }
          m.line.geometry.dispose();
          (m.line.material as THREE.LineBasicMaterial).dispose();
        });
        meteorsRef.current = [];
      }
      if (composerRef.current) {
        composerRef.current.dispose();
        composerRef.current = null;
      }
      renderer.dispose();
      starTex.dispose();
      realNebulaTextures.forEach(tex => tex.dispose());
      sphereGeo.dispose();
    };
  }, [starPositions]);

  // Handle updates to toggle lines and ambient stars
  useEffect(() => {
    if (linesObjectRef.current) {
      linesObjectRef.current.visible = showLines;
    }
  }, [showLines]);

  useEffect(() => {
    if (ambientStarsRef.current) {
      ambientStarsRef.current.visible = showAmbientStars;
    }
  }, [showAmbientStars]);

  // Event handlers for navigation, mouse, and keyboard
  useEffect(() => {
    // 1. Mouse Move for looking around & custom cursor positioning
    const handleMouseMove = (e: MouseEvent) => {
      // Screen space cursor positions
      mouseClientPos.current.x = e.clientX;
      mouseClientPos.current.y = e.clientY;

      // Normalized coordinates relative to screen center
      const centerX = window.innerWidth / 2;
      const centerY = window.innerHeight / 2;
      mousePos.current.x = (e.clientX - centerX) / centerX;
      mousePos.current.y = (e.clientY - centerY) / centerY;
    };

    // 2. Wheel control for flying travel
    const handleWheel = (e: WheelEvent) => {
      e.preventDefault(); // Stop scrolling parent page
      // Apply smooth incremental flight velocity
      flightVelocity.current += e.deltaY * -0.06;
      
      // Clear auto-focus lock if scrolling
      if (Math.abs(e.deltaY) > 2) {
        isTransitioning.current = false;
      }
    };

    // 3. Keyboard handlers for WASD controls
    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (["w", "a", "s", "d"].includes(key)) {
        keysPressed.current[key] = true;
        isTransitioning.current = false; // Interrupt transitions on active keyboard input
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (["w", "a", "s", "d"].includes(key)) {
        keysPressed.current[key] = false;
      }
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);

    const canvasElement = canvasRef.current;
    if (canvasElement) {
      canvasElement.addEventListener("wheel", handleWheel, { passive: false });
    }

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      if (canvasElement) {
        canvasElement.removeEventListener("wheel", handleWheel);
      }
    };
  }, []);

  // Main high-performance Animation Frame Loop
  useEffect(() => {
    let lastTime = performance.now();
    let frameId: number;

    const cursorLead = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const trail1 = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const trail2 = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const trail3 = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const trail4 = { x: window.innerWidth / 2, y: window.innerHeight / 2 };

    const updateLoop = () => {
      frameId = requestAnimationFrame(updateLoop);

      const now = performance.now();
      const deltaTime = Math.min((now - lastTime) / 1000, 0.1); // Clamp to prevent wild jumps
      lastTime = now;

      // 0. Slow automatic continuous rotation of the starry sky (tranquil, drift-like pace)
      if (celestialSphereRef.current && !selectedConstellation && Date.now() > lockRotationUntilRef.current) {
        celestialSphereRef.current.rotation.y += 0.00004 * deltaTime;
      }

      // Animate the dynamic deep space Nebula core with slow independent rotation and organic breathing/boiling
      if (nebulaGroupRef.current) {
        nebulaGroupRef.current.rotation.y += 0.000018 * deltaTime;
        nebulaGroupRef.current.rotation.x += 0.000009 * deltaTime;
        
        // Gentle organic deep-space breathing and pulsing of nebula layers
        nebulaGroupRef.current.children.forEach((child, index) => {
          if (child instanceof THREE.Sprite) {
            const freq = 0.35 + (index % 5) * 0.15;
            const amp = 0.04 + (index % 4) * 0.015;
            const baseOpacity = 0.12 + (index % 8) * 0.02;
            child.material.opacity = baseOpacity + Math.sin(now * 0.00035 * freq) * amp;
          }
        });
      }

      // Rotate surface textures to simulate boiling solar convection
      if (surfaceTex) {
        surfaceTex.offset.x += 0.015 * deltaTime;
        surfaceTex.offset.y += 0.008 * deltaTime;
      }

      // 1. Update Hardware-Accelerated CSS Custom Cursor and Soft Trails
      const targetCursorX = mouseClientPos.current.x;
      const targetCursorY = mouseClientPos.current.y;

      cursorLead.x += (targetCursorX - cursorLead.x) * 0.45;
      cursorLead.y += (targetCursorY - cursorLead.y) * 0.45;

      trail1.x += (cursorLead.x - trail1.x) * 0.22;
      trail1.y += (cursorLead.y - trail1.y) * 0.22;

      trail2.x += (trail1.x - trail2.x) * 0.2;
      trail2.y += (trail1.y - trail2.y) * 0.2;

      trail3.x += (trail2.x - trail3.x) * 0.18;
      trail3.y += (trail2.y - trail3.y) * 0.18;

      trail4.x += (trail3.x - trail4.x) * 0.15;
      trail4.y += (trail3.y - trail4.y) * 0.15;

      if (cursorRef.current) cursorRef.current.style.transform = `translate3d(${cursorLead.x}px, ${cursorLead.y}px, 0)`;
      if (trail1Ref.current) trail1Ref.current.style.transform = `translate3d(${trail1.x}px, ${trail1.y}px, 0)`;
      if (trail2Ref.current) trail2Ref.current.style.transform = `translate3d(${trail2.x}px, ${trail2.y}px, 0)`;
      if (trail3Ref.current) trail3Ref.current.style.transform = `translate3d(${trail3.x}px, ${trail3.y}px, 0)`;
      if (trail4Ref.current) trail4Ref.current.style.transform = `translate3d(${trail4.x}px, ${trail4.y}px, 0)`;

      const camera = cameraRef.current;
      const scene = sceneRef.current;
      const renderer = rendererRef.current;

      if (!camera || !scene || !renderer) return;

      // 2. Camera Orientation Calculations
      if (isTransitioning.current) {
        // Smooth interpolation for Constellation Zoom Flight (Auto-Focus)
        transitionProgress.current += deltaTime / 1.6; // 1.6s transition duration
        if (transitionProgress.current >= 1.0) {
          transitionProgress.current = 1.0;
          isTransitioning.current = false;
        }

        const t = easeInOutCubic(transitionProgress.current);

        // Interpolate position
        camera.position.lerpVectors(transitionStartPos.current, transitionTargetPos.current, t);

        // Interpolate pitch and yaw
        pitch.current = transitionStartPitch.current + (transitionTargetPitch.current - transitionStartPitch.current) * t;
        yaw.current = transitionStartYaw.current + (transitionTargetYaw.current - transitionStartYaw.current) * t;
      } else if (selectedConstellation) {
        // 🔒 Viewport is LOCKED onto Constellation (No manual mouse/WASD roaming or drift)
        // Keeps the constellation perfectly centered and motionless for observation.
      } else {
        // Free Roaming controls (Mouse + WASD)
        
        // Calculate rotational velocities with an 8% dead-zone (Stable Center)
        const DEAD_ZONE = 0.08;
        let rx = 0;
        let ry = 0;

        if (Math.abs(mousePos.current.x) > DEAD_ZONE) {
          rx = (mousePos.current.x - Math.sign(mousePos.current.x) * DEAD_ZONE) / (1 - DEAD_ZONE);
        }
        if (Math.abs(mousePos.current.y) > DEAD_ZONE) {
          ry = (mousePos.current.y - Math.sign(mousePos.current.y) * DEAD_ZONE) / (1 - DEAD_ZONE);
        }

        // Apply smooth inertia to yaw/pitch speeds
        const MAX_ROT_SPEED = 1.4; // rads per second max
        const targetYawVel = -rx * MAX_ROT_SPEED;
        const targetPitchVel = -ry * MAX_ROT_SPEED;

        yawVelocity.current += (targetYawVel - yawVelocity.current) * 0.12;
        pitchVelocity.current += (targetPitchVel - pitchVelocity.current) * 0.12;

        yaw.current += yawVelocity.current * deltaTime;
        pitch.current += pitchVelocity.current * deltaTime;

        // Strict limit to prevent camera flipping upside down
        pitch.current = Math.max(-1.42, Math.min(1.42, pitch.current));

        // Get camera forward direction
        const dir = new THREE.Vector3(
          Math.cos(pitch.current) * Math.cos(yaw.current),
          Math.sin(pitch.current),
          Math.cos(pitch.current) * Math.sin(yaw.current)
        ).normalize();

        // Position Updates via Keyboard (WASD) and Scroll Easing
        const localForward = dir.clone();
        const localRight = new THREE.Vector3().crossVectors(localForward, new THREE.Vector3(0, 1, 0)).normalize();
        
        const moveVector = new THREE.Vector3();
        const keyboardSpeed = 160.0; // Units per second

        if (keysPressed.current["w"]) moveVector.addScaledVector(localForward, keyboardSpeed * deltaTime);
        if (keysPressed.current["s"]) moveVector.addScaledVector(localForward, -keyboardSpeed * deltaTime);
        if (keysPressed.current["a"]) moveVector.addScaledVector(localRight, -keyboardSpeed * deltaTime);
        if (keysPressed.current["d"]) moveVector.addScaledVector(localRight, keyboardSpeed * deltaTime);

        // Apply scroll-wheel travel velocity
        moveVector.addScaledVector(localForward, flightVelocity.current * keyboardSpeed * deltaTime * 0.12);
        flightVelocity.current *= Math.pow(0.08, deltaTime); // Smooth friction damping

        camera.position.add(moveVector);

        // Celestial boundary confinement: Keep camera within a comfortable radius inside the dome
        const currentDistance = camera.position.length();
        const MAX_RADIUS = 350;
        if (currentDistance > MAX_RADIUS) {
          camera.position.normalize().multiplyScalar(MAX_RADIUS);
        }
      }

      // Reconstruct camera orientation quaternion/look-at
      const lookDirection = new THREE.Vector3(
        Math.cos(pitch.current) * Math.cos(yaw.current),
        Math.sin(pitch.current),
        Math.cos(pitch.current) * Math.sin(yaw.current)
      ).normalize();

      const lookTarget = camera.position.clone().add(lookDirection);
      camera.lookAt(lookTarget);

      // 3. Render 3D Scene with Post-processing Bloom for soft, cinematic star glows
      if (composerRef.current) {
        composerRef.current.render();
      } else {
        renderer.render(scene, camera);
      }

      // 4. Update real-time celestial telemetry values
      const dec = Math.asin(lookDirection.y);
      const decDeg = dec * (180 / Math.PI);
      
      let raDeg = Math.atan2(lookDirection.z, lookDirection.x) * (180 / Math.PI);
      if (raDeg < 0) raDeg += 360;
      const raHoursTotal = raDeg / 15;

      const raH = Math.floor(raHoursTotal);
      const raM = Math.floor((raHoursTotal - raH) * 60);
      const raS = Math.floor(((raHoursTotal - raH) * 60 - raM) * 60);

      const dDeg = Math.abs(decDeg);
      const decD = Math.floor(dDeg);
      const decM = Math.floor((dDeg - decD) * 60);
      const decS = Math.floor(((dDeg - decD) * 60 - decM) * 60);
      const decSign = decDeg >= 0 ? "+" : "-";

      const cameraDistance = camera.position.length();

      setTelemetry({
        ra: `${raH.toString().padStart(2, "0")}h ${raM.toString().padStart(2, "0")}m ${raS.toString().padStart(2, "0")}s`,
        dec: `${decSign}${decD.toString().padStart(2, "0")}° ${decM.toString().padStart(2, "0")}' ${decS.toString().padStart(2, "0")}"`,
        dist: `${cameraDistance.toFixed(1)} 光年`,
        pitchDeg: `${(pitch.current * (180 / Math.PI)).toFixed(1)}°`,
        yawDeg: `${raDeg.toFixed(1)}°`
      });

      // Update background ambient stars with independent, coordinate-based phase offsets for rich twinkling
      if (ambientStarsRef.current) {
        const geo = ambientStarsRef.current.geometry;
        const posAttr = geo.getAttribute("position") as THREE.BufferAttribute;
        const colorAttr = geo.getAttribute("color") as THREE.BufferAttribute;
        if (posAttr && colorAttr) {
          const positions = posAttr.array as Float32Array;
          const colors = colorAttr.array as Float32Array;
          const count = posAttr.count;
          const timeSec = now * 0.001;
          for (let i = 0; i < count; i++) {
            const i3 = i * 3;
            const x = positions[i3];
            const y = positions[i3 + 1];
            const z = positions[i3 + 2];
            
            // Calculate a unique phase for each star based on its coordinate (sine of combined dimensions)
            const phase = (Math.sin(x * 0.05 + y * 0.12 + z * 0.08) * 12345.67) % (Math.PI * 2);
            
            // Twinkle factor between 0.35 and 1.0 with randomized frequency components per star
            const twinkle = 0.675 + Math.sin(timeSec * 3.5 + phase) * 0.325;
            
            // Calculate deterministic base color per star index
            const colorRand = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;
            let baseR = 0.95, baseG = 0.95, baseB = 0.95;
            if (colorRand < 0.2) {
              baseR = 0.65; baseG = 0.8; baseB = 1.0;
            } else if (colorRand < 0.4) {
              baseR = 1.0; baseG = 0.9; baseB = 0.75;
            }
            
            colors[i3] = baseR * twinkle;
            colors[i3 + 1] = baseG * twinkle;
            colors[i3 + 2] = baseB * twinkle;
          }
          colorAttr.needsUpdate = true;
        }
      }

      // Update active shooting stars (meteors)
      if (meteorsRef.current.length < 3 && Math.random() < 0.008) {
        spawnMeteorRef.current?.();
      }

      if (celestialSphereRef.current) {
        const celestialSphere = celestialSphereRef.current;
        meteorsRef.current = meteorsRef.current.filter((meteor) => {
          meteor.progress += meteor.speed * deltaTime;
          if (meteor.progress >= 1.0) {
            celestialSphere.remove(meteor.line);
            meteor.line.geometry.dispose();
            (meteor.line.material as THREE.LineBasicMaterial).dispose();
            return false;
          }

          // Calculate positions of the trail
          const headT = meteor.progress;
          const tailT = Math.max(0, headT - meteor.length / meteor.startPos.distanceTo(meteor.endPos));

          const currentHead = new THREE.Vector3().lerpVectors(meteor.startPos, meteor.endPos, headT);
          const currentTail = new THREE.Vector3().lerpVectors(meteor.startPos, meteor.endPos, tailT);

          const posAttr = meteor.line.geometry.getAttribute("position") as THREE.BufferAttribute;
          if (posAttr) {
            const arr = posAttr.array as Float32Array;
            arr[0] = currentTail.x; arr[1] = currentTail.y; arr[2] = currentTail.z;
            arr[3] = currentHead.x; arr[4] = currentHead.y; arr[5] = currentHead.z;
            posAttr.needsUpdate = true;
          }

          // Fade out meteor towards the end of its life
          const mat = meteor.line.material as THREE.LineBasicMaterial;
          if (meteor.progress > 0.7) {
            mat.opacity = 0.95 * (1.0 - (meteor.progress - 0.7) / 0.3);
          } else {
            mat.opacity = 0.95;
          }

          return true;
        });
      }

      // 5. Project 3D star coordinates and constellation centers to 2D screen positions for DOM overlay
      const width = window.innerWidth;
      const height = window.innerHeight;
      const tempV = new THREE.Vector3();

      // Update name labels for key bright stars
      ALL_STARS.forEach((star) => {
        const pos = starPositions[star.id];
        const labelEl = document.getElementById(`star-label-${star.id}`);
        if (!pos || !labelEl) return;

        // Apply celestial sphere rotation to star's local position to get its world position
        const worldPos = pos.clone();
        if (celestialSphereRef.current) {
          worldPos.applyEuler(celestialSphereRef.current.rotation);
        }

        tempV.copy(worldPos);
        tempV.project(camera);

        // Behind camera check (tempV.z > 1) or out of boundary check
        const isBehind = tempV.z > 1;
        const xScreen = (tempV.x * 0.5 + 0.5) * width;
        const yScreen = (tempV.y * -0.5 + 0.5) * height;

        const isOutOfScreen = xScreen < 0 || xScreen > width || yScreen < 0 || yScreen > height;

        // Calculate exact distance to camera for LOD transitions
        const distToCamera = camera.position.distanceTo(worldPos);

        // Update LOD sphere mesh scale
        const mesh = starMeshesRef.current[star.id];
        const spectral = getStarSpectralDetails(star);
        if (mesh) {
          let sphereScale = 0;
          if (distToCamera < 220) {
            // Smoothly scale up from 0 to 1 as camera moves from 220 down to 40 units
            const tSphere = (220 - distToCamera) / 180;
            sphereScale = Math.min(1.0, Math.max(0.0, tSphere));
          }
          const targetScale = sphereScale * 3.2 * spectral.radiusScale;
          mesh.scale.setScalar(targetScale);
          mesh.rotation.y += 0.15 * deltaTime; // Spin each star individually!
        }

        // Dynamic individual starlight display effects (varying dynamically based on distance, size, and twinkling)
        const sprite = starSpritesRef.current[star.id];
        if (sprite) {
          // 1. Size Variation based on magnitude and physical radius
          const rScale = spectral.radiusScale || 1.0;
          const baseSize = Math.max(3.2, 11.5 - star.magnitude * 1.9) * rScale;
          
          // 2. Proximity/Distance attenuation: closer stars get larger, farther stars get smaller but keep a brilliant core
          const distanceRatio = 160.0 / distToCamera;
          const scaleFactor = Math.pow(distanceRatio, 0.82);
          const targetSize = baseSize * Math.min(3.8, Math.max(0.22, scaleFactor));
          
          // 3. Compute distinct twinkling phase for organic atmospheric flickering
          const charSum = star.id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
          const twinkleFreq = 1.0 + (charSum % 5) * 0.6;
          const twinkleAmp = 0.15 + (charSum % 4) * 0.05;
          const twinkle = 1.0 + Math.sin(now * 0.001 * twinkleFreq) * twinkleAmp;
          
          sprite.scale.set(targetSize, targetSize, 1);
          
          // 4. Brightness (Opacity) adaptation: base opacity dependent on magnitude, scaling up with distance ratio
          const baseOpacity = Math.max(0.28, 1.15 - star.magnitude * 0.1);
          const distanceOpacityFactor = Math.min(1.4, Math.max(0.45, distanceRatio));
          let glowOpacity = baseOpacity * distanceOpacityFactor * twinkle;
          
          // Smooth transition as we get extremely close: slightly soften the glow to see the 3D rotating star body inside
          if (distToCamera < 220) {
            const approachFactor = Math.max(0.45, (distToCamera - 40) / 180);
            glowOpacity *= approachFactor;
          }
          
          sprite.material.opacity = Math.max(0.12, Math.min(0.96, glowOpacity));

          // 5. Dynamic thermodynamic color pulsing synchronized with the twinkling phase
          const pulseColor = spectral.color.clone();
          const pulseRatio = 0.92 + (twinkle - 1.0) * 0.16;
          pulseColor.multiplyScalar(Math.min(1.25, Math.max(0.75, pulseRatio)));
          sprite.material.color.copy(pulseColor);
        }

        // Dynamic label sizing and transparency (LOD) based on camera distance
        let opacity = 1.0;
        let scale = 1.0;
        if (distToCamera > 200) {
          // Fade out to 0.1 opacity at 580+ distance
          opacity = Math.max(0.12, 1.0 - (distToCamera - 200) / 380);
          // Scale down to 0.72 at 580+ distance
          scale = Math.max(0.72, 1.0 - (distToCamera - 200) / 1100);
        } else {
          // Slightly larger scale when close
          scale = 1.0 + (200 - distToCamera) / 1200;
        }

        // Decide if we show label. Always show if hovered, otherwise obey showNames toggle
        const isHovered = hoveredStar?.id === star.id;
        const isSelectedConstellationStar = selectedConstellation && star.constellationId === selectedConstellation.id;
        
        let shouldShow = isHovered;
        if (showNames) {
          if (selectedConstellation) {
            // If a constellation is selected, show only stars belonging to this constellation
            shouldShow = shouldShow || isSelectedConstellationStar;
          } else {
            // If no constellation is selected, only show bright key stars to prevent extreme clutter
            shouldShow = shouldShow || (star.magnitude < 3.2);
          }
        }

        if (isBehind || isOutOfScreen || !shouldShow) {
          labelEl.style.display = "none";
        } else {
          labelEl.style.display = "block";
          labelEl.style.opacity = isHovered ? "1.0" : opacity.toFixed(2);
          labelEl.style.transform = `translate3d(${xScreen}px, ${yScreen}px, 0) translate(-50%, -100%) scale(${isHovered ? 1.15 : scale.toFixed(2)})`;
          // If active hover, raise z-index
          labelEl.style.zIndex = isHovered ? "40" : "10";
        }
      });

      // Update constellation centers labels
      CONSTELLATIONS.forEach((c) => {
        const labelEl = document.getElementById(`constellation-label-${c.id}`);
        if (!labelEl) return;

        // Calculate visual centroid dynamically based on constituent star positions
        const centroid = new THREE.Vector3();
        c.stars.forEach((star) => {
          const pos = starPositions[star.id];
          if (pos) centroid.add(pos);
        });
        centroid.divideScalar(c.stars.length);

        // Apply celestial sphere rotation to get actual world centroid position
        if (celestialSphereRef.current) {
          centroid.applyEuler(celestialSphereRef.current.rotation);
        }

        tempV.copy(centroid);
        tempV.project(camera);

        const isBehind = tempV.z > 1;
        const xScreen = (tempV.x * 0.5 + 0.5) * width;
        const yScreen = (tempV.y * -0.5 + 0.5) * height;

        const isOutOfScreen = xScreen < 10 || xScreen > width - 10 || yScreen < 10 || yScreen > height - 10;

        // Display constellation name if selected (focused) or if hovering a star inside it
        const isFocused = selectedConstellation?.id === c.id;
        const isHovered = hoveredStar?.constellationId === c.id;
        const shouldShow = isFocused || isHovered;

        if (isBehind || isOutOfScreen || !shouldShow) {
          labelEl.style.display = "none";
        } else {
          labelEl.style.display = "block";
          labelEl.style.transform = `translate3d(${xScreen}px, ${yScreen}px, 0) translate(-50%, -50%)`;
          // If selected, highlight style
          if (isFocused) {
            labelEl.style.opacity = "1";
            labelEl.style.scale = "1.15";
          } else {
            labelEl.style.opacity = "0.75";
            labelEl.style.scale = "1.0";
          }
        }
      });
    };

    frameId = requestAnimationFrame(updateLoop);

    return () => {
      cancelAnimationFrame(frameId);
    };
  }, [starPositions, showNames, showLines, hoveredStar, selectedConstellation]);

  // Handle manual star selection / hover identification using 3D raycasting
  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const camera = cameraRef.current;
    if (!camera || !celestialSphereRef.current) return;

    // Convert mouse coordinates to normalized device coordinates (NDC) [-1, 1]
    const mouseNDC = new THREE.Vector2(
      (e.clientX / window.innerWidth) * 2 - 1,
      -(e.clientY / window.innerHeight) * 2 + 1
    );

    const raycaster = new THREE.Raycaster();
    raycaster.params.Sprite = { precision: 22 }; // Adjust raycasting precision for small sprites
    raycaster.setFromCamera(mouseNDC, camera);

    // Filter elements in celestial sphere's starGroup to find our star sprites
    let sprites: THREE.Object3D[] = [];
    const starGroup = celestialSphereRef.current.children.find(
      (child) => child instanceof THREE.Group && child.name === "starGroup"
    );
    if (starGroup) {
      sprites = starGroup.children.filter((child) => child instanceof THREE.Sprite);
    }

    const intersects = raycaster.intersectObjects(sprites);

    if (intersects.length > 0) {
      const selectedSprite = intersects[0].object as THREE.Sprite;
      const clickedStar = selectedSprite.userData.starData as Star;
      setHoveredStar(clickedStar);

      // If this star belongs to a constellation, highlight that constellation too!
      if (clickedStar.constellationId) {
        const found = CONSTELLATIONS.find((c) => c.id === clickedStar.constellationId);
        if (found) setSelectedConstellation(found);
      }
      lockRotationUntilRef.current = Date.now() + 10000; // Lock celestial sphere rotation for 10s on selection
    } else {
      setHoveredStar(null);
    }
  };

  // Triggers cinematic flight transition to focus on a constellation
  const flyToConstellation = (c: Constellation) => {
    const camera = cameraRef.current;
    if (!camera) return;

    // 1. Compute Centroid of constellation
    const centroid = new THREE.Vector3();
    let count = 0;
    c.stars.forEach((star) => {
      const pos = starPositions[star.id];
      if (pos) {
        centroid.add(pos);
        count++;
      }
    });

    if (count === 0) return;
    centroid.divideScalar(count);

    // Apply current rotation of the celestial sphere to locate target world coordinates
    if (celestialSphereRef.current) {
      centroid.applyEuler(celestialSphereRef.current.rotation);
    }

    // 2. Set camera look orientation vectors
    const lookDir = centroid.clone().normalize();
    const targetPitch = Math.asin(lookDir.y);
    const targetYaw = Math.atan2(lookDir.z, lookDir.x);

    // Target Camera Position (Placed 165 units away from center, looking outward toward the stars)
    const targetPos = lookDir.clone().multiplyScalar(165);

    // 3. Prevent long spin-arounds: Normalize target yaw to take shortest path
    let startYaw = yaw.current;
    let diffYaw = targetYaw - startYaw;
    while (diffYaw < -Math.PI) diffYaw += Math.PI * 2;
    while (diffYaw > Math.PI) diffYaw -= Math.PI * 2;

    // Initialize animation values
    transitionStartPos.current.copy(camera.position);
    transitionTargetPos.current.copy(targetPos);
    
    transitionStartPitch.current = pitch.current;
    transitionTargetPitch.current = targetPitch;

    transitionStartYaw.current = startYaw;
    transitionTargetYaw.current = startYaw + diffYaw;

    transitionProgress.current = 0;
    isTransitioning.current = true;
    setSelectedConstellation(c);
    setHoveredStar(null); // Clear star focus to let user admire full constellation
    lockRotationUntilRef.current = Date.now() + 10000; // Lock celestial sphere rotation for 10s
  };

  // Reset viewport orientation back to center coordinates
  const handleResetView = () => {
    const camera = cameraRef.current;
    if (!camera) return;

    transitionStartPos.current.copy(camera.position);
    transitionTargetPos.current.set(0, 0, 0.15); // Return center stage

    transitionStartPitch.current = pitch.current;
    transitionTargetPitch.current = 0;

    // Shortest path yaw normalization
    let startYaw = yaw.current;
    let targetY = Math.PI / 2; // facing forward
    let diffY = targetY - startYaw;
    while (diffY < -Math.PI) diffY += Math.PI * 2;
    while (diffY > Math.PI) diffY -= Math.PI * 2;

    transitionStartYaw.current = startYaw;
    transitionTargetYaw.current = startYaw + diffY;

    transitionProgress.current = 0;
    isTransitioning.current = true;
    setSelectedConstellation(null);
    setHoveredStar(null);
  };

  const renderConstellationButton = (c: Constellation) => {
    const isSelected = selectedConstellation?.id === c.id;
    return (
      <button
        key={c.id}
        onClick={() => flyToConstellation(c)}
        className={`flex items-center justify-between p-2.5 rounded-lg text-left border transition-all duration-300 group ${
          isSelected 
            ? "bg-teal-950/45 border-teal-500/40 text-teal-200 shadow-[0_0_12px_rgba(20,184,166,0.15)]" 
            : "bg-slate-900/30 border-slate-800/80 text-slate-300 hover:bg-slate-900/50 hover:border-slate-700"
        }`}
      >
        <div className="flex flex-col">
          <span className="text-[11px] font-semibold tracking-wide flex items-center gap-1.5 group-hover:text-teal-300 transition-colors">
            <span className={`w-1 h-1 rounded-full ${isSelected ? "bg-teal-400 animate-ping" : "bg-teal-500"}`} />
            {c.name}
          </span>
          <span className="text-[9px] text-slate-400 font-mono scale-90 origin-left uppercase mt-0.5">{c.englishName}</span>
        </div>
        
        <div className="flex items-center gap-1.5">
          <span className="text-[9px] font-mono text-slate-500 group-hover:text-teal-400/80">{c.stars.length} 恒星</span>
          <ChevronRight className="w-3 h-3 text-slate-500 group-hover:text-teal-400 group-hover:translate-x-0.5 transition-all" />
        </div>
      </button>
    );
  };

  const handleRandomTravel = () => {
    const randomIdx = Math.floor(Math.random() * CONSTELLATIONS.length);
    flyToConstellation(CONSTELLATIONS[randomIdx]);
  };

  return (
    <div className="relative w-full h-screen select-none overflow-hidden bg-black font-sans cursor-none" id="app-container" ref={containerRef}>
      {/* 3D Core Canvas */}
      <canvas 
        ref={canvasRef} 
        onClick={handleCanvasClick}
        className="block w-full h-full bg-black" 
        id="star-canvas"
      />

      {/* Elegant Atmospheric Planetarium Loader */}
      <AnimatePresence>
        {isLoading && (
          <motion.div 
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2, ease: "easeOut" }}
            className="absolute inset-0 z-[100] flex flex-col items-center justify-center bg-black"
          >
            <div className="relative flex items-center justify-center mb-6">
              <motion.div 
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 6, ease: "linear" }}
                className="w-16 h-16 border-t-2 border-r-2 border-teal-500 rounded-full"
              />
              <Globe className="absolute w-6 h-6 text-teal-400" />
            </div>
            <motion.h1 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="font-display text-2xl tracking-widest text-slate-100 font-medium"
            >
              星空奇境导航系统
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              transition={{ delay: 0.5 }}
              className="text-xs text-slate-400 mt-2 font-mono"
            >
              ASTRONOMICAL STAR CHART GENERATOR v1.4
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ================= BACKGROUND DIRECT DOM LABELS OVERLAY ================= */}
      {/* These divs are positioned and toggled in real-time inside the RAF loop directly on the DOM */}
      {ALL_STARS.map((star) => {
        const isHovered = hoveredStar?.id === star.id;
        const starConstellation = CONSTELLATIONS.find((c) => c.id === star.constellationId);
        const displayName = getCleanStarName(star, starConstellation?.name);
        return (
          <div
            key={star.id}
            id={`star-label-${star.id}`}
            style={{ display: "none" }}
            className={`absolute top-0 left-0 pointer-events-none select-none px-2 py-1 rounded transition-colors duration-200 ${
              isHovered 
                ? "bg-teal-950/90 text-teal-200 border border-teal-500/50 shadow-[0_0_12px_rgba(20,184,166,0.4)]" 
                : "bg-black/40 text-slate-300 hover:text-white"
            }`}
          >
            <div className="flex flex-col">
              <span className="text-xs font-medium whitespace-nowrap">{displayName}</span>
              {star.officerName && (
                <span className="text-[9px] text-slate-400 font-mono scale-90 origin-left">{star.officerName}</span>
              )}
            </div>
          </div>
        );
      })}

      {/* Constellation Name Center Labels */}
      {CONSTELLATIONS.map((c) => {
        const isSelected = selectedConstellation?.id === c.id;
        return (
          <div
            key={c.id}
            id={`constellation-label-${c.id}`}
            style={{ display: "none" }}
            className={`absolute top-0 left-0 pointer-events-none select-none transition-all duration-300 px-3 py-1.5 rounded-md text-center ${
              isSelected 
                ? "bg-teal-950/80 border border-teal-500/40 text-teal-300 shadow-[0_0_15px_rgba(20,184,166,0.3)]" 
                : "bg-slate-950/40 border border-slate-800/50 text-slate-400"
            }`}
          >
            <div className="font-display font-semibold tracking-wider text-sm whitespace-nowrap">{c.name}</div>
            <div className="text-[9px] font-mono tracking-tight uppercase opacity-75">{c.englishName}</div>
          </div>
        );
      })}

      {/* ================= HIGH-TECH HARDWARE ACCELERATED STAR CURSOR ================= */}
      <div 
        ref={cursorRef} 
        style={{ willChange: "transform" }}
        className="fixed top-0 left-0 -ml-1.5 -mt-1.5 w-3 h-3 rounded-full bg-white border border-teal-300 shadow-[0_0_15px_#fff,0_0_5px_#2dd4bf] pointer-events-none z-50 mix-blend-screen"
      />
      <div 
        ref={trail1Ref} 
        style={{ willChange: "transform" }}
        className="fixed top-0 left-0 -ml-1 -mt-1 w-2 h-2 rounded-full bg-teal-400 pointer-events-none z-50 opacity-70 mix-blend-screen"
      />
      <div 
        ref={trail2Ref} 
        style={{ willChange: "transform" }}
        className="fixed top-0 left-0 -ml-[3px] -mt-[3px] w-1.5 h-1.5 rounded-full bg-teal-500 pointer-events-none z-50 opacity-50 mix-blend-screen"
      />
      <div 
        ref={trail3Ref} 
        style={{ willChange: "transform" }}
        className="fixed top-0 left-0 -ml-0.5 -mt-0.5 w-1 h-1 rounded-full bg-teal-600 pointer-events-none z-50 opacity-30 mix-blend-screen"
      />
      <div 
        ref={trail4Ref} 
        style={{ willChange: "transform" }}
        className="fixed top-0 left-0 -ml-[1px] -mt-[1px] w-0.5 h-0.5 rounded-full bg-teal-700 pointer-events-none z-50 opacity-15 mix-blend-screen"
      />


      {/* ================= HEADER BRANDING ================= */}
      <div className="absolute top-5 left-5 pointer-events-auto flex items-center gap-3">
        <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-teal-950/60 border border-teal-500/30 backdrop-blur-md text-teal-400 shadow-[0_0_12px_rgba(20,184,166,0.15)]">
          <Globe className="w-5 h-5 animate-pulse" />
        </div>
        <div>
          <h1 className="font-display font-semibold tracking-wider text-slate-100 text-sm">3D 星空奇境漫游</h1>
          <p className="text-[10px] font-mono text-teal-400 uppercase tracking-widest">Real Celestial Star Tracker</p>
        </div>
      </div>


      {/* ================= LEFT REAL-TIME TELEMETRY PANEL ================= */}
      <div className="absolute top-20 left-5 pointer-events-auto flex flex-col gap-3 w-72 max-h-[80vh] overflow-y-auto">
        
        {/* Real Astronomical Coordinates Panel */}
        <div className="bg-slate-950/80 border border-slate-800/60 backdrop-blur-md rounded-xl p-4 shadow-[0_10px_25px_rgba(0,0,0,0.5)]">
          <div className="flex items-center gap-2 mb-3 border-b border-slate-800/80 pb-2">
            <Activity className="w-4 h-4 text-teal-400" />
            <span className="text-xs font-semibold tracking-wider text-slate-200">实时天体望远镜遥测</span>
          </div>
          
          <div className="grid grid-cols-2 gap-y-2 text-xs font-mono">
            <span className="text-slate-400">赤经 (RA):</span>
            <span className="text-slate-200 text-right font-medium text-teal-300">{telemetry.ra}</span>

            <span className="text-slate-400">赤纬 (Dec):</span>
            <span className="text-slate-200 text-right font-medium text-teal-300">{telemetry.dec}</span>

            <span className="text-slate-400">天球赤经角:</span>
            <span className="text-slate-200 text-right">{telemetry.yawDeg}</span>

            <span className="text-slate-400">天球赤纬角:</span>
            <span className="text-slate-200 text-right">{telemetry.pitchDeg}</span>

            <span className="text-slate-400">离心深度:</span>
            <span className="text-slate-200 text-right">{telemetry.dist}</span>
          </div>
        </div>

        {/* Dynamic Star Telemetry / Detail Tooltip */}
        <AnimatePresence>
          {hoveredStar && (
            <motion.div
              initial={{ opacity: 0, x: -15, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: -15, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className="bg-slate-950/85 border border-teal-500/40 backdrop-blur-md rounded-xl p-4 shadow-[0_12px_24px_rgba(0,0,0,0.7)] shadow-teal-950/20"
            >
              <div className="flex justify-between items-start border-b border-slate-800 pb-2 mb-2">
                <div>
                  <h3 className="font-semibold text-sm text-teal-200">{hoveredStar.name}</h3>
                  <span className="text-[10px] text-slate-400 font-mono">{hoveredStar.englishName}</span>
                </div>
                <div className="px-1.5 py-0.5 rounded bg-teal-500/10 border border-teal-500/20 text-[9px] text-teal-400 font-mono font-bold">
                  等值 {hoveredStar.magnitude} M
                </div>
              </div>

              <div className="grid grid-cols-2 gap-y-1.5 text-xs font-mono">
                {hoveredStar.officerName && (
                  <>
                    <span className="text-slate-400">拜耳命名:</span>
                    <span className="text-slate-200 text-right">{hoveredStar.officerName}</span>
                  </>
                )}
                <span className="text-slate-400">赤经 RA:</span>
                <span className="text-slate-200 text-right">
                  {hoveredStar.raHours}h {hoveredStar.raMinutes}m
                </span>
                <span className="text-slate-400">赤纬 Dec:</span>
                <span className="text-slate-200 text-right">
                  {hoveredStar.decDegrees >= 0 ? "+" : ""}{hoveredStar.decDegrees}°
                </span>
                {hoveredStar.constellationId && (
                  <>
                    <span className="text-slate-400">所属星座:</span>
                    <span className="text-teal-400 text-right font-medium">
                      {CONSTELLATIONS.find(c => c.id === hoveredStar.constellationId)?.name || "独立星座"}
                    </span>
                  </>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>


      {/* ================= RIGHT CONTROL PANEL ("星空奇境导航") ================= */}
      <div 
        className="absolute top-5 right-5 bottom-5 pointer-events-auto w-96 flex flex-col gap-4"
        style={{ height: "550px", width: "300px" }}
      >
        
        {/* Main Navigator Panel */}
        <div 
          className="bg-slate-950/80 border border-slate-800/70 backdrop-blur-md rounded-xl flex flex-col h-full shadow-[0_15px_35px_rgba(0,0,0,0.6)] overflow-hidden"
          style={{ width: "301px", height: "550px" }}
        >
          
          {/* Header */}
          <div 
            className="p-4 border-b border-slate-800/80"
            style={{ paddingLeft: "17px" }}
          >
            <div className="flex items-center gap-2 mb-1">
              <Compass className="w-5 h-5 text-teal-400" />
              <h2 className="font-display font-bold tracking-widest text-slate-100 text-base">星空奇境导航</h2>
            </div>
            <p className="text-[11px] text-slate-400 tracking-wider">REAL ASTRO-MAP NAVIGATION SYSTEM</p>
          </div>

          {/* Toggle Controls (显示开关) */}
          <div className="p-4 bg-slate-900/40 border-b border-slate-800/50 flex flex-col gap-3">
            <span className="text-[11px] font-mono tracking-widest text-slate-400 uppercase font-semibold">星图显示选项</span>
            
            <div className="grid grid-cols-2 gap-2">
              <button 
                onClick={() => setShowLines(!showLines)}
                className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium border transition-all duration-200 ${
                  showLines 
                    ? "bg-teal-950/50 border-teal-500/40 text-teal-300 shadow-[0_0_8px_rgba(20,184,166,0.1)]" 
                    : "bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700"
                }`}
              >
                <span>显示星图线</span>
                {showLines ? <Eye className="w-3.5 h-3.5 text-teal-400" /> : <EyeOff className="w-3.5 h-3.5" />}
              </button>

              <button 
                onClick={() => setShowNames(!showNames)}
                className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium border transition-all duration-200 ${
                  showNames 
                    ? "bg-teal-950/50 border-teal-500/40 text-teal-300 shadow-[0_0_8px_rgba(20,184,166,0.1)]" 
                    : "bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700"
                }`}
              >
                <span>显示恒星名</span>
                {showNames ? <Eye className="w-3.5 h-3.5 text-teal-400" /> : <EyeOff className="w-3.5 h-3.5" />}
              </button>

              <button 
                onClick={() => setShowAmbientStars(!showAmbientStars)}
                className={`col-span-2 flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium border transition-all duration-200 ${
                  showAmbientStars 
                    ? "bg-teal-950/50 border-teal-500/40 text-teal-300 shadow-[0_0_8px_rgba(20,184,166,0.1)]" 
                    : "bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700"
                }`}
              >
                <span className="flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-teal-400" />
                  显示背景尘埃星光
                </span>
                {showAmbientStars ? <Eye className="w-3.5 h-3.5 text-teal-400" /> : <EyeOff className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          {/* Constellation Navigator List (星座列表) */}
          <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
            <div className="flex justify-between items-center mb-1">
              <span className="text-[11px] font-mono tracking-widest text-slate-400 uppercase font-semibold">天域主星座导航</span>
              <span className="text-[10px] font-mono text-teal-500 font-bold">{CONSTELLATIONS.length} REGIONS</span>
            </div>

            {/* Three-Level Collapsible Accordion Sections */}
            <div className="flex flex-col gap-2.5">
              
              {/* Category 1: 黄道星座 */}
              <div className="border border-slate-800/60 rounded-xl bg-slate-950/40 overflow-hidden">
                <button
                  onClick={() => setExpandedCategory(expandedCategory === "zodiac" ? null : "zodiac")}
                  className="w-full flex items-center justify-between p-3 text-left font-display font-semibold text-xs tracking-wider text-slate-200 hover:text-teal-400 bg-slate-900/40 hover:bg-slate-900/80 transition-all duration-200 cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <span className={`w-1.5 h-1.5 rounded-full ${expandedCategory === "zodiac" ? "bg-teal-400 shadow-[0_0_8px_rgba(20,184,166,0.6)]" : "bg-slate-600"}`} />
                    黄道星座 (Zodiac)
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="px-1.5 py-0.5 rounded-full bg-teal-950/60 border border-teal-500/20 text-[9px] font-mono text-teal-400">
                      {zodiacConstellations.length}
                    </span>
                    <motion.span
                      animate={{ rotate: expandedCategory === "zodiac" ? 90 : 0 }}
                      className="text-slate-500"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </motion.span>
                  </div>
                </button>
                
                <AnimatePresence initial={false}>
                  {expandedCategory === "zodiac" && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2, ease: "easeInOut" }}
                    >
                      <div className="p-3 pt-1 flex flex-col gap-1.5 max-h-[32vh] overflow-y-auto bg-black/25 border-t border-slate-900/60">
                        {zodiacConstellations.map((c) => renderConstellationButton(c))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Category 2: 北天星座 */}
              <div className="border border-slate-800/60 rounded-xl bg-slate-950/40 overflow-hidden">
                <button
                  onClick={() => setExpandedCategory(expandedCategory === "northern" ? null : "northern")}
                  className="w-full flex items-center justify-between p-3 text-left font-display font-semibold text-xs tracking-wider text-slate-200 hover:text-teal-400 bg-slate-900/40 hover:bg-slate-900/80 transition-all duration-200 cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <span className={`w-1.5 h-1.5 rounded-full ${expandedCategory === "northern" ? "bg-teal-400 shadow-[0_0_8px_rgba(20,184,166,0.6)]" : "bg-slate-600"}`} />
                    北天星座 (Northern)
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="px-1.5 py-0.5 rounded-full bg-teal-950/60 border border-teal-500/20 text-[9px] font-mono text-teal-400">
                      {northernConstellations.length}
                    </span>
                    <motion.span
                      animate={{ rotate: expandedCategory === "northern" ? 90 : 0 }}
                      className="text-slate-500"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </motion.span>
                  </div>
                </button>
                
                <AnimatePresence initial={false}>
                  {expandedCategory === "northern" && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2, ease: "easeInOut" }}
                    >
                      <div className="p-3 pt-1 flex flex-col gap-1.5 max-h-[32vh] overflow-y-auto bg-black/25 border-t border-slate-900/60">
                        {northernConstellations.map((c) => renderConstellationButton(c))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Category 3: 南天星座 */}
              <div className="border border-slate-800/60 rounded-xl bg-slate-950/40 overflow-hidden">
                <button
                  onClick={() => setExpandedCategory(expandedCategory === "southern" ? null : "southern")}
                  className="w-full flex items-center justify-between p-3 text-left font-display font-semibold text-xs tracking-wider text-slate-200 hover:text-teal-400 bg-slate-900/40 hover:bg-slate-900/80 transition-all duration-200 cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <span className={`w-1.5 h-1.5 rounded-full ${expandedCategory === "southern" ? "bg-teal-400 shadow-[0_0_8px_rgba(20,184,166,0.6)]" : "bg-slate-600"}`} />
                    南天星座 (Southern)
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="px-1.5 py-0.5 rounded-full bg-teal-950/60 border border-teal-500/20 text-[9px] font-mono text-teal-400">
                      {southernConstellations.length}
                    </span>
                    <motion.span
                      animate={{ rotate: expandedCategory === "southern" ? 90 : 0 }}
                      className="text-slate-500"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </motion.span>
                  </div>
                </button>
                
                <AnimatePresence initial={false}>
                  {expandedCategory === "southern" && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2, ease: "easeInOut" }}
                    >
                      <div className="p-3 pt-1 flex flex-col gap-1.5 max-h-[32vh] overflow-y-auto bg-black/25 border-t border-slate-900/60">
                        {southernConstellations.map((c) => renderConstellationButton(c))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

            </div>


          </div>

          {/* Stargazing Tools (星空探索工具) */}
          <div className="p-4 bg-slate-950 border-t border-slate-900 flex flex-col gap-2">
            <span className="text-[10px] font-mono tracking-widest text-slate-400 uppercase font-semibold">实用观测工具</span>
            
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={handleResetView}
                className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-850 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-teal-400 text-xs font-semibold transition-all"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                复位至中心
              </button>

              <button
                onClick={handleRandomTravel}
                className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-teal-950/40 hover:bg-teal-950/60 border border-teal-500/20 hover:border-teal-500/40 text-teal-300 hover:text-teal-200 text-xs font-semibold transition-all shadow-[0_0_10px_rgba(20,184,166,0.05)]"
              >
                <Navigation className="w-3.5 h-3.5" />
                随机星际跃迁
              </button>
            </div>
          </div>

          {/* Footer controls instructions */}
          <div className="p-3 bg-slate-950/95 border-t border-slate-900 flex items-center justify-start gap-1.5">
            <HelpCircle className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            <div className="text-[10px] text-slate-400 font-mono leading-normal">
              漫游：<span className="text-slate-200 font-bold">WASD键</span> · 
              转头：<span className="text-slate-200 font-bold">鼠标移动</span> · 
              飞行：<span className="text-slate-200 font-bold">滚轮滚轮</span>
            </div>
          </div>

        </div>
      </div>

      {/* ================= CENTRAL FLOATING CONSTELLATION INFOCARD (HUD POPUP) ================= */}
      <AnimatePresence>
        {selectedConstellation && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 120, damping: 18 }}
            className="absolute bottom-6 left-1/2 -translate-x-1/2 w-[350px] max-w-[calc(100vw-40px)] bg-slate-950/90 border border-teal-500/30 backdrop-blur-md rounded-xl p-4 shadow-[0_15px_35px_rgba(0,0,0,0.8),0_0_15px_rgba(20,184,166,0.15)] z-30 pointer-events-auto"
            style={{ width: "328px", height: "191.837px" }}
          >
            {/* Header border glow accent */}
            <div className="absolute top-0 left-6 right-6 h-[1px] bg-gradient-to-r from-transparent via-teal-400 to-transparent" />
            
            {/* Close Button */}
            <button
              onClick={handleResetView}
              className="absolute top-3.5 right-3.5 p-1 rounded-full text-slate-400 hover:text-teal-300 hover:bg-slate-900/60 transition-colors border border-transparent hover:border-slate-800 cursor-pointer"
              title="复位观测并关闭名片"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            {/* Content layout */}
            <div className="flex flex-col gap-2.5">
              {/* Category Badge & Status */}
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-teal-500/10 border border-teal-500/30 text-[9px] font-mono font-bold tracking-wider text-teal-400 uppercase">
                  <Sparkles className="w-2.5 h-2.5 text-teal-400 animate-pulse" />
                  {selectedConstellation.category === "zodiac" ? "黄道星座 (Zodiac)" : 
                   selectedConstellation.category === "northern" ? "北天星座 (Northern)" : "南天星座 (Southern)"}
                </span>
                <span className="text-[9px] font-mono text-slate-500 flex items-center gap-1 select-none">
                  <span className="w-1 h-1 rounded-full bg-emerald-500 animate-ping" />
                  TRACKING LOCKED
                </span>
              </div>

              {/* Names */}
              <div>
                <h2 className="font-display text-xl font-bold tracking-wider text-slate-100 flex items-baseline gap-2">
                  {selectedConstellation.name}
                  <span className="text-xs font-mono text-slate-400 tracking-normal font-normal uppercase">{selectedConstellation.englishName}</span>
                </h2>
              </div>

              {/* Astro Stats Grid */}
              <div className="grid grid-cols-3 gap-1 py-1.5 border-y border-slate-800/60 font-mono text-center select-none">
                <div className="flex flex-col items-center">
                  <span className="text-[9px] text-slate-500 uppercase tracking-wider">主星数量</span>
                  <span className="text-xs font-bold text-teal-300 mt-0.5">{selectedConstellation.stars.length} 恒星</span>
                </div>
                <div className="flex flex-col items-center border-x border-slate-800/60">
                  <span className="text-[9px] text-slate-500 uppercase tracking-wider">观测深度</span>
                  <span className="text-xs font-bold text-slate-200 mt-0.5">165 光年</span>
                </div>
                <div className="flex flex-col items-center">
                  <span className="text-[9px] text-slate-500 uppercase tracking-wider">天球追踪</span>
                  <span className="text-[10px] font-bold text-emerald-400 mt-0.5">已锁定</span>
                </div>
              </div>

              {/* Description */}
              <p className="text-[11px] text-slate-300 leading-relaxed text-justify font-sans">
                {selectedConstellation.description || constellationInfo[selectedConstellation.id] || "天球主坐标系已锁定该星座，其特有星图连线已在主视域中高亮投影呈现。"}
              </p>

              {/* Bottom Decorative Info */}
              <div className="flex items-center justify-between mt-0.5 pt-1.5 text-[9px] font-mono text-slate-500 border-t border-slate-900/40 select-none">
                <span>锁定率: 100% (AUTOPILOT)</span>
                <button 
                  onClick={handleResetView}
                  className="text-teal-400 hover:text-teal-300 transition-colors hover:underline flex items-center gap-1 font-semibold cursor-pointer"
                >
                  <RotateCcw className="w-2.5 h-2.5" />
                  复位中心观测
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
