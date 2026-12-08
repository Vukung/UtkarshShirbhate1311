
// Empty for root deployments (Vercel, local dev); "/UtkarshShirbhate1311" for
// the GitHub Pages build. Must match basePath in next.config.ts.
const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export function assetPath(path: string): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;

  return `${BASE_PATH}${normalizedPath}`;
}
