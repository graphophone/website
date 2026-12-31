import { MOBILE_BREAKPOINT } from "@/constants/layout";
import { isRequestError } from "./error";

const mobilePageSize = 15;
const desktopPageSize = 25;

interface PageQuery {
  limit: number;
  [param: string]: string | number | null | undefined;
}

type PageRequest = (input: string, init?: RequestInit) => Promise<Response>;

export function getPageSize() {
  const isMobile = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`).matches;
  return isMobile ? mobilePageSize : desktopPageSize;
}

export async function fetchPage<P>(
  endpoint: string,
  query: PageQuery,
  request: PageRequest = fetch,
): Promise<P | null> {
  const params = new URLSearchParams();
  for (const [param, value] of Object.entries(query)) {
    if (value !== null && value !== undefined) {
      params.set(param, String(value));
    }
  }

  const response = await request(
    `${endpoint}?${params}`,
    {
      method: "GET",
      credentials: "include",
    })
      .catch(() => null);
  if (response === null || isRequestError(response)) {
    return null;
  }
  return await response.json();
}

export function getPageNumbers(page: number, pagesCount: number) {
  return Array.from({ length: pagesCount }, (_, idx) => idx + 1)
    .filter(number => number === 1 || number === pagesCount || Math.abs(number - page) <= 1);
}
