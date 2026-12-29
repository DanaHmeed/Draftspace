export class RequestError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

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
  const data = await response.json().catch(() => null);
  if (!response.ok)
    throw new RequestError(
      response.status,
      data?.error?.message || "Request failed. Please retry.",
    );
  if (data === null) throw new Error("Unexpected response. Please retry.");
  return data;
}
export function message(error: unknown) {
  if (
    error instanceof TypeError ||
    (error instanceof Error && error.name === "TimeoutError")
  )
    return "Connection failed. Check your network and try again.";
  return error instanceof Error
    ? error.message
    : "Connection failed. Please retry.";
}
