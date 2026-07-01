import type { MainToRendererEvent, PetState, RendererPetPayload } from "../../shared/types";

declare global {
  interface Window {
    desktopPetApi: {
      getPetPayload: (petId: string) => Promise<RendererPetPayload>;
      dragStart: (petId: string) => void;
      dragMove: (petId: string) => void;
      dragEnd: (petId: string) => void;
      clicked: (petId: string) => void;
      stateEnded: (petId: string, state: PetState) => void;
      onMessage: (handler: (event: MainToRendererEvent) => void) => () => void;
    };
  }
}

export {};
