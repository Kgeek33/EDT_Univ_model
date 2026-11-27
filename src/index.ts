import { mkdir, readFile, writeFile } from "node:fs/promises";
import type { Config, EventsPerUID, ModelEvent } from "./types/types";
import { exit } from "node:process";
import { join } from "node:path";
import fetchICS from "./get/fetchICS";
import filterUEs from "./ics/filterUEs";
import buildICS from "./generate/buildICS";
import diffEvents from "./generate/diffEvents";

const readJSON = async <T>(fileName: string): Promise<T | undefined> => {
  try {
    const fileData = await readFile(fileName, "utf-8");
    return JSON.parse(fileData) as T;
  } catch {
    return undefined;
  }
};

const main = async (): Promise<void> => {
  const configJSON = await readJSON<Config[]>("config.json");
  if (!configJSON || configJSON.length !== 3)
    throw new Error(
      "Le fichier `config.json` n'existe pas ou ne contient pas 3 sources !",
    );

  await mkdir(join("data", "snapshots"), { recursive: true });
  const statusJSONFile = join("data", "status.json");
  const statusJSON = await readJSON<Record<string, string>>(statusJSONFile);

  const realtimeStatus: Record<string, string> = {};
  const results: { name: string; events: EventsPerUID }[] = [];
  const logsPerSource: Record<string, string[]> = {};

  for (const source of configJSON) {
    const env = process.env[source.envName];
    if (!env)
      throw new Error(`La variable "${source.envName}" n'est pas disponible !`);

    logsPerSource[source.name] = [`## ${source.name}`];
    const sourceJSONFile = join("data", "snapshots", `${source.name}.json`);
    const prevSourceJSON = await readJSON<EventsPerUID>(sourceJSONFile);
    const resICS = await fetchICS(env);

    const newSourceJSON: EventsPerUID = {};
    if (!resICS.ok) {
      realtimeStatus[source.name] = resICS.reason;
    } else {
      realtimeStatus[source.name] = "ok";
      resICS.events
        .filter(
          (event) => !source.filterUEs || filterUEs(event, source.filterUEs),
        )
        .forEach((event) => {
          const generateEvent: ModelEvent = {
            title: event.summary.toString(),
            description: event.description!.toString().split("\n\n")[0],
            location: event.location?.toString() ?? source.name,
            date: { start: event.start.getTime(), end: event.end!.getTime() },
          };
          newSourceJSON[event.uid] = generateEvent;
        });
    }

    const prevStatus = statusJSON?.[source.name];
    const actualStatus = realtimeStatus[source.name];
    if (actualStatus === "ok") {
      if (prevStatus) {
        const diff = diffEvents(prevSourceJSON!, newSourceJSON);
        if (diff !== "") logsPerSource[source.name].push(diff);
      }
      await writeFile(
        sourceJSONFile,
        JSON.stringify(newSourceJSON, null, 2) + "\n",
      );
    }
    results.push({ name: source.name, events: newSourceJSON });
    if (logsPerSource[source.name].length === 1)
      delete logsPerSource[source.name];
  }

  const changelogFile = join("data", "CHANGELOG.md");
  const prevChangelogFile = await readFile(changelogFile, "utf-8").catch(
    () => "## Historique des modifications\n\n",
  );
  const rest = prevChangelogFile.split(
    "## Historique des modifications\n\n",
  )[1];
  const nowDate = new Date().toLocaleString("fr-FR", {
    timeZone: "Europe/Paris",
  });

  let newChangelogFile = `# EDT_Université\n\n**Dernière mise à jour** : ${nowDate}\n\n## Statut de(s) source(s)\n\n| Source | Statut |\n|-----|-----|\n`;
  for (const [source, status] of Object.entries(realtimeStatus))
    newChangelogFile += `| ${source} | ${status === "ok" ? "✅️" : "❌️"} |\n`;
  newChangelogFile += "\n-----\n\n## Historique des modifications\n\n";

  if (Object.keys(logsPerSource).length) {
    newChangelogFile += `### ${nowDate}\n\n`;
    for (const [name, logs] of Object.entries(logsPerSource)) {
      newChangelogFile += `<details><summary>${name}</summary>\n<p>\n\n`;
      newChangelogFile += logs.join("\n\n");
      newChangelogFile += "</p>\n</details>\n\n";
    }
  }
  newChangelogFile += `${rest.replaceAll("open>", ">")}\n`;

  await writeFile(changelogFile, newChangelogFile);
  await writeFile(
    statusJSONFile,
    JSON.stringify(realtimeStatus, null, 2) + "\n",
  );
  await writeFile(join("data", "global.ics"), buildICS(results));
};

main().catch((error) => {
  console.error(error);
  exit(1);
});
