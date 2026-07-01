import { useEffect, useMemo, useState } from "react";
import type { RendererPetPayload, PetState } from "../../shared/types";
import { PetSprite } from "./PetSprite";
import { isTemporaryState, stateDurationMs } from "./state-machine";

interface PointerMood {
  near: boolean;
  angleDeg: number;
  distance: number;
}

export function App() {
  const petId = useMemo(() => new URLSearchParams(window.location.search).get("petId") ?? "facai", []);
  const [payload, setPayload] = useState<RendererPetPayload | undefined>();
  const [state, setState] = useState<PetState>("idle");
  const [pointerMood, setPointerMood] = useState<PointerMood>({ near: false, angleDeg: 0, distance: 9999 });

  useEffect(() => {
    let active = true;
    void window.desktopPetApi.getPetPayload(petId).then((nextPayload) => {
      if (active) {
        setPayload(nextPayload);
        setState(nextPayload.state);
      }
    });

    return () => {
      active = false;
    };
  }, [petId]);

  useEffect(() => {
    return window.desktopPetApi.onMessage((event) => {
      if (event.type === "pet:set-state" && event.petId === petId) {
        setState(event.state);
      } else if (event.type === "pet:pointer" && event.petId === petId) {
        setPointerMood({
          near: event.near,
          angleDeg: event.angleDeg,
          distance: event.distance
        });
      }
    });
  }, [petId]);

  useEffect(() => {
    if (!payload || !isTemporaryState(state)) {
      return;
    }

    const durationMs = stateDurationMs(state, payload.actions);
    if (durationMs <= 0) {
      return;
    }

    const timer = window.setTimeout(() => {
      window.desktopPetApi.stateEnded(petId, state);
    }, durationMs);

    return () => window.clearTimeout(timer);
  }, [payload, petId, state]);

  if (!payload) {
    return null;
  }

  return (
    <PetSprite
      pet={payload.pet}
      state={state}
      pointerMood={pointerMood}
      onClick={() => window.desktopPetApi.clicked(petId)}
      onDragStart={() => window.desktopPetApi.dragStart(petId)}
      onDragMove={() => window.desktopPetApi.dragMove(petId)}
      onDragEnd={() => window.desktopPetApi.dragEnd(petId)}
    />
  );
}
