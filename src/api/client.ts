/**
 * 前端调用 Route Handlers / 外部 API 的轻量封装。
 * 与 `src/app/api` 下的路由配合使用。
 */
const defaultBase =
  typeof window !== "undefined" ? "" : process.env.NEXT_PUBLIC_APP_URL ?? "";

export async function apiJson<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const url = `${defaultBase}${path}`;
  const res = await fetch(url, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
  });
  if (!res.ok) {
    throw new Error(`Request failed: ${res.status} ${res.statusText}`);
  }
  return res.json() as Promise<T>;
}
