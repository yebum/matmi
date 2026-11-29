import type { Allergen, FoodSensitivityProfile } from '../personalization';

export type CatalogFood = {
  id: string; name: string; nativeName?: string; country: string; category: string;
  aliases: string[]; subtitle: string; description: string;
  tasteTags: string[]; textureTags: string[]; ingredients: string[];
  traits: string[]; cautions: string[]; comparisons: Record<string, string>;
  sensoryProfile: FoodSensitivityProfile; commonAllergens: Allergen[];
  /** True when a real GLB scan exists at /models/<id>.glb. */
  hasModel?: boolean;
  model3d?: string; model3dIOS?: string;
};
