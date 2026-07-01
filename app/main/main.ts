import { app } from "electron";
import { loadAppConfig } from "./config-loader";
import { PetManager } from "./pet-manager";
import { createAppTray } from "./tray";

let manager: PetManager | undefined;

async function bootstrap(): Promise<void> {
  const projectRoot = app.isPackaged ? app.getAppPath() : process.cwd();
  const config = loadAppConfig(projectRoot);

  manager = new PetManager(projectRoot, config);
  manager.registerIpc();
  manager.createWindows();
  manager.startBehaviorLoop();
  createAppTray((command) => manager?.dispatchTray(command));
}

app.whenReady().then(() => {
  void bootstrap();
});

app.on("window-all-closed", () => {});

app.on("before-quit", () => {
  manager?.stopBehaviorLoop();
});
