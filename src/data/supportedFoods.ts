import type { CatalogFood } from './catalog/types';
import { koreanFoods } from './catalog/korea';
import { vietnameseFoods } from './catalog/vietnam';
import { thaiFoods } from './catalog/thailand';
import { indonesianFoods } from './catalog/indonesia';
import { hungarianFoods } from './catalog/hungary';
import { wikidataAliases } from './catalog/aliases.generated';

export type SupportedFood = CatalogFood & { wikidata?: string };

// 60 dishes from the five participating food cultures. Hand-written aliases are merged with
// multilingual names pulled from Wikidata (CC0) by scripts/build-aliases.cjs.
export const supportedFoods: SupportedFood[] = [...koreanFoods, ...vietnameseFoods, ...thaiFoods, ...indonesianFoods, ...hungarianFoods].map(food => {
  const extra = wikidataAliases[food.id];
  return extra ? { ...food, wikidata: extra.qid, aliases: [...new Set([...food.aliases, ...extra.names])] } : food;
});

const byId = new Map(supportedFoods.map(food => [food.id, food]));
export const getSupportedFood = (id: string | undefined) => (id ? byId.get(id) : undefined);
