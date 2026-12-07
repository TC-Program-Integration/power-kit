/**
 * @file paginate.ts
 * @description The arithmetic of paging through a list.
 */

/** Where a page sits in the list. */
export interface PageWindow {
  /** The page, starting at 1, kept within 1..pageCount. */
  page: number;
  pageCount: number;
  /** Index of the first item on the page, and one past the last. */
  start: number;
  end: number;
}

/** The window for `page` of `total` items at `pageSize` per page; there is always at least one page. */
export function pageWindow(total: number, pageSize: number, page: number): PageWindow {
  const size = Math.max(1, Math.floor(pageSize));
  const pageCount = Math.max(1, Math.ceil(total / size));
  const current = Math.min(Math.max(1, Math.floor(page) || 1), pageCount);
  const start = (current - 1) * size;
  return { page: current, pageCount, start, end: Math.min(total, start + size) };
}

/** The items of one page. */
export function paginate<Item>(items: readonly Item[], pageSize: number, page: number): Item[] {
  const { start, end } = pageWindow(items.length, pageSize, page);
  return items.slice(start, end);
}
