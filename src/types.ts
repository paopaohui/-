export interface Star {
  id: string;
  name: string;      // Chinese Name (e.g., 天狼星)
  englishName: string; // English Name (e.g., Sirius)
  officerName?: string; // Optional Star Officer Name (e.g., 勾陈一)
  raHours: number;    // Right Ascension (Hours)
  raMinutes: number;  // Right Ascension (Minutes)
  decDegrees: number; // Declination (Degrees)
  magnitude: number;  // Visual Magnitude (smaller means brighter)
  constellationId?: string; // Associated Constellation ID
}

export interface Constellation {
  id: string;
  name: string;        // Chinese Name (e.g., 大熊座)
  englishName: string; // English Name (e.g., Ursa Major)
  category: "zodiac" | "northern" | "southern"; // IAU standard region classification
  stars: Star[];       // Stars inside this constellation
  connections: [string, string][]; // Connections between star IDs
  description?: string; // Informational details about the constellation
}
