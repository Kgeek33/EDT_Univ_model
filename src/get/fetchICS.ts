import ical from "node-ical";
import type { CalendarResponse } from "node-ical";
import type { FetchResult } from "../types/types";

const fetchICS = async (
  urlICS: string,
  urlToCheck?: string,
): Promise<FetchResult> => {
  if (urlToCheck) {
    try {
      const res = await fetch(urlToCheck, {
        signal: AbortSignal.timeout(10000),
      });
      if (!res.ok)
        throw new Error(`${res.statusText} (HTTP CODE ${res.status})`);
    } catch (error) {
      console.error(error);
      return {
        ok: false,
        reason: `Failed to fetch '${urlToCheck}' => ${error}`,
      };
    }
  }

  try {
    const events = (await ical.async.fromURL(urlICS, {
      signal: AbortSignal.timeout(10000),
    })) as unknown as CalendarResponse;

    return {
      ok: true,
      events: Object.values(events).filter((event) => event?.type === "VEVENT"),
    };
  } catch (error) {
    console.error(error);
    return {
      ok: false,
      reason: `Failed to fetch '${urlToCheck}' => ${error}`,
    };
  }
};

export default fetchICS;
