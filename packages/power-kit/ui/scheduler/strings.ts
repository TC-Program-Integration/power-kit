/**
 * @file strings.ts
 * @description The scheduler's own text in English and French, in the same shape as the kit's
 * string table (src/ui/i18n/strings.ts). It can be merged into that table when the scheduler
 * leaves the spike.
 */

import type { Language } from "../i18n/strings";

/** Every piece of text the scheduler shows itself, in one language. */
export interface SchedulerStrings {
  /** Accessible name of the calendar region. */
  calendar: string;
  /** Accessible name of the toolbar. */
  toolbar: string;
  previous: string;
  next: string;
  today: string;
  /** Accessible name of the month/week/day switch. */
  views: string;
  month: string;
  week: string;
  day: string;
  /** The "+N more" link of a crowded day. */
  showMore: (count: number) => string;
  /** The visible text of the button of a crowded day ("+3"): opens a list of the `count` entries that do not fit. */
  details: (count: number) => string;
  /** Accessible name of the details button: how many entries it lists and for which day. */
  detailsLabel: (count: number, day: string) => string;
  /** Name of the list the details button opens, and its close button. */
  detailsList: (day: string) => string;
  close: string;
  /** Word shown before the title of an entry that is a draft. */
  pending: string;
  /** Word shown on a travel band. */
  travel: string;
  /** Prefix of the flag marker's text, e.g. "Flags: Overlap, Weekend". */
  flags: (labels: readonly string[]) => string;
  /** Tooltip and accessible name of an entry. */
  entryLabel: (title: string, kind: string, status: string, range: string) => string;
  /** Name of the legend. */
  legend: string;
  legendPending: string;
  legendTravel: string;
  legendFlag: string;
  /** Row label of the all-day strip. */
  allDay: string;
  /** Says what the shading of the hour grid means; `from` and `to` are the working hours ("7:00", "17:00"). */
  workHours: (from: string, to: string) => string;
  /** Short day count for a backlog item, e.g. "3 d" / "3 j". */
  dayShort: (days: number) => string;
  /** Tells a keyboard user what the arrow keys do on a bar. */
  keyHelp: string;
  /** The team grid: its name, its two special rows, and the choice of how many weeks to show. */
  team: {
    grid: string;
    unassigned: string;
    everyone: string;
    weeks: string;
    weekCount: (count: number) => string;
    /** How many of the working days shown a person has an entry on: "6 of 10 days booked". */
    booked: (days: number, of: number) => string;
  };
}

const en: SchedulerStrings = {
  calendar: "Calendar",
  toolbar: "Calendar navigation",
  previous: "Previous",
  next: "Next",
  today: "Today",
  views: "Calendar view",
  month: "Month",
  week: "Week",
  day: "Day",
  showMore: (count) => `+${count} more`,
  details: (count) => `+${count}`,
  detailsLabel: (count, day) => `Show the ${count} more ${count === 1 ? "entry" : "entries"} of ${day}`,
  detailsList: (day) => `Other entries of ${day}`,
  close: "Close",
  pending: "Pending",
  travel: "Travel",
  flags: (labels) => `Flags: ${labels.join(", ")}`,
  entryLabel: (title, kind, status, range) => `${title}, ${kind}, ${status}, ${range}`,
  legend: "Legend",
  legendPending: "Pending change (dashed edge)",
  legendTravel: "Travel days (light band)",
  legendFlag: "Has a warning flag",
  allDay: "All day",
  workHours: (from, to) => `Working hours, ${from} to ${to}, are highlighted. The rest of the day is shaded.`,
  team: {
    grid: "Team schedule",
    unassigned: "Unassigned",
    everyone: "Everyone",
    weeks: "Weeks shown",
    weekCount: (count) => `${count} ${count === 1 ? "week" : "weeks"}`,
    booked: (days, of) => `${days} of ${of} days booked`,
  },
  dayShort: (days) => `${days} d`,
  keyHelp:
    "With an entry focused: Left and Right move it by a day, Shift with Left or Right changes its last day, Up and Down change the person when people are shown separately.",
};

const fr: SchedulerStrings = {
  calendar: "Calendrier",
  toolbar: "Navigation du calendrier",
  previous: "Précédent",
  next: "Suivant",
  today: "Aujourd'hui",
  views: "Vue du calendrier",
  month: "Mois",
  week: "Semaine",
  day: "Jour",
  showMore: (count) => `+${count} de plus`,
  details: (count) => `+${count}`,
  detailsLabel: (count, day) =>
    count === 1 ? `Afficher l'autre entrée du ${day}` : `Afficher les ${count} autres entrées du ${day}`,
  detailsList: (day) => `Autres entrées du ${day}`,
  close: "Fermer",
  pending: "En attente",
  travel: "Déplacement",
  flags: (labels) => `Alertes : ${labels.join(", ")}`,
  entryLabel: (title, kind, status, range) => `${title}, ${kind}, ${status}, ${range}`,
  legend: "Légende",
  legendPending: "Changement en attente (bordure en pointillés)",
  legendTravel: "Jours de déplacement (bande pâle)",
  legendFlag: "A une alerte",
  allDay: "Toute la journée",
  workHours: (from, to) =>
    `Les heures de travail, de ${from} à ${to}, sont mises en évidence. Le reste de la journée est grisé.`,
  team: {
    grid: "Calendrier de l'équipe",
    unassigned: "Non assigné",
    everyone: "Tout le monde",
    weeks: "Semaines affichées",
    weekCount: (count) => `${count} ${count === 1 ? "semaine" : "semaines"}`,
    booked: (days, of) => `${days} ${days === 1 ? "jour" : "jours"} sur ${of} ${days === 1 ? "réservé" : "réservés"}`,
  },
  dayShort: (days) => `${days} j`,
  keyHelp:
    "Avec une entrée sélectionnée : Gauche et Droite la déplacent d'un jour, Maj avec Gauche ou Droite change son dernier jour, Haut et Bas changent la personne quand les personnes sont affichées séparément.",
};

/** The scheduler's text by language. */
export const schedulerStrings: Record<Language, SchedulerStrings> = { en, fr };
