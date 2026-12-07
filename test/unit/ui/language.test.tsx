import { useEffect } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  initialLanguage,
  LanguageProvider,
  LanguageSwitch,
  localize,
  Pagination,
  requiredError,
  requiredMessage,
  SaveBar,
  Spinner,
  text,
  uiStrings,
  useSaveBar,
} from "@ui";

/** A page with a save bar; it reports ready once it has loaded, as a real form does. */
function SaveForm() {
  const bar = useSaveBar(async () => undefined);
  const { ready } = bar;
  useEffect(() => {
    ready();
  }, [ready]);
  return (
    <>
      <LanguageSwitch />
      <SaveBar bar={bar} />
    </>
  );
}

describe("localize", () => {
  it("returns a plain string, a bilingual object in the active language, or calls a function", () => {
    expect(localize("x", "fr")).toBe("x");
    expect(localize({ en: "Save", fr: "Enregistrer" }, "fr")).toBe("Enregistrer");
    expect(localize({ en: "Save", fr: "Enregistrer" }, "en")).toBe("Save");
    expect(localize((language) => language, "fr")).toBe("fr");
  });
});

describe("the UI kit's strings", () => {
  it("are English and French", () => {
    expect(uiStrings.en.enter("Due date")).toBe("Enter due date.");
    expect(uiStrings.fr.enter("Date")).toBe("Veuillez remplir le champ « Date ».");
  });

  it("give a required field's message in the given language, including bilingual specs", () => {
    const spec = text({ id: "dueDate", label: { en: "Due date", fr: "Date d’échéance" }, required: true });
    expect(requiredMessage(spec, uiStrings.fr)).toBe("Veuillez remplir le champ « Date d’échéance ».");
    expect(requiredMessage(spec)).toBe("Enter due date.");
    const liveError = requiredError(spec);
    expect(localize(liveError, "en")).toBe("Enter due date.");
    expect(localize(liveError, "fr")).toBe("Veuillez remplir le champ « Date d’échéance ».");
    const custom = text({
      id: "code",
      label: "Code",
      required: true,
      requiredMessage: { en: "Need code.", fr: "Code requis." },
    });
    expect(localize(requiredError(custom), "fr")).toBe("Code requis.");
  });
});

describe("initialLanguage", () => {
  beforeEach(() => {
    // Without an Xrm on the window, getXrm() throws and the browser's language decides.
    Reflect.deleteProperty(window, "Xrm");
    Reflect.deleteProperty(window, "GetGlobalContext");
  });

  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it("uses the saved choice first", () => {
    localStorage.setItem("pp-language", "fr");
    expect(initialLanguage()).toBe("fr");
  });

  it("falls back to the browser's French", () => {
    vi.spyOn(navigator, "language", "get").mockReturnValue("fr-CA");
    expect(initialLanguage()).toBe("fr");
  });

  it("falls back to the browser's English", () => {
    vi.spyOn(navigator, "language", "get").mockReturnValue("en-US");
    expect(initialLanguage()).toBe("en");
  });
});

describe("LanguageProvider with LanguageSwitch", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
    document.documentElement.lang = "";
  });

  it("draws in the initial language and saves the choice only when the user switches", () => {
    render(
      <LanguageProvider initial="en">
        <LanguageSwitch />
        <Spinner />
      </LanguageProvider>,
    );
    expect(screen.getByText("Loading...")).toBeVisible();
    expect(document.documentElement.lang).toBe("en-CA");
    expect(localStorage.getItem("pp-language")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Français" }));

    expect(screen.getByText("Chargement…")).toBeVisible();
    expect(document.documentElement.lang).toBe("fr-CA");
    expect(localStorage.getItem("pp-language")).toBe("fr");
    expect(screen.getByRole("button", { name: "English" })).toBeVisible();
  });

  it("redraws the save bar's status and buttons in the new language", async () => {
    render(
      <LanguageProvider initial="en">
        <SaveForm />
      </LanguageProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(await screen.findByText("Saved.")).toBeVisible();

    fireEvent.click(screen.getByRole("button", { name: "Français" }));

    expect(await screen.findByText("Enregistré.")).toBeVisible();
    expect(screen.getByRole("button", { name: "Enregistrer" })).toBeVisible();
  });
});

describe("Pagination in French", () => {
  it("shows the row range, the page and the French buttons", () => {
    render(
      <LanguageProvider initial="fr">
        <Pagination total={25} pageSize={10} page={2} onPage={vi.fn()} />
      </LanguageProvider>,
    );
    expect(screen.getByText("11-20 sur 25 (page 2 sur 3)")).toBeVisible();
    expect(screen.getByRole("button", { name: "Précédent" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Suivant" })).toBeVisible();
  });
});
