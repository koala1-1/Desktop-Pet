export function resolveAssetPath(assetPath: string): string {
  const cleanPath = assetPath.replace(/^\/+/, "");
  return window.location.protocol.startsWith("http") ? `/${cleanPath}` : `./${cleanPath}`;
}
