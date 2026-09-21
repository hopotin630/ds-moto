import Image from "next/image";
import { company } from "@/data/company";
import { cn } from "@/lib/utils";

/** Intrinsic logo pixel size — keep display locked to this ratio. */
export const LOGO_WIDTH = 1390;
export const LOGO_HEIGHT = 749;
export const LOGO_ASPECT = LOGO_WIDTH / LOGO_HEIGHT;

type BrandLogoProps = {
  /** Display height in pixels */
  height?: number;
  className?: string;
  priority?: boolean;
};

export function BrandLogo({
  height = 40,
  className,
  priority = false,
}: BrandLogoProps) {
  const width = Math.round(height * LOGO_ASPECT);

  return (
    <span
      className={cn("relative inline-block shrink-0 overflow-hidden", className)}
      style={{ width, height }}
    >
      <Image
        src="/brand/ds-moto-logo.png"
        alt={`${company.name} logo`}
        fill
        priority={priority}
        sizes={`${width}px`}
        className="object-contain object-left"
      />
    </span>
  );
}
