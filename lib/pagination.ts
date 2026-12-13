export const PAGE_SIZE = 40;

export function getPageNumber(value: string | string[] | undefined): number {
  const rawPage = Array.isArray(value) ? value[0] : value;
  const page = Number(rawPage);

  return Number.isSafeInteger(page) && page > 0 ? page : 1;
}

export function getPageCount(totalItems: number): number {
  return Math.ceil(totalItems / PAGE_SIZE);
}

export function getPageHref(basePath: string, page: number): string {
  return page === 1 ? basePath : `${basePath}?page=${page}`;
}
