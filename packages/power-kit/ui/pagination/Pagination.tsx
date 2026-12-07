/**
 * @file Pagination.tsx
 * @description Previous / Next controls with "11-20 of 25" for a list shown a page at a time.
 */

import { useUiStrings } from "../i18n/language";
import { Button } from "../save-bar/Button";
import "../tokens.css";
import "./pagination.css";
import { pageWindow } from "./paginate";

/** The props of the pagination bar. */
export interface PaginationProps {
  /** Prefix of the button ids (`<id>-prev`, `<id>-next`); the default is "pager". */
  id?: string;
  total: number;
  pageSize: number;
  /** The current page, starting at 1. */
  page: number;
  onPage: (page: number) => void;
}

/** The pager. Slice the list yourself with `paginate(items, pageSize, page)`. */
export function Pagination({ id = "pager", total, pageSize, page, onPage }: PaginationProps) {
  const strings = useUiStrings();
  const win = pageWindow(total, pageSize, page);
  return (
    <nav className="pp-pagination" aria-label={strings.pagination}>
      <Button
        id={`${id}-prev`}
        secondary
        disabled={win.page <= 1}
        onClick={() => {
          onPage(win.page - 1);
        }}
      >
        {strings.previous}
      </Button>
      <span aria-live="polite">
        {strings.range(win.start + 1, win.end, total)} ({strings.pageOf(win.page, win.pageCount)})
      </span>
      <Button
        id={`${id}-next`}
        secondary
        disabled={win.page >= win.pageCount}
        onClick={() => {
          onPage(win.page + 1);
        }}
      >
        {strings.next}
      </Button>
    </nav>
  );
}
