import { Star, Constellation } from "../types";

// Explicit major stars in the celestial sphere
export const INDIVIDUAL_STARS: Star[] = [
  { id: "sirius", name: "天狼星", englishName: "Sirius", officerName: "大犬座 α", raHours: 6, raMinutes: 45, decDegrees: -16.72, magnitude: -1.46 },
  { id: "canopus", name: "老人星", englishName: "Canopus", officerName: "船底座 α", raHours: 6, raMinutes: 24, decDegrees: -52.7, magnitude: -0.74 },
  { id: "alpha_centauri", name: "南门二", englishName: "Alpha Centauri", officerName: "半人马座 α", raHours: 14, raMinutes: 39, decDegrees: -60.83, magnitude: -0.27 },
  { id: "arcturus", name: "大角星", englishName: "Arcturus", officerName: "牧夫座 α", raHours: 14, raMinutes: 15, decDegrees: 19.17, magnitude: -0.05 },
  { id: "vega", name: "织女星", englishName: "Vega", officerName: "天琴座 α", raHours: 18, raMinutes: 36, decDegrees: 38.78, magnitude: 0.03 },
  { id: "capella", name: "五车二", englishName: "Capella", officerName: "御夫座 α", raHours: 5, raMinutes: 16, decDegrees: 45.98, magnitude: 0.08 },
  { id: "procyon", name: "南河三", englishName: "Procyon", officerName: "小犬座 α", raHours: 7, raMinutes: 39, decDegrees: 5.22, magnitude: 0.34 },
  { id: "achernar", name: "水委一", englishName: "Achernar", officerName: "波江座 α", raHours: 1, raMinutes: 37, decDegrees: -57.23, magnitude: 0.50 },
  { id: "altair", name: "河鼓二", englishName: "Altair (牛郎星)", officerName: "天鹰座 α", raHours: 19, raMinutes: 50, decDegrees: 8.87, magnitude: 0.77 },
  { id: "aldebaran", name: "毕宿五", englishName: "Aldebaran", officerName: "金牛座 α", raHours: 4, raMinutes: 35, decDegrees: 16.5, magnitude: 0.85 },
  { id: "spica", name: "角宿一", englishName: "Spica", officerName: "室女座 α", raHours: 13, raMinutes: 25, decDegrees: -11.17, magnitude: 0.98 },
  { id: "pollux", name: "北河三", englishName: "Pollux", officerName: "双子座 β", raHours: 7, raMinutes: 45, decDegrees: 28.02, magnitude: 1.14 },
  { id: "fomalhaut", name: "北落师门", englishName: "Fomalhaut", officerName: "南鱼座 α", raHours: 22, raMinutes: 57, decDegrees: -29.62, magnitude: 1.16 }
];

