export const BASE_PATH =
  process.env.NEXT_PUBLIC_BASE_PATH || "/seach-1-app";

export function withBasePath(path: string) {
  return `${BASE_PATH}/${path.replace(/^\/+/, "")}`;
}
