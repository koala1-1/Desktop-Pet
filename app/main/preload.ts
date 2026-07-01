import { contextBridge, ipcRenderer } from "electron";
import type { MainToRendererEvent, PetState, RendererPetPayload } from "../shared/types";

contextBridge.exposeInMainWorld("desktopPetApi", {
  getPetPayload: (petId: string) => ipcRenderer.invoke("pet:get-payload", petId) as Promise<RendererPetPayload>,
  dragStart: (petId: string) => ipcRenderer.send("pet:drag-start", petId),
  dragMove: (petId: string) => ipcRenderer.send("pet:drag-move", petId),
  dragEnd: (petId: string) => ipcRenderer.send("pet:drag-end", petId),
  clicked: (petId: string) => ipcRenderer.send("pet:clicked", petId),
  stateEnded: (petId: string, state: PetState) => ipcRenderer.send("pet:state-ended", petId, state),
  onMessage: (handler: (event: MainToRendererEvent) => void) => {
    const listener = (_: Electron.IpcRendererEvent, event: MainToRendererEvent) => handler(event);
    ipcRenderer.on("pet:message", listener);
    return () => ipcRenderer.removeListener("pet:message", listener);
  }
});