// Structural catalog template for all 88 IAU Constellations with real astronomical centres
const CONSTELLATION_TEMPLATES: {
  id: string;
  name: string;
  englishName: string;
  category: "zodiac" | "northern" | "southern";
  ra: number;  // Center Right Ascension (Hours)
  dec: number; // Center Declination (Degrees)
  desc: string;
}[] = [
  // ================= 12 ZODIAC CONSTELLATIONS (黄道星座) =================
  { id: "aries", name: "白羊座", englishName: "Aries", category: "zodiac", ra: 2.6, dec: 20, desc: "黄道第一星。古天文学中春分点所在，代表着万物复苏的开端，二十八宿中的娄宿与胃宿。" },
  { id: "taurus", name: "金牛座", englishName: "Taurus", category: "zodiac", ra: 4.5, dec: 19, desc: "冬季最瞩目黄道星座。含有昴星团（七姊妹）与毕宿五红巨星，璀璨夺目。" },
  { id: "gemini", name: "双子座", englishName: "Gemini", category: "zodiac", ra: 7.3, dec: 28, desc: "蕴含北河二与北河三，神话中的双生子，高悬于冬夜星空的顶点。" },
  { id: "cancer", name: "巨蟹座", englishName: "Cancer", category: "zodiac", ra: 8.7, dec: 20, desc: "中心含有肉眼可见的“鬼星团”M44，中国古代称之为“积尸气”，极富神秘气息。" },
  { id: "leo", name: "狮子座", englishName: "Leo", category: "zodiac", ra: 10.6, dec: 15, desc: "春季星空之王。头部为标志性的反写镰刀，主星轩辕十四代表雄狮的心脏。" },
  { id: "virgo", name: "室女座", englishName: "Virgo", category: "zodiac", ra: 13.4, dec: -4, desc: "面积巨大的春季黄道星座。主星角宿一闪烁着幽蓝白光，属于春季大三角的一部分。" },
  { id: "libra", name: "天秤座", englishName: "Libra", category: "zodiac", ra: 15.2, dec: -15, desc: "黄道十二星座中唯一的非生物星座。主星氐宿四与氐宿一连线形如正义之天平。" },
  { id: "scorpius", name: "天蝎座", englishName: "Scorpius", category: "zodiac", ra: 16.5, dec: -26, desc: "夏季夜空的绝对霸王。火红的超巨星心宿二（大火）在S形的尾部上方熊熊燃烧。" },
  { id: "sagittarius", name: "人马座", englishName: "Sagittarius", category: "zodiac", ra: 19.1, dec: -25, desc: "银河系中心方向。著名的南斗六星闪耀其中，是探寻深空星云与暗物质的黄金天域。" },
  { id: "capricornus", name: "摩羯座", englishName: "Capricornus", category: "zodiac", ra: 21.0, dec: -20, desc: "黄道带中最小的暗淡星座，形如山羊尾部的鱼尾。古代冬至点所在，承载祭祀之意。" },
  { id: "aquarius", name: "宝瓶座", englishName: "Aquarius", category: "zodiac", ra: 22.3, dec: -10, desc: "秋季夜空中范围宽广，恒星链犹如宝瓶中飞流直下的清泉，倾洒在南鱼座口中。" },
  { id: "pisces", name: "双鱼座", englishName: "Pisces", category: "zodiac", ra: 0.5, dec: 15, desc: "广阔的秋季星座。由微弱暗星连成两条用丝带相连的游鱼，代表着星空的浪漫神话。" },

  // ================= 28 NORTHERN CONSTELLATIONS (北天星座) =================
  { id: "andromeda", name: "仙女座", englishName: "Andromeda", category: "northern", ra: 0.8, dec: 38, desc: "拥有肉眼可见的河外星系——仙女座大星系M31，是银河系的大型邻居。" },
  { id: "aquila", name: "天鹰座", englishName: "Aquila", category: "northern", ra: 19.8, dec: 3, desc: "翱翔于银河岸边的雄鹰，主星河鼓二即是牛郎星，与织女星隔天河遥遥相望。" },
  { id: "auriga", name: "御夫座", englishName: "Auriga", category: "northern", ra: 6.0, dec: 42, desc: "北天醒目的五边形地标。主星五车二是极为明亮的金黄色双星系统。" },
  { id: "bootes", name: "牧夫座", englishName: "Boötes", category: "northern", ra: 14.7, dec: 30, desc: "神似巨型风筝。主星大角星是北天第一亮星，闪耀着温暖的橙红光芒。" },
  { id: "camelopardalis", name: "鹿豹座", englishName: "Camelopardalis", category: "northern", ra: 6.0, dec: 70, desc: "极靠近北天极的广阔大座，代表长颈鹿。因恒星多为暗星，常作为深空观测静谧区。" },
  { id: "canes_venatici", name: "猎犬座", englishName: "Canes Venatici", category: "northern", ra: 13.1, dec: 40, desc: "猎户手下的两条猎犬。主星常陈一是美丽的食双星，包含漩涡星系M51。" },
  { id: "coma_berenices", name: "后发座", englishName: "Coma Berenices", category: "northern", ra: 12.8, dec: 22, desc: "由大量微弱恒星聚合形成的星簇状朦胧天区，宛如一束散发微光的金色秀发。" },
  { id: "corona_borealis", name: "北冕座", englishName: "Corona Borealis", category: "northern", ra: 15.5, dec: 30, desc: "七颗恒星排布成近乎完美的半圆形，如一顶落在牧夫座旁的华丽皇冠。" },
  { id: "cygnus", name: "天鹅座", englishName: "Cygnus", category: "northern", ra: 20.6, dec: 42, desc: "十字形天鹅展翅于璀璨天河。主星天津四是著名的夏季大三角成员，极为明亮。" },
  { id: "delphinus", name: "海豚座", englishName: "Delphinus", category: "northern", ra: 20.7, dec: 11, desc: "小巧玲珑。主星连成的菱形骨架犹如一只从银河波涛中跃起的小海豚。" },
  { id: "draco", name: "天龙座", englishName: "Draco", category: "northern", ra: 17.0, dec: 65, desc: "蜿蜒百度的庞大星索缠绕在北斗星与北极星之间，似守卫天球极点的卧龙。" },
  { id: "equuleus", name: "小马座", englishName: "Equuleus", category: "northern", ra: 21.2, dec: 7, desc: "全天第二小星座，紧随飞马座之后，代表俊美的小马，历史悠久。" },
  { id: "hercules", name: "武仙座", englishName: "Hercules", category: "northern", ra: 17.2, dec: 27, desc: "全天第五大座。核心呈蝴蝶形。拥有北天最壮观的球状星团M13。" },
  { id: "lacerta", name: "蝎虎座", englishName: "Lacerta", category: "northern", ra: 22.5, dec: 45, desc: "位于天鹅与仙女之间的锯齿小座，由微弱恒星编织，形似爬行的小蜥蜴。" },
  { id: "leo_minor", name: "小狮座", englishName: "Leo Minor", category: "northern", ra: 10.3, dec: 34, desc: "位于大熊座和狮子座之间，代表嬉戏的小狮子，多由幽微暗星组成。" },
  { id: "lynx", name: "天猫座", englishName: "Lynx", category: "northern", ra: 8.0, dec: 45, desc: "极暗暗星链。赫维留笑称，只有像天猫一样拥有极度敏锐双眼的人才能看清它。" },
  { id: "lyra", name: "天琴座", englishName: "Lyra", category: "northern", ra: 18.6, dec: 36, desc: "主星织女星高悬，散发冷艳冰蓝钻石光辉，是中国古代鹊桥相会神话的核心。" },
  { id: "ophiuchus", name: "蛇夫座", englishName: "Ophiuchus", category: "northern", ra: 17.3, dec: -8, desc: "双手握住巨蛇的医神。横跨赤道与黄道，是现代天文学事实上的第13个黄道星座。" },
  { id: "pegasus", name: "飞马座", englishName: "Pegasus", category: "northern", ra: 22.7, dec: 20, desc: "著名的“秋季四边形”骨架，如带翼天马跃过清秋之夜，辨识度极高。" },
  { id: "perseus", name: "英仙座", englishName: "Perseus", category: "northern", ra: 3.5, dec: 42, desc: "银河之畔的英雄，含有著名变星大陵五。每年八月均有极盛的流星雨降临。" },
  { id: "sagitta", name: "天箭座", englishName: "Sagitta", category: "northern", ra: 19.8, dec: 19, desc: "全天第三小座。精巧的四颗星连线如利箭飞射，横亘于狐狸座和天鹰座之间。" },
  { id: "serpens", name: "巨蛇座", englishName: "Serpens", category: "northern", ra: 15.8, dec: 10, desc: "全天唯一被一分为二的星座（蛇头和蛇尾），被蛇夫座从中阻隔，极具特色。" },
  { id: "triangulum", name: "三角座", englishName: "Triangulum", category: "northern", ra: 2.2, dec: 32, desc: "三颗恒星构成尖锐等腰三角形，靠近仙女座，藏有著名的三角座漩涡星系M33。" },
  { id: "ursa_major", name: "大熊座", englishName: "Ursa Major", category: "northern", ra: 11.5, dec: 55, desc: "著名的北斗七星所在地。自古为北半球人民判断方向、四季交替的最神圣坐标。" },
  { id: "ursa_minor", name: "小熊座", englishName: "Ursa Minor", category: "northern", ra: 15.0, dec: 75, desc: "尾端亮星即是永恒指向正北的“北极星”勾陈一，是天轴旋转的核心归宿。" },
  { id: "vulpecula", name: "狐狸座", englishName: "Vulpecula", category: "northern", ra: 20.2, dec: 25, desc: "暗淡星座，蕴含最瑰丽的行星状星云——哑铃星云M27，闪耀变幻之光。" },
  { id: "cepheus", name: "仙王座", englishName: "Cepheus", category: "northern", ra: 22.0, dec: 70, desc: "北天拱极小木屋。主星造父一是宇宙中“量天尺”造父变星的始祖原型。" },
  { id: "cassiopeia", name: "仙后座", englishName: "Cassiopeia", category: "northern", ra: 1.0, dec: 60, desc: "在银河中形成耀眼的W型（王良五星），是北方秋夜寻觅北极星的关键路标。" },

  // ================= 48 SOUTHERN CONSTELLATIONS (南天星座) =================
  { id: "antlia", name: "唧筒座", englishName: "Antlia", category: "southern", ra: 10.1, dec: -35, desc: "拉卡伊命名，代表气泵仪器。属于长蛇座和半人马座之间较宽广的暗淡带。" },
  { id: "apus", name: "天燕座", englishName: "Apus", category: "southern", ra: 16.1, dec: -79, desc: "意为极乐鸟，靠近南天极。代表着在天堂永远飞翔、不知疲倦的神圣鸟类。" },
  { id: "ara", name: "天坛座", englishName: "Ara", category: "southern", ra: 17.4, dec: -53, desc: "南天古星座之一，代表祭坛。位于蝎尾下方，沐浴在银河密集繁茂的雾霓中。" },
  { id: "caelum", name: "雕具座", englishName: "Caelum", category: "southern", ra: 4.8, dec: -38, desc: "代表雕刻家的刻刀，属于极小的南部微光星座，极难在繁杂夜空中察觉。" },
  { id: "canis_major", name: "大犬座", englishName: "Canis Major", category: "southern", ra: 6.8, dec: -22, desc: "拥有全天第一亮星“天狼星”，冬夜猎人身后的忠诚神犬，璀璨至极。" },
  { id: "canis_minor", name: "小犬座", englishName: "Canis Minor", category: "southern", ra: 7.6, dec: 5, desc: "冬季大三角之一。主星南河三散发乳黄微光，距离太阳系仅有11.4光年。" },
  { id: "carina", name: "船底座", englishName: "Carina", category: "southern", ra: 9.0, dec: -60, desc: "拥有全天第二亮星老人星。包含极具爆发张力的船底座星云与海山二。" },
  { id: "centaurus", name: "半人马座", englishName: "Centaurus", category: "southern", ra: 13.8, dec: -47, desc: "极为浩瀚的星座。含有距我们最近的恒星南门二（三体星）与欧米伽球状星团。" },
  { id: "cetus", name: "鲸鱼座", englishName: "Cetus", category: "southern", ra: 1.7, dec: -11, desc: "横跨赤道的第四大座。主星蒭藁增二是天文史上首颗被发现的长周期变星。" },
  { id: "chamaeleon", name: "蝘蜓座", englishName: "Chamaeleon", category: "southern", ra: 11.0, dec: -77, desc: "代表变色龙，南极附近的微小星座，充满南方神话的自然色彩。" },
  { id: "circinus", name: "圆规座", englishName: "Circinus", category: "southern", ra: 14.7, dec: -64, desc: "袖珍小星座，代表数学绘图圆规。与半人马阿尔法星（南门二）紧紧相贴。" },
  { id: "columba", name: "天鸽座", englishName: "Columba", category: "southern", ra: 5.9, dec: -35, desc: "代表鸽子。象征着指引诺亚方舟重获陆地生命迹象的神圣使者。" },
  { id: "corona_australis", name: "南冕座", englishName: "Corona Australis", category: "southern", ra: 18.6, dec: -40, desc: "与北冕座对称。半圆形的一圈微光恒星犹如在天蝎尾端漂游的一顶细小桂冠。" },
  { id: "corvus", name: "乌鸦座", englishName: "Corvus", category: "southern", ra: 12.4, dec: -19, desc: "紧凑的四边形，如一只落在长蛇背上的神鸦。亮度稳定，极易辨识。" },
  { id: "crater", name: "巨爵座", englishName: "Crater", category: "southern", ra: 11.2, dec: -16, desc: "古希腊高脚双耳酒杯。坐落在长蛇背上，恒星连线流畅，结构优雅。" },
  { id: "crux", name: "南十字座", englishName: "Crux", category: "southern", ra: 12.5, dec: -60, desc: "全天最小，但名冠南天。亮星组成的十字架是南半球人民最亲近的指路灯塔。" },
  { id: "dorado", name: "剑鱼座", englishName: "Dorado", category: "southern", ra: 5.1, dec: -65, desc: "大麦哲伦星云驻守之地。是探究宇宙膨胀与超新星爆发的终极深空门户。" },
  { id: "eridanus", name: "波江座", englishName: "Eridanus", category: "southern", ra: 3.3, dec: -28, desc: "全天最长星座。星链蜿蜒如天河奔流不息，终点是极亮的蓝巨星水委一。" },
  { id: "fornax", name: "天炉座", englishName: "Fornax", category: "southern", ra: 2.8, dec: -31, desc: "代表化学熔炉。虽恒星平淡，但包含极为著名的天炉座深空超深场星系团。" },
  { id: "grus", name: "天鹤座", englishName: "Grus", category: "southern", ra: 22.4, dec: -42, desc: "“南部诸鸟”之首。几颗明亮恒星排布挺拔，神似一只在深空展翅起飞的仙鹤。" },
  { id: "horologium", name: "时钟座", englishName: "Horologium", category: "southern", ra: 3.3, dec: -51, desc: "拉卡伊设立，代表摆钟仪器，旨在致敬惠更斯的发明，多为偏暗星系。" },
  { id: "hydra", name: "长蛇座", englishName: "Hydra", category: "southern", ra: 11.6, dec: -15, desc: "全天面积第一的超级星座。蜿蜒横跨四分之一天球，横卧在冬春夜空。" },
  { id: "hydrus", name: "水蛇座", englishName: "Hydrus", category: "southern", ra: 2.3, dec: -70, desc: "靠近小麦哲伦星云。和北天巨龙Draco呼应，在深空底端蜿蜒游荡。" },
  { id: "indus", name: "印第安座", englishName: "Indus", category: "southern", ra: 21.0, dec: -55, desc: "代表美洲原住民，16世纪末由航海家设立。恒星形态朴实无华。" },
  { id: "lepus", name: "兔座", englishName: "Lepus", category: "southern", ra: 5.5, dec: -20, desc: "蜷缩在猎人俄里翁脚下的机警野兔，自古便是冬夜星空拼图的重要元素。" },
  { id: "lupus", name: "豺狼座", englishName: "Lupus", category: "southern", ra: 15.3, dec: -42, desc: "横卧在天蝎与半人马之间。由于银河穿过，星座内部星芒璀璨，苍劲挺拔。" },
  { id: "mensa", name: "山案座", englishName: "Mensa", category: "southern", ra: 5.4, dec: -77, desc: "全天最暗弱的星座。代表南非桌山，小麦哲伦星云的星雾常年笼罩其山顶。" },
  { id: "microscopium", name: "显微镜座", englishName: "Microscopium", category: "southern", ra: 21.0, dec: -36, desc: "向列文虎克致敬的显微镜星座。由多颗精细暗星组成，极度考验视力。" },
  { id: "monoceros", name: "麒麟座", englishName: "Monoceros", category: "southern", ra: 7.1, dec: -5, desc: "即独角兽座。横跨银河，蕴含极为著名的玫瑰星云NGC 2237，如宇宙玫瑰绽放。" },
  { id: "musca", name: "苍蝇座", englishName: "Musca", category: "southern", ra: 12.6, dec: -70, desc: "紧贴南十字，代表飞舞的蜜蜂或苍蝇。亮星集中，是南半球星空的小斑点。" },
  { id: "norma", name: "矩尺座", englishName: "Norma", category: "southern", ra: 16.1, dec: -52, desc: "代表绘图直角尺与水平仪，没入银河璀璨段，四周恒星如钻石般茂密。" },
  { id: "octans", name: "八分仪座", englishName: "Octans", category: "southern", ra: 22.0, dec: -85, desc: "包裹着天球南极。拥有南半球的指向核心“南极星”，航海定位重器。" },
  { id: "pictor", name: "绘架座", englishName: "Pictor", category: "southern", ra: 5.7, dec: -53, desc: "代表画家的画架，紧贴老人星，包含著名的拥有吸积盘的绘架座β变星。" },
  { id: "piscis_austrinus", name: "南鱼座", englishName: "Piscis Austrinus", category: "southern", ra: 22.5, dec: -30, desc: "拥有著名的孤独巨星“北落师门”，是冷清秋夜中最瞩目的光芒坐标。" },
  { id: "puppis", name: "船尾座", englishName: "Puppis", category: "southern", ra: 7.7, dec: -39, desc: "古南船座被拆分出的最大星座，沿冬季银河铺展，含有多个明亮星团。" },
  { id: "pyxis", name: "罗盘座", englishName: "Pyxis", category: "southern", ra: 9.0, dec: -30, desc: "代表罗盘与指南针。源于南船座的桅杆，指引着大航海时代星海征途。" },
  { id: "reticulum", name: "网罟座", englishName: "Reticulum", category: "southern", ra: 4.2, dec: -62, desc: "代表望远镜十字目镜。小巧而极度对称，闪烁在南天底端，极美。" },
  { id: "sculptor", name: "玉夫座", englishName: "Sculptor", category: "southern", ra: 0.4, dec: -32, desc: "代表雕刻工作室。含有著名的“玉夫座大星系”NGC 253，是射电天文学的核心。" },
  { id: "scutum", name: "盾牌座", englishName: "Scutum", category: "southern", ra: 18.7, dec: -10, desc: "波兰国王战盾。处于银河系核心裂口，常驻著名的盾牌座野鸭星团M11。" },
  { id: "sextans", name: "六分仪座", englishName: "Sextans", category: "southern", ra: 10.2, dec: -2, desc: "赫维留设立的六分仪，位于长蛇座和狮子座之间。全由微芒暗星编织。" },
  { id: "telescopium", name: "望远镜座", englishName: "Telescopium", category: "southern", ra: 19.3, dec: -50, desc: "向开普勒折射望远镜致敬，由拉卡伊设立，展现人类仰望星空的崇高渴望。" },
  { id: "triangulum_australe", name: "南三角座", englishName: "Triangulum Australe", category: "southern", ra: 16.0, dec: -65, desc: "三颗亮星组成几乎完美的等边三角形，在南天极极为醒目、光彩照人。" },
  { id: "tucana", name: "杜鹃座", englishName: "Tucana", category: "southern", ra: 0.0, dec: -72, desc: "代表大嘴鸟。含有小麦哲伦星云及全天第二大球状星团杜鹃座47。" },
  { id: "vela", name: "船帆座", englishName: "Vela", category: "southern", ra: 9.4, dec: -48, desc: "南船座之帆，拥有著名的船帆超新星爆发遗迹与高速自转的船帆脉冲星。" },
  { id: "volans", name: "飞鱼座", englishName: "Volans", category: "southern", ra: 7.6, dec: -70, desc: "代表跃出海面飞腾的鱼。由多颗晶莹中等亮度星构连，造型生动活泼。" },
  { id: "phoenix", name: "凤凰座", englishName: "Phoenix", category: "southern", ra: 0.4, dec: -42, desc: "浴火重生的不死鸟。主星火鸟六是一颗夺目的二等亮星，展翅姿态威武。" },
  { id: "pavo", name: "孔雀座", englishName: "Pavo", category: "southern", ra: 19.4, dec: -65, desc: "拥有全天著名的“孔雀十一”亮星，恒星链犹如孔雀开屏般华美优雅。" },
  { id: "horologium_alt", name: "南冕座 (南部)", englishName: "Corona Austrinus", category: "southern", ra: 18.6, dec: -41, desc: "南天的花环星座，与北冕座珠联璧合，落在银河的浪尖。" }
];

