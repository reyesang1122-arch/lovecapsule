// LoveCapsule — 卡牌图鉴数据 (20 cards)
// Images live directly under /public (e.g. /01_healing_boyfriend.png)

export type Rarity = "N" | "R" | "SR" | "SSR" | "UR";
export type Category = "boyfriend" | "girlfriend" | "couple";

export interface Card {
  id: string; // stable id used as localStorage key
  num: number; // 1..20
  file: string; // public path
  nameZh: string;
  nameEn: string;
  rarity: Rarity;
  category: Category;
  tagline: string; // flavour line shown on reveal / detail
}

export const CARDS: Card[] = [
  { id: "01", num: 1, file: "/01_healing_boyfriend.png", nameZh: "治愈系男友", nameEn: "Healing Boyfriend", rarity: "R", category: "boyfriend", tagline: "再糟的一天，回到他身边都会被轻轻熨平。" },
  { id: "02", num: 2, file: "/02_sporty_boyfriend.png", nameZh: "阳光运动男友", nameEn: "Sporty Boyfriend", rarity: "N", category: "boyfriend", tagline: "晨跑、球场、汗水里的青春，他都想拉你一起。" },
  { id: "03", num: 3, file: "/03_attentive_boyfriend.png", nameZh: "体贴入微男友", nameEn: "Attentive Boyfriend", rarity: "SR", category: "boyfriend", tagline: "你还没开口，他已经把伞撑到了你那一侧。" },
  { id: "04", num: 4, file: "/04_love_you_so_much.png", nameZh: "超级爱你", nameEn: "Love You So Much", rarity: "SR", category: "couple", tagline: "全世界很大，可他的眼里只装得下你。" },
  { id: "05", num: 5, file: "/05_funny_boyfriend.png", nameZh: "快乐源泉男友", nameEn: "Funny Boyfriend", rarity: "R", category: "boyfriend", tagline: "和他在一起，连叹气都会被逗成笑场。" },
  { id: "06", num: 6, file: "/06_independent_girlfriend.png", nameZh: "独立自主女友", nameEn: "Independent Girlfriend", rarity: "N", category: "girlfriend", tagline: "她有自己的星辰大海，也愿意为你留一盏灯。" },
  { id: "07", num: 7, file: "/07_sweet_girlfriend.png", nameZh: "甜心女友", nameEn: "Sweet Girlfriend", rarity: "R", category: "girlfriend", tagline: "她的撒娇，是会让人血糖飙升的那种甜。" },
  { id: "08", num: 8, file: "/08_goddess_girlfriend.png", nameZh: "女神系女友", nameEn: "Goddess Girlfriend", rarity: "SSR", category: "girlfriend", tagline: "明明可以靠颜值，却偏偏还那么爱你。" },
  { id: "09", num: 9, file: "/09_foodie_girlfriend.png", nameZh: "吃货女友", nameEn: "Foodie Girlfriend", rarity: "N", category: "girlfriend", tagline: "约会地图，是她用一家家美食一点点点亮的。" },
  { id: "10", num: 10, file: "/10_travel_couple.png", nameZh: "旅行情侣", nameEn: "Travel Couple", rarity: "SSR", category: "couple", tagline: "去哪里不重要，重要的是和你一起在路上。" },
  { id: "11", num: 11, file: "/11_cuddly_girlfriend.png", nameZh: "黏人小猫女友", nameEn: "Cuddly Girlfriend", rarity: "R", category: "girlfriend", tagline: "她像只猫，认定你，就赖在你怀里不走了。" },
  { id: "12", num: 12, file: "/12_gamer_boyfriend.png", nameZh: "电竞男友", nameEn: "Gamer Boyfriend", rarity: "N", category: "boyfriend", tagline: "上分可以输，但绝不让你在他这局掉线。" },
  { id: "13", num: 13, file: "/13_sweet_boyfriend.png", nameZh: "奶系甜心男友", nameEn: "Sweet Boyfriend", rarity: "SR", category: "boyfriend", tagline: "凶不起来的那种温柔，专门用来宠你。" },
  { id: "14", num: 14, file: "/14_communicative_boyfriend.png", nameZh: "沟通担当男友", nameEn: "Communicative Boyfriend", rarity: "N", category: "boyfriend", tagline: "再小的情绪，他都愿意陪你慢慢说清楚。" },
  { id: "15", num: 15, file: "/15_marriage_material.png", nameZh: "一生所托", nameEn: "Marriage Material", rarity: "UR", category: "couple", tagline: "心动会褪色，但他给的安稳，是想过一辈子的踏实。" },
  { id: "16", num: 16, file: "/16_independent_girlfriend2.png", nameZh: "飒爽御姐女友", nameEn: "Independent Girlfriend Ⅱ", rarity: "N", category: "girlfriend", tagline: "披风一甩自己能扛，转过身却只想被你抱。" },
  { id: "17", num: 17, file: "/17_healing_girlfriend.png", nameZh: "治愈系女友", nameEn: "Healing Girlfriend", rarity: "SR", category: "girlfriend", tagline: "她的拥抱有阳光的味道，照得进你心里的阴天。" },
  { id: "18", num: 18, file: "/18_soulmate_girlfriend.png", nameZh: "灵魂伴侣女友", nameEn: "Soulmate Girlfriend", rarity: "SSR", category: "girlfriend", tagline: "一个眼神，她就懂了你没说出口的那半句。" },
  { id: "19", num: 19, file: "/19_daily_moments.png", nameZh: "平凡日常", nameEn: "Daily Moments", rarity: "R", category: "couple", tagline: "买菜、追剧、抢被子——和你过的日子，最珍贵。" },
  { id: "20", num: 20, file: "/20_power_couple.png", nameZh: "神仙眷侣", nameEn: "Power Couple", rarity: "UR", category: "couple", tagline: "并肩站着就发光，是彼此最好的那张底牌。" },
];

export const TOTAL_CARDS = CARDS.length;

export const CARD_BY_ID: Record<string, Card> = Object.fromEntries(
  CARDS.map((c) => [c.id, c])
);

export const RARITY_ORDER: Rarity[] = ["UR", "SSR", "SR", "R", "N"];

export const RARITY_META: Record<
  Rarity,
  { label: string; rank: number; from: string; via: string; to: string; glow: string; text: string }
> = {
  UR: { label: "UR", rank: 5, from: "#fff1b8", via: "#ff8fb1", to: "#a86bff", glow: "#ffb3d9", text: "#5b1d52" },
  SSR: { label: "SSR", rank: 4, from: "#fff3c4", via: "#ffd36b", to: "#ff9e3d", glow: "#ffd76b", text: "#6b3a08" },
  SR: { label: "SR", rank: 3, from: "#e7d8ff", via: "#b98bff", to: "#8c5bff", glow: "#c9a8ff", text: "#3b1f6b" },
  R: { label: "R", rank: 2, from: "#cfe9ff", via: "#7fc0ff", to: "#4f93ff", glow: "#a9d4ff", text: "#123a6b" },
  N: { label: "N", rank: 1, from: "#e9edf2", via: "#cfd7e0", to: "#aeb9c6", glow: "#d7deea", text: "#37414f" },
};

export const CATEGORY_META: Record<Category, { label: string; emoji: string }> = {
  boyfriend: { label: "男友", emoji: "💙" },
  girlfriend: { label: "女友", emoji: "💗" },
  couple: { label: "情侣", emoji: "💞" },
};

export function cardsByRarity(rarity: Rarity): Card[] {
  return CARDS.filter((c) => c.rarity === rarity);
}
