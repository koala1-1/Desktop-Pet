export type PetState =
  | "idle"
  | "sleep"
  | "eat"
  | "play_fight"
  | "edge_hide"
  | "clicked"
  | "dragging"
  | "paused";

export type PetId = "facai" | "fugui" | string;

export interface Point {
  x: number;
  y: number;
}

export interface PetConfig {
  id: PetId;
  name: string;
  defaultSize: number;
  initialPosition: Point;
  actions: Record<Exclude<PetState, "dragging" | "paused">, string>;
}

export interface PetsConfig {
  pets: PetConfig[];
}

export interface ActionConfig {
  loop: boolean;
  durationMs: number;
  fallback: string;
}

export type ActionsConfig = Record<string, ActionConfig>;

export interface BehaviorConfig {
  randomTickMs: number;
  idleMoveChance: number;
  sleepChance: number;
  eatChance: number;
  edgeHideChance: number;
  playFightChance: number;
  playFightDistancePx: number;
  playFightCooldownMs: number;
  interactionIdleGraceMs: number;
  edgeSnapDistancePx: number;
  safeMarginPx: number;
  enableSound: boolean;
  enableAutoStart: boolean;
  enableSettingsPanel: boolean;
}

export interface AppConfig {
  pets: PetsConfig;
  actions: ActionsConfig;
  behavior: BehaviorConfig;
}

export interface RendererPetPayload {
  pet: PetConfig;
  actions: ActionsConfig;
  behavior: BehaviorConfig;
  state: PetState;
}

export type MainToRendererEvent =
  | { type: "pet:set-state"; petId: string; state: PetState }
  | { type: "pet:pointer"; petId: string; near: boolean; angleDeg: number; distance: number }
  | { type: "pet:set-paused"; paused: boolean }
  | { type: "pet:set-action"; petId: string; actionPath: string };

export type TrayCommand =
  | "show"
  | "hide"
  | "feed"
  | "recall"
  | "pause"
  | "resume"
  | "quit";
