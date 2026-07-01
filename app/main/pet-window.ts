import path from "node:path";
import { BrowserWindow } from "electron";
import type { PetConfig } from "../shared/types";
import { clampPointToVisibleArea } from "./screen-bounds";

export function createPetWindow(projectRoot: string, pet: PetConfig, safeMargin: number): BrowserWindow {
  const size = pet.defaultSize;
  const win = new BrowserWindow({
    width: size,
    height: size,
    useContentSize: true,
    x: pet.initialPosition.x,
    y: pet.initialPosition.y,
    transparent: true,
    frame: false,
    show: false,
    resizable: false,
    movable: true,
    alwaysOnTop: true,
    skipTaskbar: true,
    hasShadow: false,
    backgroundColor: "#00000000",
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  win.setMenu(null);
  win.setMinimumSize(size, size);
  win.setMaximumSize(size, size);
  win.setResizable(false);
  win.setAlwaysOnTop(true, "screen-saver");
  win.setVisibleOnAllWorkspaces(true);

  const position = clampPointToVisibleArea(pet.initialPosition, size, size, safeMargin);
  win.setPosition(position.x, position.y);

  const showPetWindow = () => {
    if (win.isDestroyed()) {
      return;
    }

    win.setAlwaysOnTop(true, "screen-saver");
    win.showInactive();
    win.moveTop();
  };

  win.once("ready-to-show", showPetWindow);
  win.webContents.once("did-finish-load", showPetWindow);

  const devServerUrl = process.env.VITE_DEV_SERVER_URL;
  if (devServerUrl) {
    void win.loadURL(`${devServerUrl}?petId=${encodeURIComponent(pet.id)}`);
  } else {
    void win.loadFile(path.join(projectRoot, "dist", "renderer", "index.html"), {
      query: { petId: pet.id }
    });
  }

  return win;
}
