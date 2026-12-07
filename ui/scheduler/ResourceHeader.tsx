/**
 * @file ResourceHeader.tsx
 * @description The header of a person's block in the week and day views. It carries the person's
 * id in a data attribute so a drop can be matched to the person (see logic/dropTarget.ts).
 */

import type { ResourceHeaderProps } from "react-big-calendar";
import { RESOURCE_ATTRIBUTE } from "./logic/dropTarget";
import type { SchedulerResource } from "./types";

/** The person's name, tagged with the person's id. */
export function ResourceHeader({ label, resource }: ResourceHeaderProps<SchedulerResource>) {
  const tag = { [RESOURCE_ATTRIBUTE]: resource.id };
  return <span {...tag}>{label}</span>;
}
