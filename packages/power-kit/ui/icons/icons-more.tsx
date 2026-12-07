/**
 * @file icons-more.tsx
 * @description More Fluent-styled 16x16 icons for the controls of the Schedule page: no grouping, a tag (the type), a
 * flag (the stage), and the layouts. They inherit the text colour like the others in icons.tsx.
 */

import { Icon, type IconProps } from "./icons";

/** Three plain lines: a list with no grouping. */
export const LinesIcon = (props: IconProps) => (
  <Icon {...props}>
    <path d="M2.5 4h11a.5.5 0 0 1 0 1h-11a.5.5 0 0 1 0-1zm0 3.5h11a.5.5 0 0 1 0 1h-11a.5.5 0 0 1 0-1zm0 3.5h11a.5.5 0 0 1 0 1h-11a.5.5 0 0 1 0-1z" />
  </Icon>
);

/** A tag: the type of an entry. */
export const TagIcon = (props: IconProps) => (
  <Icon {...props}>
    <path d="M2 3.5A1.5 1.5 0 0 1 3.5 2h4.1c.4 0 .78.16 1.06.44l5 5a1.5 1.5 0 0 1 0 2.12l-4.1 4.1a1.5 1.5 0 0 1-2.12 0l-5-5A1.5 1.5 0 0 1 2 7.6V3.5zM3.5 3a.5.5 0 0 0-.5.5v4.1c0 .13.05.26.15.35l5 5c.2.2.5.2.7 0l4.1-4.1a.5.5 0 0 0 0-.7l-5-5A.5.5 0 0 0 7.6 3H3.5zM5.5 4.5a1 1 0 1 1 0 2 1 1 0 0 1 0-2z" />
  </Icon>
);

/** A flag: the stage of an evaluation. */
export const FlagIcon = (props: IconProps) => (
  <Icon {...props}>
    <path d="M3.5 1.5a.5.5 0 0 1 .5.5v.3c.9-.5 1.9-.6 3-.2 1.4.5 2.5.4 4-.3.5-.2 1 .1 1 .7v5.5c0 .3-.2.6-.5.7-1.7.8-3 .9-4.6.3-.9-.3-1.7-.3-2.9.2V14a.5.5 0 0 1-1 0V2a.5.5 0 0 1 .5-.5z" />
  </Icon>
);

/** Two links of a chain: copy the link to this view. Drawn as strokes, symmetric about the centre of the box. */
export const LinkIcon = (props: IconProps) => (
  <Icon {...props}>
    <path
      d="M6.5 5h-1a3 3 0 0 0 0 6h1M9.5 5h1a3 3 0 0 1 0 6h-1M5.5 8h5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinecap="round"
    />
  </Icon>
);

/** A printer. */
export const PrintIcon = (props: IconProps) => (
  <Icon {...props}>
    <path d="M4.5 2A1.5 1.5 0 0 0 3 3.5V5a2 2 0 0 0-2 2v3.5A1.5 1.5 0 0 0 2.5 12H3v.5A1.5 1.5 0 0 0 4.5 14h7a1.5 1.5 0 0 0 1.5-1.5V12h.5a1.5 1.5 0 0 0 1.5-1.5V7a2 2 0 0 0-2-2V3.5A1.5 1.5 0 0 0 11.5 2h-7zM4 3.5a.5.5 0 0 1 .5-.5h7a.5.5 0 0 1 .5.5V5H4V3.5zM4 10h8v2.5a.5.5 0 0 1-.5.5h-7a.5.5 0 0 1-.5-.5V10zm-1 1H2.5a.5.5 0 0 1-.5-.5V7a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v3.5a.5.5 0 0 1-.5.5H13V9.5a.5.5 0 0 0-.5-.5h-9a.5.5 0 0 0-.5.5V11z" />
  </Icon>
);

/** A gear: settings. */
export const SettingsIcon = (props: IconProps) => (
  <Icon {...props}>
    <path
      d="M6.9 1.5h2.2l.3 1.7c.4.1.8.3 1.1.5l1.4-1 1.6 1.6-1 1.4c.2.3.4.7.5 1.1l1.7.3v2.2l-1.7.3c-.1.4-.3.8-.5 1.1l1 1.4-1.6 1.6-1.4-1c-.3.2-.7.4-1.1.5l-.3 1.7H6.9l-.3-1.7c-.4-.1-.8-.3-1.1-.5l-1.4 1-1.6-1.6 1-1.4c-.2-.3-.4-.7-.5-1.1l-1.7-.3V6.9l1.7-.3c.1-.4.3-.8.5-1.1l-1-1.4 1.6-1.6 1.4 1c.3-.2.7-.4 1.1-.5l.3-1.5zM8 5.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z"
      fillRule="evenodd"
    />
  </Icon>
);

/** Three dots: more actions. */
export const MoreIcon = (props: IconProps) => (
  <Icon {...props}>
    <circle cx="3.5" cy="8" r="1.3" />
    <circle cx="8" cy="8" r="1.3" />
    <circle cx="12.5" cy="8" r="1.3" />
  </Icon>
);

/** A circle with a diagonal bar: prohibited / blocked destination. */
export const ProhibitedIcon = (props: IconProps) => (
  <Icon {...props}>
    <circle cx="8" cy="8" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
    <line x1="3.4" y1="3.4" x2="12.6" y2="12.6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </Icon>
);
