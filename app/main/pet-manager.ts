import { BrowserWindow, app, ipcMain, screen } from "electron";
import type { AppConfig, PetState, RendererPetPayload, TrayCommand } from "../shared/types";
import { clampPointToVisibleArea, recallPositions } from "./screen-bounds";
import { createPetWindow } from "./pet-window";

interface ManagedPet {
  id: string;
  window: BrowserWindow;
  state: PetState;
  lastPointerNearAt: number;
  size: number;
  dragOffset: { x: number; y: number } | undefined;
}

export class PetManager {
  private readonly pets = new Map<string, ManagedPet>();
  private behaviorTimer: NodeJS.Timeout | undefined;
  private pointerTimer: NodeJS.Timeout | undefined;
  private paused = false;
  private lastPlayFightAt = 0;

  constructor(
    private readonly projectRoot: string,
    private readonly config: AppConfig
  ) {}

  createWindows(): void {
    for (const pet of this.config.pets.pets) {
      const window = createPetWindow(this.projectRoot, pet, this.config.behavior.safeMarginPx);
      this.pets.set(pet.id, {
        id: pet.id,
        window,
        state: "idle",
        lastPointerNearAt: 0,
        size: pet.defaultSize,
        dragOffset: undefined
      });
    }
  }

  registerIpc(): void {
    ipcMain.handle("pet:get-payload", (_, petId: string): RendererPetPayload => {
      const pet = this.config.pets.pets.find((item) => item.id === petId) ?? this.config.pets.pets[0];
      const managed = this.pets.get(pet.id);

      return {
        pet,
        actions: this.config.actions,
        behavior: this.config.behavior,
        state: managed?.state ?? "idle"
      };
    });

    ipcMain.on("pet:drag-start", (_, petId: string) => this.startDragging(petId));
    ipcMain.on("pet:drag-move", (_, petId: string) => {
      this.movePetToCursor(petId);
    });
    ipcMain.on("pet:drag-end", (_, petId: string) => this.stopDragging(petId));
    ipcMain.on("pet:clicked", (_, petId: string) => this.setPetState(petId, "clicked"));
    ipcMain.on("pet:state-ended", (_, petId: string, state: PetState) => {
      const managed = this.pets.get(petId);
      if (!managed || managed.state !== state || state === "paused") {
        return;
      }
      this.setPetState(petId, "idle");
    });
  }

  startBehaviorLoop(): void {
    this.behaviorTimer = setInterval(() => {
      if (!this.paused) {
        this.tickRandomBehavior();
      }
    }, this.config.behavior.randomTickMs);

    this.pointerTimer = setInterval(() => {
      this.tickPointerFollow();
    }, 80);
  }

  stopBehaviorLoop(): void {
    if (this.behaviorTimer) {
      clearInterval(this.behaviorTimer);
      this.behaviorTimer = undefined;
    }
    if (this.pointerTimer) {
      clearInterval(this.pointerTimer);
      this.pointerTimer = undefined;
    }
  }

  dispatchTray(command: TrayCommand): void {
    switch (command) {
      case "show":
        this.showAll();
        break;
      case "hide":
        this.hideAll();
        break;
      case "feed":
        this.feed();
        break;
      case "recall":
        this.recall();
        break;
      case "pause":
        this.setPaused(true);
        break;
      case "resume":
        this.setPaused(false);
        break;
      case "quit":
        this.stopBehaviorLoop();
        app.quit();
        break;
    }
  }

  private tickRandomBehavior(): void {
    for (const managed of this.pets.values()) {
      if (managed.state !== "idle") {
        continue;
      }

      if (this.isRecentlyInteracted(managed)) {
        continue;
      }

      const nextState = this.pickIdleBehavior();
      if (nextState === "play_fight" && !this.canPlayFight()) {
        this.setPetState(managed.id, Math.random() < 0.5 ? "sleep" : "eat");
        continue;
      }

      if (nextState === "play_fight") {
        this.lastPlayFightAt = Date.now();
      }
      this.setPetState(managed.id, nextState);
    }
  }

  private canPlayFight(): boolean {
    const now = Date.now();
    return now - this.lastPlayFightAt >= this.config.behavior.playFightCooldownMs;
  }

  private isRecentlyInteracted(managed: ManagedPet): boolean {
    const idleGraceMs = this.config.behavior.interactionIdleGraceMs ?? 45000;
    return Date.now() - managed.lastPointerNearAt < idleGraceMs;
  }

  private pickIdleBehavior(): Extract<PetState, "sleep" | "eat" | "play_fight"> {
    const choices: Array<Extract<PetState, "sleep" | "eat" | "play_fight">> = ["sleep", "eat", "play_fight"];
    return choices[Math.floor(Math.random() * choices.length)];
  }

