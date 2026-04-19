// ============ 烦恼粉碎机推荐数据 ============

// 美食推荐数据
export interface FoodRecommendation {
  id: string;
  name: string;
  cover: string;
  tags: string[];
  reason: string;
  rating: number;
  address?: string;
  distance?: string;
  price?: string;
  description?: string;
  images?: string[];
}

export const foodRecommendations: FoodRecommendation[] = [
  {
    id: "food-1",
    name: "日式豚骨拉面",
    cover: "./assets/local-images/img_462b1caffb4ab6091004.jpg",
    tags: ["甜品", "暖胃", "治愈系"],
    reason: "心情不好的时候，来一碗热腾腾的拉面吧~",
    rating: 4.8,
    address: "中山路128号",
    distance: "距你1.2km",
    price: "¥68",
    description: "经典日式豚骨拉面，浓郁的猪骨汤底搭配劲道面条，配以溏心蛋和叉烧，每一口都是满足。",
    images: [
      "./assets/local-images/img_f01e92e14e2d96e2c5af.jpg",
      "./assets/local-images/img_6515e6451ac066712744.jpg",
    ],
  },
  {
    id: "food-2",
    name: "草莓奶油蛋糕",
    cover: "./assets/local-images/img_9fec0efbd62ec2e03a5c.jpg",
    tags: ["甜品", "下午茶", "治愈系"],
    reason: "甜食能让大脑分泌多巴胺，快乐就是这么简单~",
    rating: 4.6,
    address: "解放路88号",
    distance: "距你0.8km",
    price: "¥38",
    description: "新鲜草莓搭配轻盈奶油，松软的海绵蛋糕，每一口都是甜蜜的幸福感。",
  },
  {
    id: "food-3",
    name: "番茄牛腩浓汤",
    cover: "./assets/local-images/img_3e9c61fcc12e3ea1f6a5.jpg",
    tags: ["暖胃", "家常", "治愈系"],
    reason: "一碗热汤，温暖整个冬天~",
    rating: 4.7,
    address: "建设路256号",
    distance: "距你2.1km",
    price: "¥58",
    description: "慢炖4小时的牛腩，搭配新鲜番茄，酸甜开胃，暖胃又暖心。",
  },
  {
    id: "food-4",
    name: "抹茶拿铁",
    cover: "./assets/local-images/img_387254501d228f4dd8cb.jpg",
    tags: ["饮品", "下午茶", "治愈系"],
    reason: "抹茶的清香，让心情平静下来~",
    rating: 4.5,
    address: "人民路66号",
    distance: "距你0.5km",
    price: "¥28",
    description: "选用日本宇治抹茶，搭配香醇牛奶，口感顺滑，回甘悠长。",
  },
  {
    id: "food-5",
    name: "韩式石锅拌饭",
    cover: "./assets/local-images/cover-default.jpg",
    tags: ["主食", "韩式", "治愈系"],
    reason: "热腾腾的石锅，搅拌出满满的幸福感~",
    rating: 4.6,
    address: "文化路199号",
    distance: "距你1.5km",
    price: "¥42",
    description: "七种配菜搭配香煎牛肉，底部焦香的锅巴是灵魂所在。",
  },
];

// 娱乐推荐数据
export interface EntertainmentRecommendation {
  id: string;
  name: string;
  cover: string;
  tags: string[];
  reason: string;
  address?: string;
  distance?: string;
  price?: string;
  hours?: string;
  description?: string;
  images?: string[];
}