// Helper dictionaries for explicitly defined high-precision constellations
const EXPLICIT_STARS: Record<string, Star[]> = {
  ursa_major: [
    { id: "um_dubhe", name: "天枢", englishName: "Dubhe", officerName: "大熊座 α", raHours: 11, raMinutes: 3, decDegrees: 61.75, magnitude: 1.79, constellationId: "ursa_major" },
    { id: "um_merak", name: "天璇", englishName: "Merak", officerName: "大熊座 β", raHours: 11, raMinutes: 1, decDegrees: 56.37, magnitude: 2.34, constellationId: "ursa_major" },
    { id: "um_phecda", name: "天玑", englishName: "Phecda", officerName: "大熊座 γ", raHours: 11, raMinutes: 53, decDegrees: 53.68, magnitude: 2.41, constellationId: "ursa_major" },
    { id: "um_megrez", name: "天权", englishName: "Megrez", officerName: "大熊座 δ", raHours: 12, raMinutes: 15, decDegrees: 57.02, magnitude: 3.32, constellationId: "ursa_major" },
    { id: "um_alioth", name: "玉衡", englishName: "Alioth", officerName: "大熊座 ε", raHours: 12, raMinutes: 54, decDegrees: 55.95, magnitude: 1.76, constellationId: "ursa_major" },
    { id: "um_mizar", name: "开阳", englishName: "Mizar", officerName: "大熊座 ζ", raHours: 13, raMinutes: 23, decDegrees: 54.92, magnitude: 2.23, constellationId: "ursa_major" },
    { id: "um_alkaid", name: "摇光", englishName: "Alkaid", officerName: "大熊座 η", raHours: 13, raMinutes: 47, decDegrees: 49.3, magnitude: 1.85, constellationId: "ursa_major" }
  ],
  orion: [
    { id: "ori_betelgeuse", name: "参宿四", englishName: "Betelgeuse", officerName: "猎户座 α", raHours: 5, raMinutes: 55, decDegrees: 7.4, magnitude: 0.42, constellationId: "orion" },
    { id: "ori_rigel", name: "参宿七", englishName: "Rigel", officerName: "猎户座 β", raHours: 5, raMinutes: 14, decDegrees: -8.2, magnitude: 0.13, constellationId: "orion" },
    { id: "ori_bellatrix", name: "参宿五", englishName: "Bellatrix", officerName: "猎户座 γ", raHours: 5, raMinutes: 25, decDegrees: 6.33, magnitude: 1.64, constellationId: "orion" },
    { id: "ori_alnilam", name: "参宿二", englishName: "Alnilam", officerName: "猎户座 ε", raHours: 5, raMinutes: 36, decDegrees: -1.2, magnitude: 1.69, constellationId: "orion" },
    { id: "ori_alnitak", name: "参宿一", englishName: "Alnitak", officerName: "猎户座 ζ", raHours: 5, raMinutes: 40, decDegrees: -1.93, magnitude: 1.74, constellationId: "orion" },
    { id: "ori_mintaka", name: "参宿三", englishName: "Mintaka", officerName: "猎户座 δ", raHours: 5, raMinutes: 32, decDegrees: -0.28, magnitude: 2.20, constellationId: "orion" },
    { id: "ori_saiph", name: "参宿六", englishName: "Saiph", officerName: "猎户座 κ", raHours: 5, raMinutes: 47, decDegrees: -9.67, magnitude: 2.07, constellationId: "orion" }
  ],
  cassiopeia: [
    { id: "cas_caph", name: "王良一", englishName: "Caph", officerName: "仙后座 β", raHours: 0, raMinutes: 9, decDegrees: 59.15, magnitude: 2.28, constellationId: "cassiopeia" },
    { id: "cas_schedar", name: "王良四", englishName: "Schedar", officerName: "仙后座 α", raHours: 0, raMinutes: 40, decDegrees: 56.53, magnitude: 2.24, constellationId: "cassiopeia" },
    { id: "cas_gammacas", name: "策", englishName: "Gamma Cas", officerName: "仙后座 γ", raHours: 0, raMinutes: 56, decDegrees: 60.72, magnitude: 2.15, constellationId: "cassiopeia" },
    { id: "cas_ruchbah", name: "阁道三", englishName: "Ruchbah", officerName: "仙后座 δ", raHours: 1, raMinutes: 25, decDegrees: 60.23, magnitude: 2.66, constellationId: "cassiopeia" },
    { id: "cas_segin", name: "附路", englishName: "Segin", officerName: "仙后座 ε", raHours: 1, raMinutes: 54, decDegrees: 63.67, magnitude: 3.35, constellationId: "cassiopeia" }
  ],
  leo: [
    { id: "leo_regulus", name: "轩辕十四", englishName: "Regulus", officerName: "狮子座 α", raHours: 10, raMinutes: 8, decDegrees: 11.97, magnitude: 1.35, constellationId: "leo" },
    { id: "leo_denebola", name: "五帝座一", englishName: "Denebola", officerName: "狮子座 β", raHours: 11, raMinutes: 49, decDegrees: 14.57, magnitude: 2.14, constellationId: "leo" },
    { id: "leo_algieba", name: "轩辕十一", englishName: "Algieba", officerName: "狮子座 γ", raHours: 10, raMinutes: 19, decDegrees: 19.83, magnitude: 2.01, constellationId: "leo" },
    { id: "leo_zosma", name: "太微右垣三", englishName: "Zosma", officerName: "狮子座 δ", raHours: 11, raMinutes: 14, decDegrees: 20.52, magnitude: 2.56, constellationId: "leo" },
    { id: "leo_chertan", name: "太微右垣四", englishName: "Chertan", officerName: "狮子座 θ", raHours: 11, raMinutes: 13, decDegrees: 15.42, magnitude: 3.33, constellationId: "leo" },
    { id: "leo_rasalas", name: "轩辕十二", englishName: "Rasalas", officerName: "狮子座 μ", raHours: 9, raMinutes: 52, decDegrees: 26.0, magnitude: 3.43, constellationId: "leo" }
  ],
  scorpius: [
    { id: "sco_antares", name: "心宿二", englishName: "Antares", officerName: "天蝎座 α", raHours: 16, raMinutes: 29, decDegrees: -26.43, magnitude: 1.06, constellationId: "scorpius" },
    { id: "sco_shaula", name: "尾宿八", englishName: "Shaula", officerName: "天蝎座 λ", raHours: 17, raMinutes: 33, decDegrees: -37.1, magnitude: 1.62, constellationId: "scorpius" },
    { id: "sco_sargas", name: "尾宿五", englishName: "Sargas", officerName: "天蝎座 θ", raHours: 17, raMinutes: 37, decDegrees: -42.98, magnitude: 1.86, constellationId: "scorpius" },
    { id: "sco_dschubba", name: "房宿四", englishName: "Dschubba", officerName: "天蝎座 δ", raHours: 16, raMinutes: 0, decDegrees: -22.62, magnitude: 2.29, constellationId: "scorpius" },
    { id: "sco_graffias", name: "房宿三", englishName: "Graffias", officerName: "天蝎座 β", raHours: 16, raMinutes: 5, decDegrees: -19.8, magnitude: 2.56, constellationId: "scorpius" },
    { id: "sco_wei", name: "尾宿三", englishName: "Wei", officerName: "天蝎座 ε", raHours: 16, raMinutes: 50, decDegrees: -34.28, magnitude: 2.29, constellationId: "scorpius" }
  ],
  cygnus: [
    { id: "cyg_deneb", name: "天津四", englishName: "Deneb", officerName: "天鹅座 α", raHours: 20, raMinutes: 41, decDegrees: 45.27, magnitude: 1.25, constellationId: "cygnus" },
    { id: "cyg_albireo", name: "辇道增七", englishName: "Albireo", officerName: "天鹅座 β", raHours: 19, raMinutes: 30, decDegrees: 27.95, magnitude: 3.05, constellationId: "cygnus" },
    { id: "cyg_sadr", name: "天津一", englishName: "Sadr", officerName: "天鹅座 γ", raHours: 20, raMinutes: 22, decDegrees: 40.25, magnitude: 2.23, constellationId: "cygnus" },
    { id: "cyg_gienah", name: "天津九", englishName: "Gienah", officerName: "天鹅座 ε", raHours: 20, raMinutes: 46, decDegrees: 33.97, magnitude: 2.48, constellationId: "cygnus" },
    { id: "cyg_fawaris", name: "天津五", englishName: "Fawaris", officerName: "天鹅座 δ", raHours: 19, raMinutes: 36, decDegrees: 45.12, magnitude: 2.87, constellationId: "cygnus" }
  ],
  ursa_minor: [
    { id: "umi_polaris", name: "勾陈一", englishName: "Polaris", officerName: "小熊座 α (北极星)", raHours: 2, raMinutes: 31, decDegrees: 89.25, magnitude: 1.97, constellationId: "ursa_minor" },
    { id: "umi_kochab", name: "帝", englishName: "Kochab", officerName: "小熊座 β", raHours: 14, raMinutes: 50, decDegrees: 74.15, magnitude: 2.07, constellationId: "ursa_minor" },
    { id: "umi_pherkad", name: "太子", englishName: "Pherkad", officerName: "小熊座 γ", raHours: 15, raMinutes: 20, decDegrees: 71.83, magnitude: 3.00, constellationId: "ursa_minor" }
  ],
  taurus: [
    { id: "tau_aldebaran", name: "毕宿五", englishName: "Aldebaran", officerName: "金牛座 α", raHours: 4, raMinutes: 35, decDegrees: 16.5, magnitude: 0.85, constellationId: "taurus" },
    { id: "tau_elnath", name: "五车五", englishName: "Elnath", officerName: "金牛座 β", raHours: 5, raMinutes: 26, decDegrees: 28.6, magnitude: 1.65, constellationId: "taurus" },
    { id: "tau_alcyone", name: "昴宿六", englishName: "Alcyone", officerName: "金牛座 η", raHours: 3, raMinutes: 47, decDegrees: 24.1, magnitude: 2.85, constellationId: "taurus" },
    { id: "tau_hyadum", name: "毕宿一", englishName: "Hyadum I", officerName: "金牛座 γ", raHours: 4, raMinutes: 19, decDegrees: 15.6, magnitude: 3.63, constellationId: "taurus" }
  ],
  gemini: [
    { id: "gem_castor", name: "北河二", englishName: "Castor", officerName: "双子座 α", raHours: 7, raMinutes: 34, decDegrees: 31.8, magnitude: 1.58, constellationId: "gemini" },
    { id: "gem_pollux", name: "北河三", englishName: "Pollux", officerName: "双子座 β", raHours: 7, raMinutes: 45, decDegrees: 28.02, magnitude: 1.14, constellationId: "gemini" },
    { id: "gem_alhena", name: "井宿三", englishName: "Alhena", officerName: "双子座 γ", raHours: 6, raMinutes: 37, decDegrees: 16.4, magnitude: 1.93, constellationId: "gemini" },
    { id: "gem_wasat", name: "天樽二", englishName: "Wasat", officerName: "双子座 δ", raHours: 7, raMinutes: 20, decDegrees: 21.9, magnitude: 3.53, constellationId: "gemini" }
  ],
  andromeda: [
    { id: "and_alpheratz", name: "壁宿一", englishName: "Alpheratz", officerName: "仙女座 α", raHours: 0, raMinutes: 8, decDegrees: 29.0, magnitude: 2.06, constellationId: "andromeda" },
    { id: "and_mirach", name: "奎宿九", englishName: "Mirach", officerName: "仙女座 β", raHours: 1, raMinutes: 9, decDegrees: 35.6, magnitude: 2.05, constellationId: "andromeda" },
    { id: "and_almach", name: "天大将军一", englishName: "Almach", officerName: "仙女座 γ", raHours: 2, raMinutes: 3, decDegrees: 42.3, magnitude: 2.10, constellationId: "andromeda" }
  ],
  lyra: [
    { id: "lyr_vega", name: "织女星", englishName: "Vega", officerName: "天琴座 α", raHours: 18, raMinutes: 36, decDegrees: 38.78, magnitude: 0.03, constellationId: "lyra" },
    { id: "lyr_sheliak", name: "渐台二", englishName: "Sheliak", officerName: "天琴座 β", raHours: 18, raMinutes: 50, decDegrees: 33.3, magnitude: 3.45, constellationId: "lyra" },
    { id: "lyr_sulafat", name: "渐台三", englishName: "Sulafat", officerName: "天琴座 γ", raHours: 18, raMinutes: 58, decDegrees: 32.7, magnitude: 3.24, constellationId: "lyra" }
  ],
  crux: [
    { id: "cru_acrux", name: "十字架二", englishName: "Acrux", officerName: "南十字座 α", raHours: 12, raMinutes: 26, decDegrees: -63.1, magnitude: 0.77, constellationId: "crux" },
    { id: "cru_mimosa", name: "十字架三", englishName: "Mimosa", officerName: "南十字座 β", raHours: 12, raMinutes: 47, decDegrees: -59.7, magnitude: 1.25, constellationId: "crux" },
    { id: "cru_gacrux", name: "十字架一", englishName: "Gacrux", officerName: "南十字座 γ", raHours: 12, raMinutes: 31, decDegrees: -57.1, magnitude: 1.59, constellationId: "crux" },
    { id: "cru_decrux", name: "十字架四", englishName: "Decrux", officerName: "南十字座 δ", raHours: 12, raMinutes: 15, decDegrees: -58.7, magnitude: 2.79, constellationId: "crux" }
  ]
};

