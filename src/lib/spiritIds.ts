import { SPIRIT_IDS } from '../data/spirits';

const BASE_SPIRIT_IDS = new Set<string>(SPIRIT_IDS);
const CUSTOM_SPIRIT_ID_PATTERN = /^custom:[A-Za-z0-9_-]{1,64}$/;

export function isCustomSpiritId(value: string): boolean {
  return CUSTOM_SPIRIT_ID_PATTERN.test(value);
}

export function isValidSpiritLikeId(value: string): boolean {
  return BASE_SPIRIT_IDS.has(value) || isCustomSpiritId(value);
}
