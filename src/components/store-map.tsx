import { cn } from "@/lib/utils";

type StoreMapProps = {
  lat: number;
  lng: number;
  title: string;
  mapUrl: string;
  className?: string;
  /** Tailwind height class, e.g. h-48 */
  heightClassName?: string;
};

export function StoreMap({
  lat,
  lng,
  title,
  mapUrl,
  className,
  heightClassName = "h-48",
}: StoreMapProps) {
  const src = `https://www.google.com/maps?q=${lat},${lng}&hl=zh-HK&z=16&output=embed`;

  return (
    <div
      className={cn(
        "overflow-hidden rounded-md border border-white/10 bg-black/30",
        className,
      )}
    >
      <iframe
        title={`${title} 地圖位置`}
        src={src}
        className={cn("w-full border-0", heightClassName)}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
      />
      <a
        href={mapUrl}
        target="_blank"
        rel="noreferrer"
        className="block bg-black/40 px-3 py-2 text-center text-xs text-white/70 transition hover:bg-black/55 hover:text-white"
      >
        在 Google 地圖開啟導航
      </a>
    </div>
  );
}
