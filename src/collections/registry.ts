import type { CollectionDefinition } from "./types";
import { arcaneCollection } from "./arcane";

/** All registered collections */
export const collections: CollectionDefinition[] = [arcaneCollection];

/** Get a collection by slug */
export function getCollection(
  slug: string,
): CollectionDefinition | undefined {
  return collections.find((c) => c.slug === slug);
}

/** Get the currently active collection */
export function getActiveCollection(): CollectionDefinition | undefined {
  return collections.find((c) => c.isActive);
}
