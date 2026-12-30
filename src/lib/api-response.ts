import { NextResponse } from "next/server";

const NO_STORE_HEADERS = { "Cache-Control": "no-store" } as const;

export function jsonOk<T>(payload: T, status = 200) {
  return NextResponse.json(payload, {
    status,
    headers: NO_STORE_HEADERS,
  });
}

export function jsonError(
  error: string,
  status: number,
  extraHeaders?: Record<string, string>
) {
  return NextResponse.json(
    { error },
    {
      status,
      headers: {
        ...NO_STORE_HEADERS,
        ...extraHeaders,
      },
    }
  );
}

export function parsePagination(searchParams: URLSearchParams, defaultLimit = 30) {
  const rawLimit = Number(searchParams.get("limit"));
  const rawOffset = Number(searchParams.get("offset"));

  const limit =
    Number.isInteger(rawLimit) && rawLimit >= 1 && rawLimit <= 50
      ? rawLimit
      : defaultLimit;
  const offset =
    Number.isInteger(rawOffset) && rawOffset >= 0 ? rawOffset : 0;

  return { limit, offset };
}
