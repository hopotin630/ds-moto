import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { formatMileage, formatPrice, formatYear } from "@/lib/format";
import { shouldUnoptimizeImage } from "@/lib/image";
import type { Car } from "@/lib/types";

type CarCardProps = {
  car: Car;
};

export function CarCard({ car }: CarCardProps) {
  return (
    <Link
      href={`/cars/${car.id}`}
      className="group block overflow-hidden rounded-md border border-border/80 bg-card/80 shadow-[0_1px_0_rgba(20,32,43,0.04)] transition duration-300 hover:-translate-y-0.5 hover:border-signal/40 hover:shadow-[0_12px_28px_rgba(16,24,32,0.12)]"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-mist">
        <Image
          src={car.image}
          alt={car.imageAlt}
          fill
          sizes="(max-width: 768px) 100vw, 33vw"
          className="object-cover transition duration-700 group-hover:scale-105"
          unoptimized={shouldUnoptimizeImage(car.image)}
        />
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-asphalt/55 to-transparent" />
        <Badge className="absolute top-3 left-3 border-0 bg-asphalt/85 text-white">
          {car.condition === "new" ? "新車" : "二手車"}
        </Badge>
      </div>

      <div className="space-y-3 p-4 sm:p-5">
        <div>
          <p className="text-xs tracking-[0.18em] text-muted-foreground uppercase">
            {car.brand} · {formatYear(car.year)}
          </p>
          <h3 className="mt-1 font-display text-xl text-foreground">
            {car.model}
          </h3>
        </div>

        <p className="font-medium text-signal">{formatPrice(car.price)}</p>

        <dl className="grid grid-cols-2 gap-x-3 gap-y-1 text-xs text-muted-foreground">
          <div>
            <dt className="sr-only">里程</dt>
            <dd>{formatMileage(car.mileage)}</dd>
          </div>
          <div>
            <dt className="sr-only">動力</dt>
            <dd>
              {car.fuel} · {car.transmission}
            </dd>
          </div>
        </dl>
      </div>
    </Link>
  );
}
