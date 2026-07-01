import fs from "node:fs";
import path from "node:path";
import type { ActionsConfig, AppConfig, BehaviorConfig, PetsConfig } from "../shared/types";

function readJson<T>(filePath: string): T {
  return JSON.parse(fs.readFileSync(filePath, "utf8")) as T;
}

export function loadAppConfig(projectRoot: string): AppConfig {
  const configRoot = path.join(projectRoot, "config");

  return {
    pets: readJson<PetsConfig>(path.join(configRoot, "pets.config.json")),
    behavior: readJson<BehaviorConfig>(path.join(configRoot, "behavior.config.json")),
    actions: readJson<ActionsConfig>(path.join(configRoot, "actions.config.json"))
  };
}