export const entertainmentRecommendations: EntertainmentRecommendation[] = [
  {
    id: "ent-1",
    name: "手工陶艺体验",
    cover: "./assets/local-images/img_91c82cb62462bc04e77f.jpg",
    tags: ["手工", "解压", "创意"],
    reason: "试试做手工，让心静下来~",
    address: "创意工坊B栋",
    distance: "距你2.5km",
    price: "¥128/人",
    hours: "10:00-21:00",
    description: "用双手创造独一无二的作品，专注的过程就是最好的解压。",
    images: [
      "./assets/local-images/img_836a3be88aeaad24145e.jpg",
    ],
  },
  {
    id: "ent-2",
    name: "城市骑行探索",
    cover: "./assets/local-images/img_9e9b41aa0254403577bd.jpg",
    tags: ["户外", "运动", "解压"],
    reason: "骑上单车，感受风的自由~",
    address: "滨江公园",
    distance: "距你1.8km",
    price: "免费",
    hours: "全天开放",
    description: "沿着江边骑行，欣赏城市风景，让烦恼随风而去。",
  },
  {
    id: "ent-3",
    name: "插花艺术课堂",
    cover: "./assets/local-images/img_16d097778eefc13486c3.jpg",
    tags: ["手工", "文艺", "治愈"],
    reason: "和花朵在一起，心情也会变好~",
    address: "花艺工作室",
    distance: "距你3.2km",
    price: "¥168/人",
    hours: "14:00-18:00",
    description: "学习插花艺术，用鲜花装点生活，让每一天都充满美好。",
  },
  {
    id: "ent-4",
    name: "猫咪咖啡馆",
    cover: "./assets/local-images/img_5d205f1cb8edf638eb27.jpg",
    tags: ["休闲", "萌宠", "治愈"],
    reason: "猫咪的呼噜声，是最好的治愈音乐~",
    address: "幸福路77号",
    distance: "距你0.9km",
    price: "¥48/人",
    hours: "11:00-21:00",
    description: "和可爱的猫咪共度悠闲时光，让毛茸茸的小家伙治愈你的心灵。",
  },
  {
    id: "ent-5",
    name: "密室逃脱",
    cover: "./assets/local-images/img_f2280e2ffe1ba792a777.jpg",
    tags: ["游戏", "团队", "刺激"],
    reason: "沉浸在解谜中，暂时忘记烦恼~",
    address: "娱乐中心3楼",
    distance: "距你1.2km",
    price: "¥88/人",
    hours: "10:00-23:00",
    description: "与好友一起挑战密室，在紧张刺激中释放压力。",
  },
];

// 音乐推荐数据
export interface MusicRecommendation {
  id: string;
  name: string;
  artist: string;
  cover: string;
  duration: string;
  reason: string;
  audioUrl?: string;
  lyrics?: string[];
}

export const musicRecommendations: MusicRecommendation[] = [
  {
    id: "music-1",
    name: "晴天",
    artist: "周杰伦",
    cover: "./assets/local-images/img_0bb23d0b81dadd05ca2e.jpg",
    duration: "4:29",
    reason: "闭上眼睛，听听这首温柔的歌~",
    lyrics: [
      "故事的小黄花",
      "从出生那年就飘着",
      "童年的荡秋千",
      "随记忆一直晃到现在",
      "刮风这天 我试过握着你手",
      "但偏偏 雨渐渐 大到我看你不见",
      "还要多久 我才能在你身边",
      "等到放晴的那天 也许我会比较好一点",
    ],
  },
  {
    id: "music-2",
    name: "小幸运",
    artist: "田馥甄",
    cover: "./assets/local-images/img_b97b1a665ef5f4c0d2aa.jpg",
    duration: "4:36",
    reason: "你是我最想留住的幸运~",
    lyrics: [
      "我听见雨滴落在青青草地",
      "我听见远方下课钟声响起",
      "可是我没有听见你的声音",
      "认真 呼唤我姓名",
    ],
  },
  {
    id: "music-3",
    name: "夜空中最亮的星",
    artist: "逃跑计划",
    cover: "./assets/local-images/img_fc88d550c3bda8527937.jpg",
    duration: "4:12",
    reason: "每颗星都为你闪烁~",
    lyrics: [
      "夜空中最亮的星",
      "能否听清",
      "那仰望的人",
      "心底的孤独和叹息",
    ],
  },
  {
    id: "music-4",
    name: "稻香",
    artist: "周杰伦",
    cover: "./assets/local-images/img_4ab580f6ed1c887856f1.jpg",
    duration: "3:43",
    reason: "回到最初的美好~",
    lyrics: [
      "对这个世界如果你有太多的抱怨",
      "跌倒了就不敢继续往前走",
      "为什么人要这么的脆弱 堕落",
      "请你打开电视看看",
    ],
  },
  {
    id: "music-5",
    name: "平凡之路",
    artist: "朴树",
    cover: "./assets/local-images/img_f040aa1665712b6010bb.jpg",
    duration: "4:45",
    reason: "平凡才是唯一的答案~",
    lyrics: [
      "徘徊着的 在路上的",
      "你要走吗 Via Via",
      "易碎的 骄傲着",
      "那也曾是我的模样",
    ],
  },
];

