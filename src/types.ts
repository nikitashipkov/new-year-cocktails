export type SpiritId = 'tequila' | 'gin' | 'jager' | 'vodka';

export type GlassKey =
  | 'coupe'
  | 'rocks'
  | 'martini'
  | 'flute'
  | 'highball'
  | 'collins'
  | 'mule'
  | 'tumbler'
  | 'hurricane'
  | 'julep'
  | 'wine'
  | 'shot';

export interface RawRecipe {
  id: string;
  name: string;
  category: string;
  image: string;
  /** Точка фокусировки кадрирования фото в карточке (CSS object-position). */
  imageFocus?: string;
  sourceUrl: string;
  ingredients: string[];
  method: string[];
  garnish: string[];
  matchedSpirits: SpiritId[];
}

export interface RawRecipeFile {
  source: string;
  sourceName: string;
  extractedAt: string;
  filter: Array<{ id: SpiritId; label: string }>;
  totalOnSite: number;
  matchedCount: number;
  recipes: RawRecipe[];
}

export type Strength = 'крепкий' | 'средний' | 'лёгкий';

export interface RecipeMeta {
  nameRu: string;
  description: string;
  tags: string[];
  strength: Strength;
  glass: GlassKey;
  methodRu: string[];
  garnishRu?: string;
  extraAlcohol: string[];
}

export interface Recipe extends Omit<RawRecipe, 'method' | 'garnish'> {
  sourceType: 'iba' | 'author';
  requiredAlcoholKeys: string[];
  nameRu: string;
  description: string;
  tags: string[];
  strength: Strength;
  glass: GlassKey;
  methodRu: string[];
  garnishRu?: string;
  extraAlcohol: string[];
  pantryOnly: boolean;
  ingredientsRu: string[];
  methodOriginal: string[];
}

export interface Spirit {
  id: SpiritId;
  name: string;
  subname: string;
  shortName: string;
  accent: string;
  accentSoft: string;
  description: string;
  note: string;
  defaultBottles: number;
  defaultVolumeMl: number;
  defaultAbv: number;
  iibaLabels: string[];
}

export interface InventoryItem {
  bottles: number;
  volumeMl: number;
  abv: number;
}

export type Inventory = Record<SpiritId, InventoryItem>;

export interface CustomSpirit {
  id: string;
  name: string;
  bottles: number;
  volumeMl: number;
  abv: number;
}

export interface CustomSpiritInput {
  name: string;
  bottles: number;
  volumeMl: number;
  abv: number;
}

export type IceStyle = 'large' | 'standard' | 'crushed';

export interface PartySettings {
  guests: number;
  cocktailsPerPerson: number;
  basePourMl: number;
  iceStyle: IceStyle;
  chillBottles: boolean;
  inventory: Inventory;
  customSpirits: CustomSpirit[];
}

export interface Profile {
  name: string;
  likedRecipes: string[];
  likedSpirits: string[];
}

export type Profiles = Record<string, Profile>;

export type LikeKind = 'recipe' | 'spirit';

export interface CloudLikeRow {
  userId: string;
  displayName: string;
  kind: LikeKind;
  itemId: string;
  createdAt?: string;
}

export type CloudStatus = 'disabled' | 'connecting' | 'syncing' | 'online' | 'offline';

export type Theme = 'dark' | 'light';
