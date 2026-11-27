import type { DateWithTimeZone, VEvent } from "node-ical";

export interface Config {
  name: string;
  envName: string;
  filterUEs?: string[];
  urlToTest?: string;
}

export type FetchResult =
  | { ok: true; events: VEvent[] }
  | { ok: false; reason: string };

export interface ModelEvent {
  title: string;
  description: string;
  location: string;
  date: Record<"start" | "end", number>;
}

export type EventsPerUID = Record<string, ModelEvent>;
