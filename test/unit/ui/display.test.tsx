import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Alert, Badge, Spinner } from "@ui";

describe("Alert", () => {
  it("shows an optional title and the message, politely by default", () => {
    render(<Alert title="Heads up">Offices are closed on Monday.</Alert>);
    const alert = screen.getByRole("status");
    expect(alert).toHaveTextContent("Heads upOffices are closed on Monday.");
    expect(alert).toHaveClass("pp-info");
  });

  it("announces an error at once and colours each kind", () => {
    const { rerender } = render(<Alert kind="error">Nope</Alert>);
    expect(screen.getByRole("alert")).toHaveClass("pp-error");
    rerender(<Alert kind="success">Done</Alert>);
    expect(screen.getByRole("status")).toHaveClass("pp-success");
    expect(screen.getByRole("status").querySelector("strong")).toBeNull();
  });
});

describe("Spinner", () => {
  it("says what is loading, with a default text", () => {
    const { rerender } = render(<Spinner />);
    expect(screen.getByRole("status")).toHaveTextContent("Loading...");
    rerender(<Spinner label="Loading customers..." />);
    expect(screen.getByRole("status")).toHaveTextContent("Loading customers...");
  });
});

describe("Badge", () => {
  it("shows its text in the chosen tone", () => {
    const { rerender } = render(<Badge>Draft</Badge>);
    expect(screen.getByText("Draft")).toHaveClass("pp-neutral");
    rerender(<Badge tone="success">Approved</Badge>);
    expect(screen.getByText("Approved")).toHaveClass("pp-success");
  });
});
