import { act, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useAsync } from "@ui";

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

function Probe({ id, load }: { id: string; load: (id: string) => Promise<string> }) {
  const result = useAsync(() => load(id), [id]);
  return (
    <div>
      <span data-testid="state">{result.state}</span>
      <span data-testid="data">{result.data ?? ""}</span>
      <span data-testid="error">{result.error instanceof Error ? result.error.message : ""}</span>
      <button type="button" onClick={result.retry}>
        Retry
      </button>
    </div>
  );
}

describe("useAsync", () => {
  it("transitions from loading to done and supports retry after failure", async () => {
    let fail = true;
    const load = vi.fn(async (id: string) => {
      if (fail) throw new Error(`boom-${id}`);
      return `ok-${id}`;
    });

    render(<Probe id="a" load={load} />);
    await act(async () => {
      await Promise.resolve();
    });

    expect(screen.getByTestId("state")).toHaveTextContent("failed");
    expect(screen.getByTestId("error")).toHaveTextContent("boom-a");

    fail = false;
    act(() => {
      screen.getByRole("button", { name: "Retry" }).click();
    });
    expect(screen.getByTestId("state")).toHaveTextContent("loading");

    await act(async () => {
      await Promise.resolve();
    });
    expect(screen.getByTestId("state")).toHaveTextContent("done");
    expect(screen.getByTestId("data")).toHaveTextContent("ok-a");
    expect(load).toHaveBeenCalledTimes(2);
  });

  it("resets immediately to loading when deps change and ignores stale responses", async () => {
    const first = deferred<string>();
    const second = deferred<string>();
    const load = vi.fn((id: string) => (id === "1" ? first.promise : second.promise));

    const { rerender } = render(<Probe id="1" load={load} />);
    expect(screen.getByTestId("state")).toHaveTextContent("loading");

    rerender(<Probe id="2" load={load} />);
    expect(screen.getByTestId("state")).toHaveTextContent("loading");

    await act(async () => {
      second.resolve("fresh-2");
      await second.promise;
    });
    expect(screen.getByTestId("state")).toHaveTextContent("done");
    expect(screen.getByTestId("data")).toHaveTextContent("fresh-2");

    await act(async () => {
      first.resolve("stale-1");
      await first.promise;
    });
    expect(screen.getByTestId("state")).toHaveTextContent("done");
    expect(screen.getByTestId("data")).toHaveTextContent("fresh-2");
  });
});
