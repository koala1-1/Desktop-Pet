import { Menu, Tray, app, nativeImage } from "electron";
import type { TrayCommand } from "../shared/types";

const iconSvg = `
<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">
  <rect width="32" height="32" rx="7" fill="#2f3437"/>
  <circle cx="12" cy="15" r="7" fill="#f3f1e8"/>
  <circle cx="21" cy="16" r="7" fill="#a8a29a"/>
  <circle cx="10" cy="14" r="1.6" fill="#111"/>
  <circle cx="22" cy="15" r="1.6" fill="#111"/>
  <path d="M6 9 8 3l4 5M18 10l3-6 3 7" fill="#f3f1e8"/>
</svg>`;

const labels = {
  show: "\u663e\u793a\u53d1\u8d22",
  hide: "\u9690\u85cf",
  feed: "\u5582\u98df",
  recall: "\u53eb\u56de\u6765",
  pause: "\u6682\u505c\u6d3b\u52a8",
  resume: "\u6062\u590d\u6d3b\u52a8",
  quit: "\u9000\u51fa",
  tooltip: "\u53d1\u8d22"
};

export function createAppTray(dispatch: (command: TrayCommand) => void): Tray {
  const icon = nativeImage.createFromDataURL(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(iconSvg)}`);
  const tray = new Tray(icon);

  const menu = Menu.buildFromTemplate([
    { label: labels.show, click: () => dispatch("show") },
    { label: labels.hide, click: () => dispatch("hide") },
    { type: "separator" },
    { label: labels.feed, click: () => dispatch("feed") },
    { label: labels.recall, click: () => dispatch("recall") },
    { type: "separator" },
    { label: labels.pause, click: () => dispatch("pause") },
    { label: labels.resume, click: () => dispatch("resume") },
    { type: "separator" },
    { label: labels.quit, click: () => dispatch("quit") }
  ]);

  tray.setToolTip(labels.tooltip);
  tray.setContextMenu(menu);
  tray.on("double-click", () => dispatch("show"));
  app.setAppUserModelId("desktop-cat-pet");

  return tray;
}
