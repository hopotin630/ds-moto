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

export const cars: Car[] = [
  {
    id: "nx-rav4-hybrid-2025",
    condition: "new",
    brand: "Toyota",
    model: "RAV4 Hybrid",
    year: 2025,
    price: 1188000,
    mileage: 0,
    fuel: "油電混合",
    transmission: "E-CVT",
    color: "珍珠白",
    seats: 5,
    displacement: "2.5L",
    highlights: ["全速域 ACC", "全景天窗", "無線充電"],
    description:
      "全新未領牌 RAV4 Hybrid，適合家庭與都會通勤。油電系統省油、空間充裕，配備完整主動安全。歡迎預約賞車與試乘。",
    image:
      "https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?auto=format&fit=crop&w=1600&q=80",
    imageAlt: "白色 Toyota SUV 停在戶外",
  },
  {
    id: "nx-mazda3-hatch-2025",
    condition: "new",
    brand: "Mazda",
    model: "Mazda3 五門",
    year: 2025,
    price: 899000,
    mileage: 0,
    fuel: "汽油",
    transmission: "六速手自排",
    color: "魂動紅",
    seats: 5,
    displacement: "2.0L",
    highlights: ["BOSE 音響", "頭燈轉向輔助", "精品內裝"],
    description:
      "全新 Mazda3 五門，駕馭感與質感兼具。適合喜歡操駕樂趣的都會買家，現車可預約賞車。",
    image:
      "https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=1600&q=80",
    imageAlt: "紅色 Mazda 掀背車側面",
  },
  {
    id: "nx-honda-crv-2025",
    condition: "new",
    brand: "Honda",
    model: "CR-V",
    year: 2025,
    price: 1129000,
    mileage: 0,
    fuel: "汽油",
    transmission: "CVT",
    color: "隕石藍",
    seats: 5,
    displacement: "1.5L 渦輪",
    highlights: ["Honda SENSING", "電動尾門", "七人座可選"],
    description:
      "全新 CR-V，空間寬敞、安全配備齊全，是家庭用車熱門選擇。可依需求協助確認配備與交車時程。",
    image:
      "https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?auto=format&fit=crop&w=1600&q=80",
    imageAlt: "藍色 Honda SUV 於道路上",
  },
  {
    id: "nx-tesla-model3-2025",
    condition: "new",
    brand: "Tesla",
    model: "Model 3",
    year: 2025,
    price: 1499000,
    mileage: 0,
    fuel: "純電",
    transmission: "單速自動",
    color: "珍珠白",
    seats: 5,
    displacement: "雙馬達",
    highlights: ["Autopilot", "超充電網", "低重心操駕"],
    description:
      "全新 Model 3，靜肅、加速與科技介面表現出色。適合想轉換電車生活的客戶，歡迎來店了解充電與保養注意事項。",
    image:
      "https://images.unsplash.com/photo-1560958089-b8a1929cea89?auto=format&fit=crop&w=1600&q=80",
    imageAlt: "白色 Tesla Model 3",
  },
  {
    id: "ux-camry-2021",
    condition: "used",
    brand: "Toyota",
    model: "Camry",
    year: 2021,
    price: 698000,
    mileage: 46200,
    fuel: "油電混合",
    transmission: "E-CVT",
    color: "銀金屬",
    seats: 5,
    displacement: "2.5L",
    highlights: ["原廠保養紀錄", "無重大事故", "數位儀表"],
    description:
      "2021 年 Camry Hybrid，里程清楚、定期回廠保養。車況穩定、油耗表現佳，適合長途通勤買家。",
    image:
      "https://images.unsplash.com/photo-1623869675781-80aa31012a5a?auto=format&fit=crop&w=1600&q=80",
    imageAlt: "銀色 Toyota 房車",
  },
  {
    id: "ux-civic-2020",
    condition: "used",
    brand: "Honda",
    model: "Civic",
    year: 2020,
    price: 528000,
    mileage: 58300,
    fuel: "汽油",
    transmission: "CVT",
    color: "曜石黑",
    seats: 5,
    displacement: "1.5L 渦輪",
    highlights: ["渦輪動力", "倒車顯影", "單車主"],
    description:
      "Civic 渦輪版本，動力與操控平衡良好。內裝乾淨、配備實用，適合年輕族群與首購族。",
    image:
      "https://images.unsplash.com/photo-1607853557754-4a6b19458f4c?auto=format&fit=crop&w=1600&q=80",
    imageAlt: "黑色 Honda Civic",
  },
  {
    id: "ux-outlander-2019",
    condition: "used",
    brand: "Mitsubishi",
    model: "Outlander PHEV",
    year: 2019,
    price: 568000,
    mileage: 71200,
    fuel: "插電油電",
    transmission: "自動",
    color: "珍珠白",
    seats: 5,
    displacement: "2.4L PHEV",
    highlights: ["可家充", "四驅系統", "七人座空間"],
    description:
      "Outlander PHEV，兼具短途純電與長途油電彈性。空間實用，適合有固定充電條件的家庭。",
    image:
      "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=1600&q=80",
    imageAlt: "白色休旅車側面",
  },
  {
    id: "ux-golf-2018",
    condition: "used",
    brand: "Volkswagen",
    model: "Golf",
    year: 2018,
    price: 458000,
    mileage: 84500,
    fuel: "汽油",
    transmission: "七速 DSG",
    color: "天空藍",
    seats: 5,
    displacement: "1.4 TSI",
    highlights: ["DSG 變速箱", "數位儀表可選配紀錄", "歐洲駕感"],
    description:
      "Golf 1.4 TSI，歐洲掀背經典選擇。車身靈活、好停車，適合都會日常與週末出遊。",
    image:
      "https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&w=1600&q=80",
    imageAlt: "藍色 Volkswagen Golf",
  },
  {
    id: "ux-cx5-2022",
    condition: "used",
    brand: "Mazda",
    model: "CX-5",
    year: 2022,
    price: 798000,
    mileage: 31800,
    fuel: "汽油",
    transmission: "六速手自排",
    color: "靈魂紅",
    seats: 5,
    displacement: "2.0L",
    highlights: ["低里程", "BOSE 音響", "原廠認證保養"],
    description:
      "2022 CX-5，里程低、外觀內裝保養良好。質感與駕馭感出色，歡迎預約現場看車。",
    image:
      "https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?auto=format&fit=crop&w=1600&q=80",
    imageAlt: "紅色 Mazda SUV",
  },
  {
    id: "nx-kia-carnival-2025",
    condition: "new",
    brand: "Kia",
    model: "Carnival",
    year: 2025,
    price: 1588000,
    mileage: 0,
    fuel: "汽油",
    transmission: "八速自動",
    color: "深夜藍",
    seats: 8,
    displacement: "3.5L V6",
    highlights: ["八人座", "雙天窗", "商務／家庭兩用"],
    description:
      "全新 Carnival，大空間與舒適配備俱全，適合多成員家庭或商務接送需求。可預約專人解說配置。",
    image:
      "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=1600&q=80",
    imageAlt: "深色大型休旅車",
  },
];

export function formatPrice(price: number): string {
  return new Intl.NumberFormat("zh-TW", {
    style: "currency",
    currency: "TWD",
    maximumFractionDigits: 0,
  }).format(price);
}

export function formatMileage(mileage: number): string {
  if (mileage === 0) return "全新未領牌";
  return `${mileage.toLocaleString("zh-TW")} 公里`;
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
