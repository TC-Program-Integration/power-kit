import { screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { mountPage } from "@ui";

describe("mountPage", () => {
  afterEach(() => {
    document.body.innerHTML = "";
  });

  it("draws the page into #root when the document is ready", async () => {
    document.body.innerHTML = '<div id="root"></div>';
    mountPage(<p>Hello page</p>);
    document.dispatchEvent(new Event("DOMContentLoaded"));
    await waitFor(() => expect(screen.getByText("Hello page")).toBeVisible());
  });

  it("fails clearly when page.html has no #root", () => {
    const errors: string[] = [];
    const onError = (event: ErrorEvent) => {
      event.preventDefault();
      errors.push(event.message);
    };
    window.addEventListener("error", onError);
    mountPage(<p>Never drawn</p>);
    document.dispatchEvent(new Event("DOMContentLoaded"));
    window.removeEventListener("error", onError);
    expect(errors.some((message) => message.includes("no #root element"))).toBe(true);
  });
});
