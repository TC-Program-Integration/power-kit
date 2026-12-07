import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { LanguageProvider } from "@ui/i18n/language";
import {
  applyPreferences,
  defaultPreferences,
  loadPreferences,
  resolvePreferences,
  resetPreferences,
  setPreferences,
  startPreferences,
} from "@ui/preferences/preferences";
import { exitMs, slideMs } from "@ui/motion/motion";
import { SettingsButton } from "@ui/preferences/SettingsButton";

const root = document.documentElement.dataset;

describe("display preferences", () => {
  beforeEach(() => {
    localStorage.clear();
    startPreferences();
  });
  afterEach(() => {
    localStorage.clear();
    for (const key of ["theme", "motion", "contrast", "focus"]) Reflect.deleteProperty(root, key);
  });

  it("follows the system for the theme and contrast, and moves quickly and once by default", () => {
    expect(loadPreferences()).toEqual(defaultPreferences);
    expect(defaultPreferences.motion).toBe("reduced");
    expect(resolvePreferences(defaultPreferences)).toEqual({
      theme: "light",
      motion: "reduced",
      contrast: "standard",
      focus: "standard",
    });
  });

  it("saves a change, applies it to the root element and survives a reload", () => {
    setPreferences({ theme: "dark", motion: "reduced", contrast: "high", strongFocus: true });
    expect([root.theme, root.motion, root.contrast, root.focus]).toEqual(["dark", "reduced", "high", "strong"]);
    expect(loadPreferences()).toEqual({ theme: "dark", motion: "reduced", contrast: "high", strongFocus: true });
    resetPreferences();
    expect([root.theme, root.contrast, root.focus]).toEqual(["light", "standard", "standard"]);
  });

  it("ignores a saved value it does not know", () => {
    localStorage.setItem("pp-preferences", JSON.stringify({ theme: "neon", motion: "off", strongFocus: "yes" }));
    expect(loadPreferences()).toEqual({ ...defaultPreferences, motion: "off" });
    localStorage.setItem("pp-preferences", "{not json");
    expect(loadPreferences()).toEqual(defaultPreferences);
  });

  it("gives the animation code the time that goes with the mode", () => {
    window.matchMedia = ((query: string) => ({ matches: false, media: query })) as typeof window.matchMedia;
    applyPreferences({ ...defaultPreferences, motion: "reduced" });
    expect([exitMs(), slideMs()]).toEqual([120, 150]);
    root.motion = "off";
    expect([exitMs(), slideMs()]).toEqual([0, 0]);
    root.motion = "full";
    expect([exitMs(), slideMs()]).toEqual([200, 300]);
    Reflect.deleteProperty(window, "matchMedia");
  });

  it("lets the system's request for less motion win over Reduced, as the stylesheets do", () => {
    window.matchMedia = ((query: string) => ({ matches: true, media: query })) as typeof window.matchMedia;
    root.motion = "reduced";
    expect([exitMs(), slideMs()]).toEqual([0, 0]);
    Reflect.deleteProperty(window, "matchMedia");
  });
});

describe("the settings dialog", () => {
  beforeEach(() => {
    localStorage.clear();
    startPreferences();
  });
  afterEach(() => {
    localStorage.clear();
    for (const key of ["theme", "motion", "contrast", "focus"]) Reflect.deleteProperty(root, key);
  });

  it("opens from the gear, applies a choice at once, and resets", async () => {
    const user = userEvent.setup();
    render(
      <LanguageProvider initial="en">
        <SettingsButton />
      </LanguageProvider>,
    );
    await user.click(screen.getByRole("button", { name: "Settings" }));
    const dialog = await screen.findByRole("dialog", { name: "Settings" });
    expect(dialog).toBeTruthy();
    await user.click(screen.getByRole("radio", { name: "Dark" }));
    expect(root.theme).toBe("dark");
    await user.click(screen.getByRole("radio", { name: "Off" }));
    expect(root.motion).toBe("off");
    await user.click(screen.getByRole("checkbox", { name: /Strong outline/ }));
    expect(root.focus).toBe("strong");
    await user.click(screen.getByRole("button", { name: "Reset to defaults" }));
    expect(root.theme).toBe("light");
    expect(root.focus).toBe("standard");
  });

  it("changes the language of the page and of the dialog", async () => {
    const user = userEvent.setup();
    render(
      <LanguageProvider initial="en">
        <SettingsButton />
      </LanguageProvider>,
    );
    await user.click(screen.getByRole("button", { name: "Settings" }));
    await user.click(await screen.findByRole("radio", { name: "Français" }));
    expect(await screen.findByRole("dialog", { name: "Paramètres" })).toBeTruthy();
    expect(document.documentElement.lang).toBe("fr-CA");
    localStorage.removeItem("pp-language");
  });
});
