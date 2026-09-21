/** Local uploads and arbitrary remote URLs skip the optimizer. */
export function shouldUnoptimizeImage(src: string): boolean {
  if (!src) return true;
  if (src.startsWith("/uploads/")) return true;
  if (src.startsWith("http://") || src.startsWith("https://")) return true;
  return false;
}
