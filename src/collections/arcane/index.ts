import type { CollectionDefinition } from "../types";
import { arcaneZones } from "./zones";
import { arcaneTheme } from "./theme";

export const arcaneCollection: CollectionDefinition = {
  slug: "arcane",
  name: "ARCANE",
  tagline: "Le verre se souvient de tout.",
  description:
    "Une bibliotheque infinie de verre brise. Chaque shard reflète une piece. Approchez-vous d'un fragment — il grossit, devient la piece. Reculez — le monde revient.",
  theme: arcaneTheme,
  zones: arcaneZones,
  worldClass: "ArcaneWorld",
  manifesto: [
    "Ce qui couvre le corps devrait raconter le monde.",
    "Le verre se souvient de tout.",
    "Chaque fragment est une porte.",
  ],
  isActive: true,
};
