/**
 * @file icons.tsx
 * @description Accessible Microsoft Fluent-styled SVG icons for the UI kit.
 * No emojis are used anywhere in the UI. All icons inherit currentColor and scale cleanly.
 */

import type { SVGProps } from "react";

/** Props for the SVG icons. */
export interface IconProps extends SVGProps<SVGSVGElement> {
  /** Optional accessible title for screen readers when used without text. */
  title?: string;
}

/** Standard base wrapper for 16x16 SVG icons. */
export function Icon({ title, children, ...props }: IconProps) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="currentColor"
      focusable="false"
      aria-hidden={title ? undefined : "true"}
      role={title ? "img" : undefined}
      {...props}
    >
      {title && <title>{title}</title>}
      {children}
    </svg>
  );
}

/** Calendar grid icon. */
export const CalendarIcon = (props: IconProps) => (
  <Icon {...props}>
    <path d="M4 1.5a.5.5 0 0 1 .5.5v1h7V2a.5.5 0 0 1 1 0v1h1a1.5 1.5 0 0 1 1.5 1.5v8a1.5 1.5 0 0 1-1.5 1.5h-10A1.5 1.5 0 0 1 2 12.5v-8A1.5 1.5 0 0 1 3.5 3h1V2a.5.5 0 0 1 .5-.5zm9.5 3.5h-11v7.5a.5.5 0 0 0 .5.5h10a.5.5 0 0 0 .5-.5V5zM5 7h2v2H5V7zm4 0h2v2H9V7z" />
  </Icon>
);

/** Team of people icon. */
export const PeopleTeamIcon = (props: IconProps) => (
  <Icon {...props}>
    <path d="M6 3.5a2 2 0 1 1-4 0 2 2 0 0 1 4 0zm6 1a1.5 1.5 0 1 0-3 0 1.5 1.5 0 0 0 3 0zM1 11.5c0-1.5 2-2.5 3-2.5s3 1 3 2.5v.5H1v-.5zm7.5.5v-.5c0-.9-.7-1.7-1.6-2.1.6-.3 1.3-.4 2.1-.4 1 0 3 .8 3 2.5v.5h-3.5z" />
  </Icon>
);

/** Table list icon. */
export const TableListIcon = (props: IconProps) => (
  <Icon {...props}>
    <path d="M2.5 3A1.5 1.5 0 0 0 1 4.5v7A1.5 1.5 0 0 0 2.5 13h11a1.5 1.5 0 0 0 1.5-1.5v-7A1.5 1.5 0 0 0 13.5 3h-11zM2 6h12v2.5H2V6zm0 3.5h12v2a.5.5 0 0 1-.5.5h-11a.5.5 0 0 1-.5-.5v-2zM14 5H2v-.5a.5.5 0 0 1 .5-.5h11a.5.5 0 0 1 .5.5V5z" />
  </Icon>
);

/** Inbox tray / backlog queue icon. */
export function TrayIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M2.5 3A1.5 1.5 0 0 0 1 4.5v7A1.5 1.5 0 0 0 2.5 13h11a1.5 1.5 0 0 0 1.5-1.5v-7A1.5 1.5 0 0 0 13.5 3h-11zm0 1h11a.5.5 0 0 1 .5.5v4H11a1 1 0 0 0-1 1v.5H6V10a1 1 0 0 0-1-1H2V4.5a.5.5 0 0 1 .5-.5z" />
    </Icon>
  );
}

/** Plus / add entry icon. */
export function AddIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M8 2.5a.5.5 0 0 1 .5.5v4.5H13a.5.5 0 0 1 0 1H8.5V13a.5.5 0 0 1-1 0V8.5H3a.5.5 0 0 1 0-1h4.5V3a.5.5 0 0 1 .5-.5z" />
    </Icon>
  );
}

/** Travel airplane icon. */
export function AirplaneIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M8.2 1.2a.8.8 0 0 0-1.4 0L4.5 6.5 1.2 8a.6.6 0 0 0 .2 1.1l3.3.6L6 14.2a.5.5 0 0 0 .9.2l1.6-3.7 2.8 2.8a.5.5 0 0 0 .8-.4l.9-10.8a.6.6 0 0 0-.8-.7L8.2 1.2z" />
    </Icon>
  );
}

