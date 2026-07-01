import { useMemo, useRef } from "react";
import type { PointerEvent } from "react";
import type { PetConfig, PetState } from "../../shared/types";
import { resolveAssetPath } from "./asset-resolver";

interface PetSpriteProps {
  pet: PetConfig;
  state: PetState;
  pointerMood: {
    near: boolean;
    angleDeg: number;
    distance: number;
  };
  onClick: () => void;
  onDragStart: () => void;
  onDragMove: () => void;
  onDragEnd: () => void;
}

export function PetSprite({ pet, state, pointerMood, onClick, onDragStart, onDragMove, onDragEnd }: PetSpriteProps) {
  const startPointRef = useRef<{ x: number; y: number } | undefined>(undefined);
  const lastPointRef = useRef<{ x: number; y: number } | undefined>(undefined);
  const movedRef = useRef(false);
  const actionKey = state === "dragging" || state === "paused" ? "idle" : state;
  const assetPath = pet.actions[actionKey] ?? pet.actions.idle;
  const looking = pointerMood.near && state === "idle";
  const lookDirection = useMemo(() => {
    if (!looking) {
      return "front";
    }

    const radians = (pointerMood.angleDeg * Math.PI) / 180;
    const x = Math.cos(radians);
    const y = Math.sin(radians);

    if (Math.abs(x) > Math.abs(y)) {
      return x > 0 ? "right" : "left";
    }

    return y > 0 ? "down" : "up";
  }, [looking, pointerMood.angleDeg]);
  const displayAssetPath =
    actionKey === "idle" ? assetPath.replace(/idle\.png$/, `idle-${lookDirection}.png`) : assetPath;

  function handlePointerDown(event: PointerEvent<HTMLButtonElement>): void {
    event.currentTarget.setPointerCapture(event.pointerId);
    startPointRef.current = { x: event.screenX, y: event.screenY };
    lastPointRef.current = { x: event.screenX, y: event.screenY };
    movedRef.current = false;
  }

  function handlePointerMove(event: PointerEvent<HTMLButtonElement>): void {
    const startPoint = startPointRef.current;
    const lastPoint = lastPointRef.current;
    if (!startPoint || !lastPoint) {
      return;
    }

    const totalDeltaX = event.screenX - startPoint.x;
    const totalDeltaY = event.screenY - startPoint.y;
    const hasDragged = Math.hypot(totalDeltaX, totalDeltaY) >= 8;

    if (!movedRef.current && hasDragged) {
      movedRef.current = true;
      onDragStart();
    }

    if (movedRef.current && (Math.abs(event.screenX - lastPoint.x) > 1 || Math.abs(event.screenY - lastPoint.y) > 1)) {
      onDragMove();
      lastPointRef.current = { x: event.screenX, y: event.screenY };
    }
  }

  function handlePointerUp(event: PointerEvent<HTMLButtonElement>): void {
    event.currentTarget.releasePointerCapture(event.pointerId);
    startPointRef.current = undefined;
    lastPointRef.current = undefined;
    if (movedRef.current) {
      onDragEnd();
    } else {
      onClick();
    }
  }

  return (
    <button
      className={`pet pet--${pet.id} pet--${state}`}
      data-looking={looking ? "true" : "false"}
      data-look-direction={lookDirection}
      aria-label={`${pet.name} ${state}`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
    >
      <span className="pet__stage">
        <img className="pet__image" src={resolveAssetPath(displayAssetPath)} alt={pet.name} draggable={false} />
      </span>
    </button>
  );
}
