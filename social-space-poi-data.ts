/** 模拟 POI（搭搭/活动共用，可对接地图 SDK） */
export type SocialSpacePoiItem = {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  distance?: number;
  category?: 'landmark' | 'shopping' | 'dining' | 'entertainment' | 'park' | 'transport';
};

export const SOCIAL_SPACE_POI_LIST: SocialSpacePoiItem[] = [
  // 地标景点
  {
    id: '1',
    name: '大唐不夜城',
    address: '西安市雁塔区慈恩路',
    lat: 34.2195,
    lng: 108.9648,
    distance: 120,
    category: 'landmark',
  },
  {
    id: '2',
    name: '钟楼',
    address: '西安市碑林区东西南北四条大街交会处',
    lat: 34.261,
    lng: 108.942,
    distance: 500,
    category: 'landmark',
  },
  {
    id: '3',
    name: '大雁塔',
    address: '西安市雁塔区雁塔路',
    lat: 34.22,
    lng: 108.968,
    distance: 150,
    category: 'landmark',
  },
  {
    id: '4',
    name: '回民街',
    address: '西安市莲湖区北院门',
    lat: 34.265,
    lng: 108.945,
    distance: 600,
    category: 'dining',
  },
  {
    id: '5',
    name: '曲江池遗址公园',
    address: '西安市雁塔区曲江池西路',
    lat: 34.21,
    lng: 108.97,
    distance: 200,
    category: 'park',
  },
  {
    id: '6',
    name: '大明宫国家遗址公园',
    address: '西安市新城区自强东路',
    lat: 34.29,
    lng: 108.95,
    distance: 1200,
    category: 'park',
  },
  {
    id: '7',
    name: '城墙南门',
    address: '西安市碑林区南大街',
    lat: 34.255,
    lng: 108.94,
    distance: 450,
    category: 'landmark',
  },
  // 购物中心
  {
    id: '8',
    name: '小寨赛格国际',
    address: '西安市雁塔区长安中路',
    lat: 34.225,
    lng: 108.948,
    distance: 350,
    category: 'shopping',
  },
  {
    id: '9',
    name: '大悦城',
    address: '西安市雁塔区慈恩西路',
    lat: 34.218,
    lng: 108.965,
    distance: 180,
    category: 'shopping',
  },
  {
    id: '10',
    name: '万达广场',
    address: '西安市碑林区雁塔北路',
    lat: 34.23,
    lng: 108.955,
    distance: 400,
    category: 'shopping',
  },
  {
    id: '11',
    name: '开元商城',
    address: '西安市碑林区东大街',
    lat: 34.262,
    lng: 108.943,
    distance: 550,
    category: 'shopping',
  },
  // 餐饮美食
  {
    id: '12',
    name: '永兴坊',
    address: '西安市新城区东新街',
    lat: 34.268,
    lng: 108.95,
    distance: 700,
    category: 'dining',
  },
  {
    id: '13',
    name: '洒金桥',
    address: '西安市莲湖区洒金桥',
    lat: 34.27,
    lng: 108.938,
    distance: 650,
    category: 'dining',
  },
  // 娱乐休闲
  {
    id: '14',
    name: '大唐芙蓉园',
    address: '西安市雁塔区芙蓉西路',
    lat: 34.215,
    lng: 108.975,
    distance: 250,
    category: 'entertainment',
  },
  {
    id: '15',
    name: '陕西历史博物馆',
    address: '西安市雁塔区小寨东路',
    lat: 34.225,
    lng: 108.955,
    distance: 300,
    category: 'landmark',
  },
  {
    id: '16',
    name: '西安博物院',
    address: '西安市碑林区友谊西路',
    lat: 34.24,
    lng: 108.935,
    distance: 500,
    category: 'landmark',
  },
  // 交通枢纽
  {
    id: '17',
    name: '西安北站',
    address: '西安市未央区元朔路',
    lat: 34.38,
    lng: 108.93,
    distance: 3500,
    category: 'transport',
  },
  {
    id: '18',
    name: '西安站',
    address: '西安市新城区环城北路',
    lat: 34.28,
    lng: 108.95,
    distance: 1000,
    category: 'transport',
  },
  {
    id: '19',
    name: '咸阳国际机场',
    address: '咸阳市渭城区',
    lat: 34.44,
    lng: 108.75,
    distance: 8000,
    category: 'transport',
  },
  // 公园绿地
  {
    id: '20',
    name: '兴庆宫公园',
    address: '西安市碑林区咸宁西路',
    lat: 34.245,
    lng: 108.96,
    distance: 380,
    category: 'park',
  },
];

export const DEFAULT_MAP_CENTER = { lat: 34.2195, lng: 108.9648 };

/** 根据分类获取图标颜色 */
export function getCategoryColor(category?: string): string {
  switch (category) {
    case 'landmark':
      return '#B39EEB'; // 紫色
    case 'shopping':
      return '#F1A7C5'; // 粉色
    case 'dining':
      return '#FFB74D'; // 橙色
    case 'entertainment':
      return '#4FC3F7'; // 蓝色
    case 'park':
      return '#81C784'; // 绿色
    case 'transport':
      return '#E0E0E0'; // 灰色
    default:
      return '#B39EEB';
  }
}

/** 根据分类获取图标名称 */
export function getCategoryLabel(category?: string): string {
  switch (category) {
    case 'landmark':
      return '景点';
    case 'shopping':
      return '购物';
    case 'dining':
      return '美食';
    case 'entertainment':
      return '娱乐';
    case 'park':
      return '公园';
    case 'transport':
      return '交通';
    default:
      return '地点';
  }
}
