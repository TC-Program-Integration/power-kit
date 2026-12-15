/**
 * Accessibility checks with axe-core (test/helpers/axe.ts) on DataTable, SaveBar and TextField, rendered in English
 * and in French. Each also checks that the page language was set, which screen readers use to pick a voice.
 */
import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { DataTable, LanguageProvider, SaveBar, TextField, text, useSaveBar, type Column } from "@ui";
import type { Language } from "@ui/i18n/strings";
import { expectNoA11yViolations } from "../../helpers/axe";

interface Row {
  id: string;
  name: string;
  city: string;
}
const rows: Row[] = [
  { id: "1", name: "Air Test", city: "Ottawa" },
  { id: "2", name: "Coastal", city: "Halifax" },
];
const words = {
  en: { caption: "Accounts", name: "Name", city: "City", subject: "Subject", hint: "Keep it short", lang: "en-CA" },
  fr: { caption: "Comptes", name: "Nom", city: "Ville", subject: "Sujet", hint: "Restez bref", lang: "fr-CA" },
};

/** A save bar on a controller that has loaded. */
function Bar() {
  const bar = useSaveBar(() => Promise.resolve(undefined));
  return <SaveBar bar={bar} />;
}

afterEach(() => {
  document.documentElement.lang = "";
});

it("the helper fails on a real violation (an image role without a name)", async () => {
  const { container } = render(<div role="img" />);
  await expect(expectNoA11yViolations(container)).rejects.toThrow(/role-img-alt/);
});

describe.each<Language>(["en", "fr"])("axe-core, %s", (language) => {
  const w = words[language];
  const columns: Column<Row>[] = [
    { key: "name", header: w.name, sortValue: (r) => r.name },
    { key: "city", header: w.city, sortValue: (r) => r.city },
  ];
  const inLanguage = (children: React.ReactNode) => <LanguageProvider initial={language}>{children}</LanguageProvider>;

  it("finds no violation in DataTable, sortable and selectable", async () => {
    const { container } = render(
      inLanguage(<DataTable caption={w.caption} columns={columns} rows={rows} rowKey={(r) => r.id} selectable />),
    );
    expect(screen.getByRole("table", { name: w.caption })).toBeInTheDocument();
    expect(document.documentElement.lang).toBe(w.lang);
    await expectNoA11yViolations(container);
  });

  it("finds no violation in an empty DataTable", async () => {
    const { container } = render(
      inLanguage(<DataTable caption={w.caption} columns={columns} rows={[]} rowKey={(r) => r.id} />),
    );
    await expectNoA11yViolations(container);
  });

  it("finds no violation in SaveBar", async () => {
    const { container } = render(inLanguage(<Bar />));
    expect(screen.getByRole("status")).toBeInTheDocument();
    expect(document.documentElement.lang).toBe(w.lang);
    await expectNoA11yViolations(container);
  });

  it("finds no violation in TextField, plain and in error", async () => {
    const spec = text({ id: "subject", label: w.subject, required: true, hint: w.hint, maxLength: 20 });
    const { container, rerender } = render(inLanguage(<TextField spec={spec} value="" onChange={() => {}} />));
    expect(document.documentElement.lang).toBe(w.lang);
    await expectNoA11yViolations(container);
    rerender(inLanguage(<TextField spec={spec} value="" error={`${w.subject}!`} onChange={() => {}} />));
    await expectNoA11yViolations(container);
  });
});
