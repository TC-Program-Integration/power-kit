import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useLeavingList } from "@ui";

/** A list drawn from `items`, each marked when it is leaving. */
function List({ items }: { items: string[] }) {
  const rows = useLeavingList(items, (item) => item);
  return (
    <ul>
      {rows.map(({ item, leaving }) => (
        <li key={item} className={leaving ? "is-leaving" : ""}>
          {item}
        </li>
      ))}
    </ul>
  );
}

const names = () =>
  screen.getAllByRole("listitem", { hidden: true }).map((li) => `${li.textContent}${li.className ? "*" : ""}`);

describe("useLeavingList", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    window.matchMedia = ((query: string) => ({ matches: false, media: query })) as typeof window.matchMedia;
  });
  afterEach(() => {
    vi.useRealTimers();
    Reflect.deleteProperty(window, "matchMedia");
  });

  it("keeps a removed item in its place, marked as leaving, until the exit is over", () => {
    const { rerender } = render(<List items={["a", "b", "c"]} />);
    rerender(<List items={["a", "c"]} />);
    expect(names()).toEqual(["a", "b*", "c"]);
    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(names()).toEqual(["a", "c"]);
  });

  it("keeps an item that comes back before its exit is over", () => {
    const { rerender } = render(<List items={["a", "b"]} />);
    rerender(<List items={["a"]} />);
    rerender(<List items={["a", "b"]} />);
    expect(names()).toEqual(["a", "b"]);
  });

  it("keeps nothing when the browser cannot say (or reduced motion is on)", () => {
    window.matchMedia = ((query: string) => ({ matches: true, media: query })) as typeof window.matchMedia;
    const { rerender } = render(<List items={["a", "b"]} />);
    rerender(<List items={["a"]} />);
    expect(names()).toEqual(["a"]);
  });
});
