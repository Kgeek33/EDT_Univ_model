import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { exit } from "node:process";
import { HeadersInit } from "undici-types";

const main = async (): Promise<void> => {
  const statusSource = await readFile(join("data", "status.json"), "utf8");
  const statusSourceJSON = JSON.parse(statusSource) as Record<string, string>;
  if (Object.values(statusSourceJSON).every((status) => status !== "ok"))
    throw new Error("Toutes les sources sont en panne !");

  const { GIST_ID, GIST_TOKEN } = process.env;
  const API = `https://api.github.com/gists/${GIST_ID}`;
  const HEADERS: HeadersInit = {
    Authorization: `Bearer ${GIST_TOKEN}`,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2026-03-10",
    "User-Agent": "ics-sync",
  };

  const resActualGist = await fetch(API, {
    headers: HEADERS,
    signal: AbortSignal.timeout(15000),
  });
  if (!resActualGist.ok)
    throw new Error(
      `Gist actuel indisponible (HTTP CODE ${resActualGist.status})`,
    );

  const actualGist = (await resActualGist.json()) as {
    files?: Record<string, { content?: string; truncated?: boolean }>;
  };
  const globalICS = await readFile(join("data", "global.ics"), "utf8");
  const actualICS = actualGist.files?.["global.ics"];
  if (actualICS && !actualICS.truncated && actualICS.content === globalICS) {
    console.log("Gist est à jour !");
    return;
  }

  const resNewGist = await fetch(API, {
    method: "PATCH",
    headers: { ...HEADERS, "Content-Type": "application/json" },
    body: JSON.stringify({ files: { "global.ics": { content: globalICS } } }),
    signal: AbortSignal.timeout(15000),
  });
  if (!resNewGist.ok)
    throw new Error(
      `Mise à jour du Gist impossible (HTTP CODE ${resNewGist.status})`,
    );

  console.log("Gist mis à jour avec succès !");
};

main().catch((error) => {
  console.error(error);
  exit(1);
});
