import { act, fireEvent, render, screen } from "@testing-library/react";
import axe from "axe-core";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  AddIcon,
  Alert,
  Badge,
  Button,
  Card,
  EmptyState,
  LanguageProvider,
  LoadingState,
  Page,
  Spinner,
  VisuallyHidden,
} from "@ui";

afterEach(() => {
  vi.useRealTimers();
});

describe("Card, Page background, and VisuallyHidden", () => {
  it("renders Card as section/article/div with localized title and actions", () => {
    const { container, rerender } = render(
      <Card title={{ en: "My work", fr: "Mon travail" }} actions={<Button variant="link">See all</Button>}>
        <p>Body</p>
      </Card>,
    );
    expect(container.querySelector("section.pp-card")).not.toBeNull();
    expect(screen.getByRole("heading", { name: "My work" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "See all" })).toHaveClass("pp-button", "pp-link");

    rerender(
      <Card as="article">
        <p>Bare</p>
      </Card>,
    );
    expect(container.querySelector("article.pp-card")).not.toBeNull();
  });

  it("applies app background to Page and renders VisuallyHidden with .pp-sr-only", () => {
    const { container } = render(
      <Page title="Dashboard" background="app">
        <VisuallyHidden as="p">Hidden summary</VisuallyHidden>
      </Page>,
    );
    expect(container.querySelector("main.pp-page.pp-page-bg")).not.toBeNull();
    expect(screen.getByText("Hidden summary")).toHaveClass("pp-sr-only");
    expect(screen.getByText("Hidden summary").tagName).toBe("P");
  });
});

describe("Button variants, icon, iconOnly, and busy", () => {
  it("renders without id, maps aliases, and supports link/subtle/icon/iconOnly/busy", () => {
    const onClick = vi.fn();
    render(
      <Button variant="subtle" icon={<AddIcon />} iconOnly onClick={onClick}>
        Add item
      </Button>,
    );
    const btn = screen.getByRole("button", { name: "Add item" });
    expect(btn).toHaveClass("pp-button", "pp-subtle", "pp-icon-only");
    expect(btn).toHaveAttribute("title", "Add item");
    expect(btn.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    fireEvent.click(btn);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("shows spinner, sets aria-busy, and disables clicks while busy", () => {
    const onClick = vi.fn();
    render(
      <Button type="submit" secondary busy onClick={onClick}>
        Save
      </Button>,
    );
    const btn = screen.getByRole("button", { name: "Save" });
    expect(btn).toHaveClass("pp-button", "pp-secondary", "pp-busy");
    expect(btn).toHaveAttribute("type", "submit");
    expect(btn).toHaveAttribute("aria-busy", "true");
    expect(btn).toBeDisabled();
    expect(btn.querySelector(".pp-button-spinner")).not.toBeNull();
    fireEvent.click(btn);
    expect(onClick).not.toHaveBeenCalled();
  });
});

describe("Alert extras, Badge info, EmptyState, and LoadingState", () => {
  it("renders Alert action, dismiss button, and bilingual technical details", () => {
    const onRetry = vi.fn();
    const onDismiss = vi.fn();
    render(
      <LanguageProvider initial="fr">
        <Alert
          kind="error"
          title={{ en: "Failed", fr: "Échec" }}
          action={{ label: { en: "Try again", fr: "Réessayer" }, onClick: onRetry }}
          onDismiss={onDismiss}
          details="HTTP 503 Service Unavailable"
        >
          Le service est indisponible.
        </Alert>
      </LanguageProvider>,
    );
    expect(screen.getByRole("alert")).toHaveClass("pp-alert", "pp-error");
    fireEvent.click(screen.getByRole("button", { name: "Réessayer" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: "Fermer" }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
    expect(screen.getByText("Détails techniques").tagName).toBe("SUMMARY");
    expect(screen.getByText("HTTP 503 Service Unavailable")).toBeInTheDocument();
  });

  it("supports info Badge tone and EmptyState", () => {
    render(
      <div>
        <Badge tone="info">Syncing</Badge>
        <EmptyState
          icon={<AddIcon />}
          title="No tasks yet"
          text="Create your first task to start."
          action={{ label: "New task", onClick: () => undefined }}
        />
      </div>,
    );
    expect(screen.getByText("Syncing")).toHaveClass("pp-badge", "pp-info");
    expect(screen.getByRole("heading", { name: "No tasks yet" })).toBeInTheDocument();
    expect(screen.getByText("Create your first task to start.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "New task" })).toBeInTheDocument();
  });

  it("delays Spinner / LoadingState until timer elapses and keeps sr-only status label", () => {
    vi.useFakeTimers();
    render(<LoadingState label="Loading work items" />);
    expect(screen.queryByRole("status")).toBeNull();
    act(() => {
      vi.advanceTimersByTime(300);
    });
    const status = screen.getByRole("status");
    expect(status).toHaveTextContent("Loading work items");
    expect(screen.getByText("Loading work items")).toHaveClass("pp-sr-only");
    render(<Spinner size="lg" label="Small check" />);
    expect(document.querySelector(".pp-spinner-lg")).not.toBeNull();
  });

  it("passes axe-core accessibility checks", async () => {
    const { container } = render(
      <Page title="Overview" background="app">
        <Card title="Queue" actions={<Button variant="link">Refresh</Button>}>
          <Badge tone="info">Queued</Badge>
          <Alert kind="warning" action={{ label: "Retry", onClick: () => undefined }} details="Trace 123">
            Slow response
          </Alert>
          <EmptyState title="Empty" text="Nothing queued." />
        </Card>
      </Page>,
    );
    const results = await axe.run(container);
    expect(results.violations).toEqual([]);
  });
});
