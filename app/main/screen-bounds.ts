import { screen } from "electron";
import type { Point } from "../shared/types";

export function clampPointToVisibleArea(point: Point, width: number, height: number, safeMargin: number): Point {
  const displays = screen.getAllDisplays();
  const targetDisplay =
    screen.getDisplayNearestPoint(point) ?? displays[0] ?? screen.getPrimaryDisplay();
  const area = targetDisplay.workArea;

  const minX = area.x + safeMargin;
  const minY = area.y + safeMargin;
  const maxX = area.x + area.width - width - safeMargin;
  const maxY = area.y + area.height - height - safeMargin;

  return {
    x: Math.round(Math.min(Math.max(point.x, minX), Math.max(minX, maxX))),
    y: Math.round(Math.min(Math.max(point.y, minY), Math.max(minY, maxY)))
  };
}

export function recallPositions(size: number, safeMargin: number): Record<string, Point> {
  const area = screen.getPrimaryDisplay().workArea;
  const y = area.y + area.height - size - safeMargin;

  return {
    facai: { x: area.x + safeMargin + 40, y },
    fugui: { x: area.x + safeMargin + size + 90, y }
  };
}