  private tickPointerFollow(): void {
    const cursor = screen.getCursorScreenPoint();
    const followRadius = 260;

    for (const managed of this.pets.values()) {
      if (managed.window.isDestroyed() || !managed.window.isVisible()) {
        continue;
      }

      const bounds = managed.window.getBounds();
      const centerX = bounds.x + bounds.width / 2;
      const centerY = bounds.y + bounds.height / 2;
      const deltaX = cursor.x - centerX;
      const deltaY = cursor.y - centerY;
      const distance = Math.hypot(deltaX, deltaY);
      const cursorNear = distance <= followRadius && managed.state !== "paused";
      const near = cursorNear && managed.state !== "sleep";
      const angleDeg = Math.atan2(deltaY, deltaX) * (180 / Math.PI);
      if (cursorNear) {
        managed.lastPointerNearAt = Date.now();
      }

      managed.window.webContents.send("pet:message", {
        type: "pet:pointer",
        petId: managed.id,
        near,
        angleDeg,
        distance
      });
    }
  }

  private idleMove(petId: string): void {
    const managed = this.pets.get(petId);
    if (!managed) {
      return;
    }

    const [x, y] = managed.window.getPosition();
    const [width, height] = managed.window.getSize();
    const next = clampPointToVisibleArea(
      {
        x: x + Math.round((Math.random() - 0.5) * 120),
        y: y + Math.round((Math.random() - 0.5) * 70)
      },
      width,
      height,
      this.config.behavior.safeMarginPx
    );
    managed.window.setPosition(next.x, next.y);
  }

  private edgeHide(petId: string): void {
    const managed = this.pets.get(petId);
    if (!managed) {
      return;
    }

    const [x, y] = managed.window.getPosition();
    const [width] = managed.window.getSize();
    const display = screen.getDisplayNearestPoint({ x, y });
    const leftSide = x < display.workArea.x + display.workArea.width / 2;
    const visiblePart = 76;
    const nextX = leftSide
      ? display.workArea.x - width + visiblePart
      : display.workArea.x + display.workArea.width - visiblePart;

    managed.window.setPosition(Math.round(nextX), y);
    this.setPetState(petId, "edge_hide");
  }

  private feed(): void {
    for (const petId of this.pets.keys()) {
      this.setPetState(petId, "eat");
    }
  }

  private showAll(): void {
    for (const managed of this.pets.values()) {
      managed.window.showInactive();
    }
  }

  private hideAll(): void {
    for (const managed of this.pets.values()) {
      managed.window.hide();
    }
  }

  private recall(): void {
    const firstSize = this.config.pets.pets[0]?.defaultSize ?? 280;
    const positions = recallPositions(firstSize, this.config.behavior.safeMarginPx);
    for (const managed of this.pets.values()) {
      const [width, height] = managed.window.getSize();
      const preferred = positions[managed.id] ?? { x: 80, y: 640 };
      const next = clampPointToVisibleArea(preferred, width, height, this.config.behavior.safeMarginPx);
      this.enforceWindowSize(managed);
      managed.window.setPosition(next.x, next.y);
      managed.window.showInactive();
      this.setPetState(managed.id, "idle");
    }
  }

  private setPaused(paused: boolean): void {
    this.paused = paused;
    for (const petId of this.pets.keys()) {
      this.setPetState(petId, paused ? "paused" : "idle");
    }
  }

  private startDragging(petId: string): void {
    const managed = this.pets.get(petId);
    if (!managed) {
      return;
    }

    this.enforceWindowSize(managed);
    const cursor = screen.getCursorScreenPoint();
    const [x, y] = managed.window.getPosition();
    managed.dragOffset = { x: cursor.x - x, y: cursor.y - y };
    this.setPetState(petId, "dragging");
  }

  private movePetToCursor(petId: string): void {
    const managed = this.pets.get(petId);
    if (!managed || !managed.dragOffset) {
      return;
    }

    this.enforceWindowSize(managed);
    const cursor = screen.getCursorScreenPoint();
    const [width, height] = managed.window.getSize();
    const next = clampPointToVisibleArea(
      {
        x: cursor.x - managed.dragOffset.x,
        y: cursor.y - managed.dragOffset.y
      },
      width,
      height,
      this.config.behavior.safeMarginPx
    );
    managed.window.setPosition(next.x, next.y);
  }

  private stopDragging(petId: string): void {
    const managed = this.pets.get(petId);
    if (!managed) {
      return;
    }

    managed.dragOffset = undefined;
    this.enforceWindowSize(managed);
    this.setPetState(petId, "idle");
  }

  private enforceWindowSize(managed: ManagedPet): void {
    const [width, height] = managed.window.getSize();
    if (width !== managed.size || height !== managed.size) {
      managed.window.setSize(managed.size, managed.size);
    }
  }

  private setPetState(petId: string, state: PetState): void {
    const managed = this.pets.get(petId);
    if (!managed) {
      return;
    }

    managed.state = state;
    managed.window.webContents.send("pet:message", { type: "pet:set-state", petId, state });
  }
}
