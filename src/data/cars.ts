export type CarCondition = "new" | "used";

export type Car = {
  id: string;
  condition: CarCondition;
  brand: string;
  model: string;
  year: number;
  price: number;
  mileage: number;
  fuel: string;
  transmission: string;
  color: string;
  seats: number;
  displacement: string;
  highlights: string[];
  description: string;
  image: string;
  imageAlt: string;
};

/** 示範車款；之後請換成貴店實際庫存與實車照片 */
export const cars: Car[] = [
  {
    id: "nx-cfmoto-675sr-r",
    condition: "new",
    brand: "CFMOTO",
    model: "675SR-R",
    year: 2025,
    price: 0,
    mileage: 0,
    fuel: "汽油",
    transmission: "六速手動",
    color: "廠徽配色",
    seats: 2,
    displacement: "675cc 三缸",
    highlights: ["中量級跑車", "三缸引擎", "歡迎到店查詢"],
    description:
      "CFMOTO 675SR-R 示範車款。價格與現貨請致電或到店確認。",
    image:
      "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=1600&q=80",
    imageAlt: "跑車型電單車展示",
  },
  {
    id: "nx-cfmoto-450ss",
    condition: "new",
    brand: "CFMOTO",
    model: "450SS",
    year: 2025,
    price: 0,
    mileage: 0,
    fuel: "汽油",
    transmission: "六速手動",
    color: "黑色",
    seats: 2,
    displacement: "450cc",
    highlights: ["入門跑車", "輕量操控", "適合都會"],
    description:
      "CFMOTO 450SS 示範車款。實際配備與售價以店內為準。",
    image:
      "https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=1600&q=80",
    imageAlt: "黑色電單車側面",
  },
  {
    id: "nx-cfmoto-800mt",
    condition: "new",
    brand: "CFMOTO",
    model: "800MT",
    year: 2025,
    price: 0,
    mileage: 0,
    fuel: "汽油",
    transmission: "六速手動",
    color: "霧面灰",
    seats: 2,
    displacement: "800cc",
    highlights: ["多功能冒險", "長途友善", "到店可賞車"],
    description:
      "CFMOTO 800MT 示範車款。歡迎預約到店了解細節。",
    image:
      "https://images.unsplash.com/photo-1449426468159-d96dbf08f19f?auto=format&fit=crop&w=1600&q=80",
    imageAlt: "冒險型電單車在戶外",
  },
  {
    id: "ux-yamaha-r3-2021",
    condition: "used",
    brand: "Yamaha",
    model: "YZF-R3",
    year: 2021,
    price: 0,
    mileage: 12000,
    fuel: "汽油",
    transmission: "六速手動",
    color: "藍色",
    seats: 2,
    displacement: "321cc",
    highlights: ["二手示範", "車況以實車為準", "歡迎查詢"],
    description:
      "二手示範車款。里程、價格與車況請到店或致電確認。",
    image:
      "https://images.unsplash.com/photo-1609630875171-b1321377ee65?auto=format&fit=crop&w=1600&q=80",
    imageAlt: "藍色跑車電單車",
  },
  {
    id: "ux-honda-cb500f-2020",
    condition: "used",
    brand: "Honda",
    model: "CB500F",
    year: 2020,
    price: 0,
    mileage: 18500,
    fuel: "汽油",
    transmission: "六速手動",
    color: "紅色",
    seats: 2,
    displacement: "471cc",
    highlights: ["街車示範", "日常通勤", "實車為準"],
    description:
      "二手街車示範資料。正式上架時請替換為貴店真實庫存。",
    image:
      "https://images.unsplash.com/photo-1591637333184-19aa84b3e01f?auto=format&fit=crop&w=1600&q=80",
    imageAlt: "紅色街車電單車",
  },
  {
    id: "ux-kawasaki-z400-2019",
    condition: "used",
    brand: "Kawasaki",
    model: "Z400",
    year: 2019,
    price: 0,
    mileage: 24000,
    fuel: "汽油",
    transmission: "六速手動",
    color: "綠色",
    seats: 2,
    displacement: "399cc",
    highlights: ["Naked 示範", "動力均衡", "歡迎賞車"],
    description:
      "二手示範車款。詳細車況與售價請聯絡 D'S MOTO。",
    image:
      "https://images.unsplash.com/photo-1615172282427-9a57ef2d142e?auto=format&fit=crop&w=1600&q=80",
    imageAlt: "綠色電單車前視",
  },
];

export function formatPrice(price: number): string {
  if (price <= 0) return "價格請查詢";
  return new Intl.NumberFormat("zh-HK", {
    style: "currency",
    currency: "HKD",
    maximumFractionDigits: 0,
  }).format(price);
}

export function formatMileage(mileage: number): string {
  if (mileage === 0) return "全新／未掛牌";
  return `${mileage.toLocaleString("zh-HK")} 公里`;
}

export function getCarById(id: string): Car | undefined {
  return cars.find((car) => car.id === id);
}

export function getCarsByCondition(condition?: CarCondition): Car[] {
  if (!condition) return cars;
  return cars.filter((car) => car.condition === condition);
}

export function getBrands(condition?: CarCondition): string[] {
  const list = getCarsByCondition(condition);
  return [...new Set(list.map((car) => car.brand))].sort();
}
