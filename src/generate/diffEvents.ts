import type { EventsPerUID } from "../types/types";

const formatDate = (timestamp: number): string =>
  new Date(timestamp).toLocaleString("fr-FR", { timeZone: "Europe/Paris" });

const diffEvents = (
  oldEvents: EventsPerUID,
  newEvents: EventsPerUID,
): string => {
  const listUIDOldEvents = Object.keys(oldEvents);
  const listUIDNewEvents = Object.keys(newEvents);

  const connectedUIDEvents = listUIDOldEvents.filter((uid) =>
    listUIDNewEvents.includes(uid),
  );
  const deletedEvents = listUIDOldEvents.filter(
    (uid) => !listUIDNewEvents.includes(uid),
  );
  const addedEvents = listUIDNewEvents.filter(
    (uid) => !listUIDOldEvents.includes(uid),
  );

  let countModifyEvents = 0;
  let listModifyEvents = "";
  for (const uid of connectedUIDEvents) {
    const oldEvent = oldEvents[uid];
    const newEvent = newEvents[uid];
    if (JSON.stringify(newEvent) === JSON.stringify(oldEvent)) continue;

    countModifyEvents++;
    listModifyEvents += `<details><summary>${newEvent.title}</summary>\n<p>\n\n`;
    listModifyEvents += "```diff\n";

    if (newEvent.title !== oldEvent.title) {
      listModifyEvents += `- Titre => "${oldEvent.title}\n+ Titre => "${newEvent.title}"\n`;
    } else {
      listModifyEvents += `Titre => "${newEvent.title}"\n`;
    }
    listModifyEvents += "---\n";

    if (newEvent.description !== oldEvent.description) {
      listModifyEvents += `- Description => "${oldEvent.description}\n+ Description => "${newEvent.description}"\n`;
    } else {
      listModifyEvents += `Description => "${newEvent.description}"\n`;
    }
    listModifyEvents += "---\n";

    if (newEvent.location !== oldEvent.location) {
      listModifyEvents += `- Lieu => "${oldEvent.location}\n+ Lieu => "${newEvent.location}"\n`;
    } else {
      listModifyEvents += `Lieu => "${newEvent.location}"\n`;
    }
    listModifyEvents += "---\n";

    if (newEvent.date.start !== oldEvent.date.start) {
      listModifyEvents += `- Début => "${formatDate(oldEvent.date.start)}\n+ Début => "${formatDate(newEvent.date.start)}"\n`;
    } else {
      listModifyEvents += `Début => "${formatDate(newEvent.date.start)}"\n`;
    }
    listModifyEvents += "---\n";

    if (newEvent.date.end !== oldEvent.date.end) {
      listModifyEvents += `- Fin => "${formatDate(oldEvent.date.end)}\n+ Fin => "${formatDate(newEvent.date.end)}"\n`;
    } else {
      listModifyEvents += `Fin => "${formatDate(newEvent.date.end)}"\n`;
    }
    listModifyEvents += "---\n";

    listModifyEvents += "```\n\n</p>\n</details>\n\n";
  }

  if (!deletedEvents.length && !addedEvents.length && !countModifyEvents)
    return "";

  let listDeletedEvents = "";
  for (const uid of deletedEvents) {
    const oldEvent = oldEvents[uid];
    listDeletedEvents += `<details><summary>${oldEvent.title}</summary>\n<p>\n\n`;
    listDeletedEvents += "```diff\n";
    listDeletedEvents += `- Titre => "${oldEvent.title}"\n---\n`;
    listDeletedEvents += `- Description => ${oldEvent.description}\n---\n`;
    listDeletedEvents += `- Lieu => ${oldEvent.location}\n---\n`;
    listDeletedEvents += `- Début => ${formatDate(oldEvent.date.start)}\n---\n`;
    listDeletedEvents += `- Fin => ${formatDate(oldEvent.date.end)}\n---\n`;

    listDeletedEvents += "```\n\n</p>\n</details>\n\n";
  }

  let listAddedEvents = "";
  for (const uid of addedEvents) {
    const newEvent = newEvents[uid];
    listAddedEvents += `<details><summary>${newEvent.title}</summary>\n<p>\n\n`;
    listAddedEvents += "```diff\n";
    listAddedEvents += `+ Titre => "${newEvent.title}"\n---\n`;
    listAddedEvents += `+ Description => ${newEvent.description}\n---\n`;
    listAddedEvents += `+ Lieu => ${newEvent.location}\n---\n`;
    listAddedEvents += `+ Début => ${formatDate(newEvent.date.start)}\n---\n`;
    listAddedEvents += `+ Fin => ${formatDate(newEvent.date.end)}\n---\n`;

    listAddedEvents += "```\n\n</p>\n</details>\n\n";
  }

  let tabDiff = `| Type | Nombre |\n|-----|-----|\n`;
  if (addedEvents.length) tabDiff += `| ✅️ Ajout | ${addedEvents.length} |\n`;
  if (countModifyEvents)
    tabDiff += `| ✏️ Modification(s) | ${countModifyEvents} |\n`;
  if (deletedEvents.length)
    tabDiff += `| ❌️ Suppression(s) | ${deletedEvents.length} |\n`;

  let globalDiffEvents = `${tabDiff}\n`;
  if (addedEvents.length) globalDiffEvents += listAddedEvents;
  if (countModifyEvents) globalDiffEvents += listModifyEvents;
  if (deletedEvents.length) globalDiffEvents += listDeletedEvents;

  return globalDiffEvents;
};

export default diffEvents;
