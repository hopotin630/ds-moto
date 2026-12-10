import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  buildCarWhatsAppHref,
  formatDisplacement,
  formatMileage,
  formatPrice,
  formatYear,
} from "@/lib/format";
import { shouldUnoptimizeImage } from "@/lib/image";
import type { Car } from "@/lib/types";
import { cn } from "@/lib/utils";

type CarCardProps = {
  car: Car;
  /** Base wa.me link; when set, card shows a car-named WhatsApp enquiry CTA. */
  whatsappHref?: string;
};

export function CarCard({ car, whatsappHref }: CarCardProps) {
  const enquiryHref = whatsappHref
    ? buildCarWhatsAppHref(whatsappHref, car)
    : "";
  const hasImage = Boolean(car.image?.trim());

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-md border border-border/80 bg-card/80 shadow-[0_1px_0_rgba(20,32,43,0.04)] transition duration-300 hover:-translate-y-0.5 hover:border-signal/40 hover:shadow-[0_12px_28px_rgba(16,24,32,0.12)]">
      <Link href={`/cars/${car.id}`} className="block min-w-0 flex-1">
        <div className="relative aspect-[16/10] overflow-hidden bg-mist">
          {hasImage ? (
            <Image
              src={car.image}
              alt={car.imageAlt || `${car.brand} ${car.model}`}
              fill
              sizes="(max-width: 768px) 100vw, 33vw"
              className="object-cover transition duration-700 group-hover:scale-105"
              unoptimized={shouldUnoptimizeImage(car.image)}
            />
          ) : (
            <div
              className="absolute inset-0 bg-[linear-gradient(145deg,#d8d0d2_0%,#c4bbbc_45%,#b0a6a8_100%)]"
              aria-hidden
            />
          )}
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
              <dt className="sr-only">排氣量</dt>
              <dd>{formatDisplacement(car.displacement)}</dd>
            </div>
            <div>
              <dt className="sr-only">里程</dt>
              <dd>{formatMileage(car.mileage)}</dd>
            </div>
          </dl>
        </div>
      </Link>

      {enquiryHref ? (
        <div className="border-t border-border/60 px-4 pb-4 sm:px-5 sm:pb-5">
          <a
            href={enquiryHref}
            target="_blank"
            rel="noreferrer"
            className={cn(
              buttonVariants({ size: "sm" }),
              "mt-3 w-full bg-[#25D366] text-white hover:bg-[#1ebe57]",
            )}
          >
            WhatsApp 查詢此車
          </a>
        </div>
      ) : null}
    </article>
  );
}
