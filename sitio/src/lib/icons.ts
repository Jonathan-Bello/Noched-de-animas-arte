// Pictogramas vigentes de las cartas (iconos/cartas/manifest.json), por grupo.
import manifest from "@repo/iconos/cartas/manifest.json";
import { ICON_GROUPS } from "@data/icons";

export const iconGroups = ICON_GROUPS.map((group) => ({
  ...group,
  icons: manifest.iconos.filter(({ grupo }) => grupo === group.key),
}));
export type IconGroupWithIcons = (typeof iconGroups)[number];
