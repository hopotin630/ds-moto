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

export type CompanyHour = {
  days: string;
  time: string;
};

export type Company = {
  name: string;
  englishName: string;
  tagline: string;
  phone: string;
  phoneHref: string;
  whatsapp: string;
  whatsappHref: string;
  email: string;
  emailHref: string;
  address: string;
  mapUrl: string;
  mapLat: number;
  mapLng: number;
  hours: CompanyHour[];
  about: string;
  notes: string[];
};
