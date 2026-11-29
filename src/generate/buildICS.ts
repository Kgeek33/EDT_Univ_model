import { EventsPerUID } from "../types/types";
import ical from "ical-generator";

const buildICS = (
  results: { name: string; events: EventsPerUID }[],
): string => {
  const newICS = ical({ name: "EDT_Université" });
  for (const source of results) {
    for (const [uid, event] of Object.entries(source.events)) {
      if (event.date.end < Date.now()) continue;

      newICS.createEvent({
        id: `${source.name}_${uid}`,
        summary: event.title,
        description: event.description,
        location: event.location,
        start: new Date(event.date.start),
        end: new Date(event.date.end),
        stamp: new Date(event.date.start),
        categories: [{ name: source.name }],
      });
    }
  }

  return newICS.toString();
};

export default buildICS;
