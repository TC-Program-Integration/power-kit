/**
 * @file useSchedulerStrings.ts
 * @description The scheduler's text in the page's current language, and the locale for dates.
 */

import { useLanguage } from "../i18n/language";
import { type SchedulerStrings, schedulerStrings } from "./strings";

/** The scheduler's text for the current language, with the Intl locale to format dates in. */
export function useSchedulerStrings(): { text: SchedulerStrings; locale: string } {
  const { language } = useLanguage();
  return { text: schedulerStrings[language], locale: language === "fr" ? "fr-CA" : "en-CA" };
}