/** Warning triangle icon. */
export function WarningTriangleIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M7.1 2.3a1 1 0 0 1 1.8 0l5.8 10a1 1 0 0 1-.9 1.5H2.2a1 1 0 0 1-.9-1.5l5.8-10zM8 5.5a.6.6 0 0 0-.6.6v3.2a.6.6 0 1 0 1.2 0V6.1A.6.6 0 0 0 8 5.5zm0 5.3a.7.7 0 1 0 0 1.4.7.7 0 0 0 0-1.4z" />
    </Icon>
  );
}

/** Checkmark save icon. */
export function CheckmarkSaveIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M13.8 4.3a.7.7 0 0 1 0 1l-7 7a.7.7 0 0 1-1 0l-3.5-3.5a.7.7 0 1 1 1-1L6.3 10.8l6.5-6.5a.7.7 0 0 1 1 0z" />
    </Icon>
  );
}

/** Undo counterclockwise arrow icon. */
export function ArrowCounterclockwiseIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M8 2.5a5.5 5.5 0 1 0 4.9 3 .5.5 0 1 1 .9-.4A6.5 6.5 0 1 1 8 1.5V.2a.3.3 0 0 1 .5-.2l2.3 1.8a.3.3 0 0 1 0 .5L8.5 4.1a.3.3 0 0 1-.5-.2V2.5z" />
    </Icon>
  );
}

/** Close / dismiss icon. */
export function DismissIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M3.7 3.7a.7.7 0 0 1 1 0L8 7l3.3-3.3a.7.7 0 1 1 1 1L9 8l3.3 3.3a.7.7 0 0 1-1 1L8 9l-3.3 3.3a.7.7 0 0 1-1-1L7 8 3.7 4.7a.7.7 0 0 1 0-1z" />
    </Icon>
  );
}

/** Left chevron navigation icon. */
export function ChevronLeftIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M10.3 3.2a.7.7 0 0 1 0 1L6.7 8l3.6 3.8a.7.7 0 1 1-1 1l-4.1-4.3a.7.7 0 0 1 0-1l4.1-4.3a.7.7 0 0 1 1 0z" />
    </Icon>
  );
}

/** Right chevron navigation icon. */
export function ChevronRightIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M5.7 3.2a.7.7 0 0 1 1 0l4.1 4.3a.7.7 0 0 1 0 1l-4.1 4.3a.7.7 0 1 1-1-1L9.3 8 5.7 4.2a.7.7 0 0 1 0-1z" />
    </Icon>
  );
}

/** Down chevron icon for dropdown triggers. */
export function ChevronDownIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M3.2 5.7a.7.7 0 0 1 1 0L8 9.3l3.8-3.6a.7.7 0 1 1 1 1l-4.3 4.1a.7.7 0 0 1-1 0L3.2 6.7a.7.7 0 0 1 0-1z" />
    </Icon>
  );
}

/** Info icon for legend and help triggers. */
export function InfoIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M8 1.5a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13zm0 1a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11zm0 4.5a.6.6 0 0 1 .6.6v3.4a.6.6 0 1 1-1.2 0V7.6A.6.6 0 0 1 8 7zm0-2.3a.7.7 0 1 1 0 1.4.7.7 0 0 1 0-1.4z" />
    </Icon>
  );
}

/** Filter funnel icon. */
export function FilterIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M1.5 2.5a.5.5 0 0 1 .5-.5h12a.5.5 0 0 1 .38.82l-4.88 5.69V13a.5.5 0 0 1-.74.43l-2-1A.5.5 0 0 1 6.5 12V8.51L1.62 2.82a.5.5 0 0 1-.12-.32zm1.2.5l4.5 5.25a.5.5 0 0 1 .1.31V11.6l1 .5V8.56a.5.5 0 0 1 .1-.31l4.5-5.25H2.7z" />
    </Icon>
  );
}

/** Single person icon. */
export function PersonIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M8 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM3.5 12.5C3.5 10.6 5.5 9 8 9s4.5 1.6 4.5 3.5V13H3.5v-.5z" />
    </Icon>
  );
}
