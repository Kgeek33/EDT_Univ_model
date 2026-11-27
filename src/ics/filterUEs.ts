import type { VEvent } from "node-ical";

const MODULE_REGEX = /Module:\s*(\S+)/;

const filterUEs = (event: VEvent, UEs: string[]): boolean => {
  const code = MODULE_REGEX.exec(event.description?.toString() ?? "")?.[1];
  return !!code && UEs.includes(code);
};

export default filterUEs;
