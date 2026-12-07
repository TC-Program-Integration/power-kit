import { act, render, renderHook, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Button, SaveBar, type SaveResult, useSaveBar } from "@ui";

/** A save bar on a handler the test controls. */
function Harness({ onSave }: { onSave: () => Promise<SaveResult | false | undefined> }) {
  const bar = useSaveBar(onSave);
  return (
    <>
      <button type="button" onClick={bar.ready}>
        load
      </button>
      <button
        type="button"
        onClick={() => {
          bar.loadFailed(new Error("No record."));
        }}
      >
        fail
      </button>
      <SaveBar bar={bar} saveLabel="Submit" openLabel="Open it" />
    </>
  );
}

const save = () => screen.getByRole("button", { name: "Submit" });
const status = () => screen.getByRole("status");

describe("save bar", () => {
  it("starts with Save disabled and enables it when the page is ready", async () => {
    render(<Harness onSave={() => Promise.resolve(undefined)} />);
    expect(save()).toBeDisabled();
    await userEvent.click(screen.getByText("load"));
    expect(save()).toBeEnabled();
  });

  it("says why the page could not load and keeps Save disabled", async () => {
    render(<Harness onSave={() => Promise.resolve(undefined)} />);
    vi.spyOn(console, "error").mockImplementation(() => {});
    await userEvent.click(screen.getByText("fail"));
    expect(status()).toHaveTextContent("The page could not load: No record.");
    expect(status()).toHaveAttribute("data-kind", "error");
    expect(save()).toBeDisabled();
  });

  it("is busy while saving, then shows the message and the open button", async () => {
    let finish: (result: SaveResult) => void = () => {};
    const open = vi.fn();
    render(
      <Harness
        onSave={() =>
          new Promise<SaveResult>((resolve) => {
            finish = resolve;
          })
        }
      />,
    );
    await userEvent.click(screen.getByText("load"));
    await userEvent.click(save());
    expect(status()).toHaveTextContent("Saving...");
    expect(save()).toBeDisabled();
    await act(async () => {
      finish({ message: "Done.", open });
    });
    expect(status()).toHaveTextContent("Done.");
    expect(save()).toBeDisabled();
    await userEvent.click(screen.getByRole("button", { name: "Open it" }));
    expect(open).toHaveBeenCalledOnce();
  });

  it("says 'Saved.' by default", async () => {
    render(<Harness onSave={() => Promise.resolve(undefined)} />);
    await userEvent.click(screen.getByText("load"));
    await userEvent.click(save());
    await waitFor(() => expect(status()).toHaveTextContent("Saved."));
    expect(screen.queryByRole("button", { name: "Open it" })).toBeNull();
  });

  it("stops quietly when validation says no", async () => {
    render(<Harness onSave={() => Promise.resolve(false)} />);
    await userEvent.click(screen.getByText("load"));
    await userEvent.click(save());
    await waitFor(() => expect(status()).toBeEmptyDOMElement());
    expect(save()).toBeEnabled();
  });

  it("shows a failure and lets the user retry", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    render(<Harness onSave={() => Promise.reject(new Error("Network error"))} />);
    await userEvent.click(screen.getByText("load"));
    await userEvent.click(save());
    await waitFor(() => expect(status()).toHaveTextContent("Saving failed: Network error"));
    expect(save()).toBeEnabled();
  });

  it("ignores a second click while saving", async () => {
    let calls = 0;
    const { result } = renderHook(() =>
      useSaveBar(() => {
        calls++;
        return new Promise<undefined>(() => {});
      }),
    );
    act(() => {
      result.current.ready();
    });
    act(() => {
      void result.current.save();
      void result.current.save();
    });
    expect(calls).toBe(1);
  });

  it("lets a page set the status", () => {
    const { result } = renderHook(() => useSaveBar(() => Promise.resolve(undefined)));
    act(() => {
      result.current.info("Loading...");
    });
    expect(result.current.status).toEqual({ text: "Loading...", kind: "info" });
    act(() => {
      result.current.error("Oops");
    });
    expect(result.current.status).toEqual({ text: "Oops", kind: "error" });
  });
});

describe("Button", () => {
  it("has an id and the outlined look when secondary", async () => {
    const onClick = vi.fn();
    render(
      <Button id="go" secondary onClick={onClick}>
        Go
      </Button>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Go" }));
    expect(onClick).toHaveBeenCalled();
    expect(document.getElementById("go")).toHaveClass("pp-secondary");
  });
});