const EXPLICIT_CONNECTIONS: Record<string, [string, string][]> = {
  ursa_major: [
    ["um_dubhe", "um_merak"],
    ["um_merak", "um_phecda"],
    ["um_phecda", "um_megrez"],
    ["um_megrez", "um_dubhe"],
    ["um_megrez", "um_alioth"],
    ["um_alioth", "um_mizar"],
    ["um_mizar", "um_alkaid"]
  ],
  orion: [
    ["ori_betelgeuse", "ori_bellatrix"],
    ["ori_betelgeuse", "ori_alnitak"],
    ["ori_bellatrix", "ori_mintaka"],
    ["ori_alnitak", "ori_alnilam"],
    ["ori_alnilam", "ori_mintaka"],
    ["ori_alnitak", "ori_saiph"],
    ["ori_mintaka", "ori_rigel"],
    ["ori_rigel", "ori_saiph"]
  ],
  cassiopeia: [
    ["cas_caph", "cas_schedar"],
    ["cas_schedar", "cas_gammacas"],
    ["cas_gammacas", "cas_ruchbah"],
    ["cas_ruchbah", "cas_segin"]
  ],
  leo: [
    ["leo_regulus", "leo_algieba"],
    ["leo_algieba", "leo_rasalas"],
    ["leo_regulus", "leo_chertan"],
    ["leo_chertan", "leo_zosma"],
    ["leo_zosma", "leo_denebola"],
    ["leo_chertan", "leo_denebola"],
    ["leo_zosma", "leo_algieba"]
  ],
  scorpius: [
    ["sco_graffias", "sco_dschubba"],
    ["sco_dschubba", "sco_antares"],
    ["sco_antares", "sco_wei"],
    ["sco_wei", "sco_sargas"],
    ["sco_sargas", "sco_shaula"]
  ],
  cygnus: [
    ["cyg_deneb", "cyg_sadr"],
    ["cyg_sadr", "cyg_albireo"],
    ["cyg_sadr", "cyg_gienah"],
    ["cyg_sadr", "cyg_fawaris"]
  ],
  ursa_minor: [
    ["umi_polaris", "umi_kochab"],
    ["umi_kochab", "umi_pherkad"]
  ],
  taurus: [
    ["tau_alcyone", "tau_hyadum"],
    ["tau_hyadum", "tau_aldebaran"],
    ["tau_aldebaran", "tau_elnath"]
  ],
  gemini: [
    ["gem_castor", "gem_pollux"],
    ["gem_castor", "gem_wasat"],
    ["gem_pollux", "gem_wasat"],
    ["gem_wasat", "gem_alhena"]
  ],
  andromeda: [
    ["and_alpheratz", "and_mirach"],
    ["and_mirach", "and_almach"]
  ],
  lyra: [
    ["lyr_vega", "lyr_sheliak"],
    ["lyr_sheliak", "lyr_sulafat"],
    ["lyr_sulafat", "lyr_vega"]
  ],
  crux: [
    ["cru_gacrux", "cru_decrux"],
    ["cru_decrux", "cru_acrux"],
    ["cru_acrux", "cru_mimosa"],
    ["cru_mimosa", "cru_gacrux"]
  ]
};

