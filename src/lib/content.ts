import { promises as fs } from "fs";
import path from "path";
import type { Car, CarCondition, Company } from "@/lib/types";

const root = process.cwd();
const companyPath = path.join(root, "content", "company.json");
const carsPath = path.join(root, "content", "cars.json");

async function readJson<T>(filePath: string): Promise<T> {
  const raw = await fs.readFile(filePath, "utf8");
  return JSON.parse(raw) as T;
}

async function writeJson(filePath: string, data: unknown): Promise<void> {
  await fs.writeFile(filePath, `${JSON.stringify(data, null, 2)}\n`, "utf8");
}

export async function getCompany(): Promise<Company> {
  return readJson<Company>(companyPath);
}

export async function saveCompany(company: Company): Promise<void> {
  await writeJson(companyPath, company);
}

export async function getCars(): Promise<Car[]> {
  return readJson<Car[]>(carsPath);
}

export async function saveCars(cars: Car[]): Promise<void> {
  await writeJson(carsPath, cars);
}

export async function getCarById(id: string): Promise<Car | undefined> {
  const cars = await getCars();
  return cars.find((car) => car.id === id);
}

export async function upsertCar(car: Car): Promise<Car> {
  const cars = await getCars();
  const index = cars.findIndex((item) => item.id === car.id);
  if (index >= 0) cars[index] = car;
  else cars.unshift(car);
  await saveCars(cars);
  return car;
}

export async function deleteCar(id: string): Promise<boolean> {
  const cars = await getCars();
  const next = cars.filter((car) => car.id !== id);
  if (next.length === cars.length) return false;
  await saveCars(next);
  return true;
}

export async function getCarsByCondition(
  condition?: CarCondition,
): Promise<Car[]> {
  const cars = await getCars();
  if (!condition) return cars;
  return cars.filter((car) => car.condition === condition);
}

export async function getBrands(condition?: CarCondition): Promise<string[]> {
  const list = await getCarsByCondition(condition);
  return [...new Set(list.map((car) => car.brand))].sort();
}
