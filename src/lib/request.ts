export async function request<T>(
  url: string,
  method = "GET",
  body?: unknown,
): Promise<T> {
  const response = await fetch(url, {
    method,
    body: JSON.stringify(body),
    headers: { "Content-Type": "application/json" },
    cache: "no-store",
    signal: AbortSignal.timeout(20000),
  });
  const data = await response.json();
  if (!response.ok)
    throw new Error(data.error?.message || "Request failed. Please retry.");
  return data;
}
export function message(error: unknown) {
  return error instanceof Error
    ? error.message
    : "Connection failed. Please retry.";
}