// 电影推荐数据
export interface MovieRecommendation {
  id: string;
  name: string;
  poster: string;
  rating: number;
  tags: string[];
  reason: string;
  director?: string;
  actors?: string[];
  duration?: string;
  description?: string;
  images?: string[];
}

export const movieRecommendations: MovieRecommendation[] = [
  {
    id: "movie-1",
    name: "千与千寻",
    poster: "./assets/local-images/img_ddc08c14e1d9be440459.jpg",
    rating: 9.4,
    tags: ["动画", "奇幻", "治愈"],
    reason: "在成长的道路上，每个人都需要勇气和善良。",
    director: "宫崎骏",
    actors: ["柊瑠美", "入野自由", "夏木真理"],
    duration: "125分钟",
    description: "千寻和爸爸妈妈一同驱车前往新家，途中误入一个神秘的隧道，来到了一个奇幻的世界...",
    images: [
      "./assets/local-images/img_2337295293e67f060413.jpg",
    ],
  },
  {
    id: "movie-2",
    name: "怦然心动",
    poster: "./assets/local-images/img_c87d5e7ef782ea4e04d4.jpg",
    rating: 9.1,
    tags: ["爱情", "青春", "温情"],
    reason: "有些人浅薄，有些人金玉其外败絮其中，但是总有一天，你会遇到一个绚丽的人。",
    director: "罗伯·莱纳",
    actors: ["玛德琳·卡罗尔", "卡兰·麦克奥利菲"],
    duration: "90分钟",
    description: "朱莉·贝克虔诚地相信三件事：树是圣洁的、她在后院里饲养的鸡生出来的鸡蛋是最卫生的、以及总有一天她会和布莱斯·罗斯基接吻。",
  },
  {
    id: "movie-3",
    name: "寻梦环游记",
    poster: "./assets/local-images/img_85b1eecab7bf7fefa1eb.jpg",
    rating: 9.1,
    tags: ["动画", "音乐", "亲情"],
    reason: "死亡不是生命的终点，遗忘才是。",
    director: "李·昂克里奇",
    actors: ["安东尼·冈萨雷斯", "盖尔·加西亚·贝纳尔"],
    duration: "105分钟",
    description: "热爱音乐的小男孩米格和落魄乐手埃克托在五彩斑斓的神秘世界开启了一段奇妙冒险旅程。",
  },
  {
    id: "movie-4",
    name: "龙猫",
    poster: "./assets/local-images/img_9a3b68911ddeead5b229.jpg",
    rating: 9.2,
    tags: ["动画", "奇幻", "治愈"],
    reason: "如果把童年再放映一遍，我们一定会先大笑，然后放声痛哭，最后挂着泪，微笑着睡去。",
    director: "宫崎骏",
    actors: ["日高法子", "坂本千夏", "糸井重里"],
    duration: "86分钟",
    description: "小月的母亲生病住院了，父亲带着她与四岁的妹妹小梅到乡间的居住。她们在森林里发现了神奇的生物——龙猫。",
  },
  {
    id: "movie-5",
    name: "海上钢琴师",
    poster: "./assets/local-images/img_1228bad8efaa9b7d77b2.jpg",
    rating: 9.3,
    tags: ["剧情", "音乐", "经典"],
    reason: "我们笑着说再见，却深知再见遥遥无期。",
    director: "朱塞佩·托纳多雷",
    actors: ["蒂姆·罗斯", "普路特·泰勒·文斯"],
    duration: "165分钟",
    description: "1900年，Virginian号豪华邮轮上，一个孤儿被遗弃在头等舱，由船上的水手抚养长大，取名1900。",
  },
];

// 随机打乱数组
export function shuffleArray<T>(array: T[]): T[] {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
}

// 获取随机推荐
export function getRandomRecommendations<T>(array: T[], count: number = 5): T[] {
  return shuffleArray(array).slice(0, count);
}
