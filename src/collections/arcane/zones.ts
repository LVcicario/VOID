import type { ZoneDefinition } from "../types";
import { arcanePieces } from "./pieces";

export const arcaneZones: ZoneDefinition[] = [
  {
    slug: "zone-nord",
    name: "Nord",
    description:
      "La zone superieure. Shards de verre suspendus dans un vide lumineux. Les pieces lourdes — manteaux, vestes — flottent ici.",
    position: [0, 4, -8],
    cameraEntry: {
      position: [0, 4, 2],
      lookAt: [0, 4, -8],
    },
    ambientColor: "#C026D3",
    soundProfile: "crystalline-high",
    pieces: arcanePieces.zoneNord,
  },
  {
    slug: "zone-eclat",
    name: "Eclat",
    description:
      "Le centre. Fragments qui pulsent. L'espace ou la lumiere se brise. Pantalons, pieces structurelles.",
    position: [0, 0, -12],
    cameraEntry: {
      position: [0, 0, -2],
      lookAt: [0, 0, -12],
    },
    ambientColor: "#7C3AED",
    soundProfile: "resonant-mid",
    pieces: arcanePieces.zoneEclat,
  },
  {
    slug: "zone-abime",
    name: "Abime",
    description:
      "Les profondeurs. Presque pas de lumiere. Les pieces les plus exclusives sont ici — dont le Gant Spectre, invisible.",
    position: [0, -5, -18],
    cameraEntry: {
      position: [0, -3, -8],
      lookAt: [0, -5, -18],
    },
    ambientColor: "#3B0764",
    soundProfile: "deep-drone",
    pieces: arcanePieces.zoneAbime,
  },
];