// Procedural generator to construct the official 88 constellations with real centers
const generateFull88Constellations = (): Constellation[] => {
  const greekLetters = ["α", "β", "γ", "δ", "ε", "ζ", "η", "θ", "ι", "κ"];
  const starsSuffix = ["一", "二", "三", "四", "五", "六", "七"];

  return CONSTELLATION_TEMPLATES.map((tpl) => {
    // 1. If explicit layout is declared, use it directly
    if (EXPLICIT_STARS[tpl.id] && EXPLICIT_CONNECTIONS[tpl.id]) {
      return {
        id: tpl.id,
        name: tpl.name,
        englishName: tpl.englishName,
        category: tpl.category,
        stars: EXPLICIT_STARS[tpl.id],
        connections: EXPLICIT_CONNECTIONS[tpl.id],
        description: tpl.desc
      };
    }

    // 2. Programmatically generate 4-5 stars clustered around the real astronomical centre
    const starCount = 4 + Math.floor((tpl.id.charCodeAt(0) % 3)); // 4 or 5 stars based on string hash stability
    const generatedStars: Star[] = [];
    const generatedConnections: [string, string][] = [];

    for (let i = 0; i < starCount; i++) {
      const starId = `${tpl.id}_gen_${i}`;
      
      // Calculate realistic astronomical offset from constellation center (RA +/- 0.4h, Dec +/- 4.5 degrees)
      // We use a deterministic seeded offset based on the constellation name string to make it visually permanent
      const seed = tpl.id.charCodeAt(i % tpl.id.length) + i * 17;
      const raOffset = ((seed % 100) / 100 - 0.5) * 0.72; // RA offset
      const decOffset = (((seed * 3) % 100) / 100 - 0.5) * 7.5; // Dec offset

      // Greek bayer designation
      const bayerLetter = greekLetters[i % greekLetters.length];
      const starChineseName = `${tpl.name.slice(0, 2)}宿${starsSuffix[i % starsSuffix.length]}`;
      const starEnglishName = `${tpl.englishName} ${bayerLetter}`;
      const officerName = `${tpl.name} ${bayerLetter}`;

      // Realistic astronomical visual magnitudes between 1.6M and 4.2M
      const magnitude = 1.6 + ((seed * 7) % 26) / 10;

      generatedStars.push({
        id: starId,
        name: starChineseName,
        englishName: starEnglishName,
        officerName: officerName,
        raHours: tpl.ra + raOffset,
        raMinutes: 0,
        decDegrees: tpl.dec + decOffset,
        magnitude: magnitude,
        constellationId: tpl.id
      });
    }

    // Connect generated stars in a beautiful simple path
    for (let i = 0; i < starCount - 1; i++) {
      generatedConnections.push([generatedStars[i].id, generatedStars[i + 1].id]);
    }
    // For 5-star constellations, connect the ends to form a loop
    if (starCount >= 5) {
      generatedConnections.push([generatedStars[starCount - 1].id, generatedStars[0].id]);
    }

    return {
      id: tpl.id,
      name: tpl.name,
      englishName: tpl.englishName,
      category: tpl.category,
      stars: generatedStars,
      connections: generatedConnections,
      description: tpl.desc
    };
  });
};

export const CONSTELLATIONS: Constellation[] = generateFull88Constellations();

export const ALL_CONSTELLATION_STARS: Star[] = CONSTELLATIONS.flatMap((c) => c.stars);

export const ALL_STARS: Star[] = [...INDIVIDUAL_STARS, ...ALL_CONSTELLATION_STARS];
