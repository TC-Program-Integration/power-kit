import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Alert, type AlertKind, Page, Spinner } from "@ui";

describe("Page chrome and footer", () => {
  it("keeps the heading for screen readers only in dialog chrome, and marks the page", () => {
    const { container } = render(
      <Page title="Check form" chrome="dialog" background="app">
        <p>Body</p>
      </Page>,
    );
    expect(screen.getByRole("heading", { name: "Check form" })).toHaveClass("pp-sr-only");
    expect(container.querySelector("main.pp-page.pp-page-dialog.pp-page-bg")).not.toBeNull();
  });

  it("shows the heading and no dialog class in the default page chrome", () => {
    const { container } = render(
      <Page title="My work">
        <p>Body</p>
      </Page>,
    );
    expect(screen.getByRole("heading", { name: "My work" })).not.toHaveClass("pp-sr-only");
    expect(container.querySelector(".pp-page-dialog")).toBeNull();
    expect(container.querySelector("footer")).toBeNull();
  });

  it("moves titleActions into the footer's start in dialog chrome and renders the footer last", () => {
    const { container } = render(
      <Page
        title="Reorder pages"
        chrome="dialog"
        titleActions={<button type="button">Language</button>}
        footer={<button type="button">Close</button>}
      >
        <p>Body</p>
      </Page>,
    );
    const main = container.querySelector("main");
    expect(main?.lastElementChild?.tagName).toBe("FOOTER");
    expect(container.querySelector(".pp-page-footer")).toHaveClass("pp-page-footer");
    expect(container.querySelector(".pp-page-footer-start")).toContainElement(
      screen.getByRole("button", { name: "Language" }),
    );
    expect(container.querySelector(".pp-page-footer-end")).toContainElement(
      screen.getByRole("button", { name: "Close" }),
    );
    expect(container.querySelector(".pp-page-actions")).toBeNull();
  });

  it("renders the footer as a plain block after the content in page chrome, with titleActions in the title row", () => {
    const { container } = render(
      <Page
        title="Forms"
        titleActions={<button type="button">Refresh</button>}
        footer={<button type="button">Save</button>}
      >
        <p>Body</p>
      </Page>,
    );
    expect(container.querySelector(".pp-page-actions")).toContainElement(
      screen.getByRole("button", { name: "Refresh" }),
    );
    expect(container.querySelector(".pp-page-footer-start")).toBeNull();
    expect(container.querySelector("main")?.lastElementChild?.tagName).toBe("FOOTER");
    expect(container.querySelector(".pp-page-footer-end")).toContainElement(
      screen.getByRole("button", { name: "Save" }),
    );
  });

  it("renders a footer holding titleActions alone in dialog chrome when no footer is given", () => {
    const { container } = render(
      <Page title="Designer" chrome="dialog" titleActions={<button type="button">Language</button>}>
        <p>Body</p>
      </Page>,
    );
    expect(container.querySelector("main")?.lastElementChild?.tagName).toBe("FOOTER");
    expect(container.querySelector(".pp-page-footer-end")).toBeNull();
  });
});

describe("Alert icons", () => {
  it.each<AlertKind>(["info", "warning", "error", "success"])("renders a decorative icon for the %s kind", (kind) => {
    const { container } = render(<Alert kind={kind}>Message</Alert>);
    const icon = container.querySelector("svg.pp-alert-icon");
    expect(icon).not.toBeNull();
    expect(icon).toHaveAttribute("aria-hidden", "true");
    expect(icon?.querySelectorAll("circle, path, line, polyline").length).toBeGreaterThan(0);
  });
});

describe("Spinner block", () => {
  it("centres the ring and label in a block only when asked", () => {
    const { container, rerender } = render(<Spinner />);
    expect(container.querySelector(".pp-spinner-block")).toBeNull();
    rerender(<Spinner block label="Checking the form..." />);
    expect(container.querySelector(".pp-spinner.pp-spinner-block")).not.toBeNull();
    expect(screen.getByRole("status")).toHaveTextContent("Checking the form...");
  });
});
