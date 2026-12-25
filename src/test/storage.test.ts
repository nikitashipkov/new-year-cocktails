import { describe, expect, it } from 'vitest';
import {
  STORAGE_KEYS,
  decodeVote,
  encodeVote,
  loadPartySettings,
  loadProfiles,
  mergeVoteIntoProfiles,
  normalizeName,
  profileKeyForName,
  saveJson,
} from '../lib/storage';
import type { Profile, SpiritId } from '../types';

function encodeJson(value: unknown): string {
  const bytes = new TextEncoder().encode(JSON.stringify(value));
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

describe('Профили и голоса', () => {
  it('нормализует имя и строит стабильный ключ', () => {
    expect(normalizeName('  Аня   Петрова  ')).toBe('Аня Петрова');
    expect(normalizeName('а'.repeat(60))).toHaveLength(40);
    expect(profileKeyForName(' Аня ')).toBe(profileKeyForName('аня'));
    expect(profileKeyForName('')).toBe('__guest__');
  });

  it('кодирует и декодирует выбор с кириллическим именем', () => {
    const profile: Profile = {
      name: 'Аня',
      likedRecipes: ['black-russian', 'margarita'],
      likedSpirits: ['tequila', 'vodka'],
    };
    const encoded = encodeVote(profile);
    expect(encoded).toMatch(/^[A-Za-z0-9_-]+$/);
    const decoded = decodeVote(
      encoded,
      new Set(['black-russian', 'margarita', 'negroni']),
    );
    expect(decoded).toEqual({
      v: 1,
      n: 'Аня',
      r: ['black-russian', 'margarita'],
      s: ['tequila', 'vodka'],
    });
  });

  it('отфильтровывает чужие id и отклоняет мусор', () => {
    const encoded = encodeJson({
      v: 1,
      n: '  Игорь ',
      r: ['black-russian', 'not-a-recipe', 42],
      s: ['gin', 'whisky', null],
    });
    expect(decodeVote(encoded, new Set(['black-russian']))).toEqual({
      v: 1,
      n: 'Игорь',
      r: ['black-russian'],
      s: ['gin'],
    });
    expect(decodeVote('не-base64', new Set())).toBeNull();
    expect(decodeVote('', new Set())).toBeNull();
    expect(decodeVote('a'.repeat(7000), new Set())).toBeNull();
    const wrongVersion = encodeJson({ v: 2, n: 'Аня', r: [], s: [] });
    expect(decodeVote(wrongVersion, new Set())).toBeNull();
  });

  it('объединяет присланный выбор с существующим профилем', () => {
    const profiles: Record<string, Profile> = {
      'name:аня': {
        name: 'Аня',
        likedRecipes: ['black-russian'],
        likedSpirits: ['vodka'] as SpiritId[],
      },
    };
    const merged = mergeVoteIntoProfiles(profiles, {
      v: 1,
      n: 'аня',
      r: ['margarita', 'black-russian'],
      s: ['tequila', 'vodka'],
    });
    expect(merged.key).toBe('name:аня');
    expect(merged.displayName).toBe('аня');
    expect(merged.profiles['name:аня'].likedRecipes).toEqual(['black-russian', 'margarita']);
    expect(merged.profiles['name:аня'].likedSpirits).toEqual(['vodka', 'tequila']);
    expect(profiles['name:аня'].likedRecipes).toEqual(['black-russian']);
  });

  it('принимает лайки добавленных пользователем напитков', () => {
    saveJson(STORAGE_KEYS.profiles, {
      'name:аня': {
        name: 'Аня',
        likedRecipes: [],
        likedSpirits: ['vodka', 'custom:rum-1', 'not-a-spirit'],
      },
    });
    expect(loadProfiles()['name:аня'].likedSpirits).toEqual(['vodka', 'custom:rum-1']);
  });
});

describe('Сохранённые настройки вечеринки', () => {
  it('возвращает значения по умолчанию при пустом или битом хранилище', () => {
    const defaults = loadPartySettings();
    expect(defaults.guests).toBe(6);
    expect(defaults.inventory.vodka.volumeMl).toBe(1000);
    window.localStorage.setItem(STORAGE_KEYS.party, '{broken');
    expect(loadPartySettings().guests).toBe(6);
    saveJson(STORAGE_KEYS.party, { guests: 'много', inventory: { gin: { bottles: -5 } } });
    const sanitized = loadPartySettings();
    expect(sanitized.guests).toBe(6);
    expect(sanitized.inventory.gin.bottles).toBe(0);
    expect(sanitized.inventory.tequila.bottles).toBe(2);
  });

  it('ограничивает экстремальные значения допустимыми диапазонами', () => {
    saveJson(STORAGE_KEYS.party, {
      guests: 999,
      cocktailsPerPerson: -4,
      basePourMl: 999,
      iceStyle: 'diamond',
      chillBottles: 'да',
      inventory: {
        tequila: { bottles: 99, volumeMl: 99999, abv: 300 },
        gin: { bottles: -99, volumeMl: 1, abv: -10 },
      },
    });
    const settings = loadPartySettings();
    expect(settings.guests).toBe(30);
    expect(settings.cocktailsPerPerson).toBe(0);
    expect(settings.basePourMl).toBe(100);
    expect(settings.iceStyle).toBe('standard');
    expect(settings.chillBottles).toBe(true);
    expect(settings.inventory.tequila).toEqual({ bottles: 20, volumeMl: 2000, abv: 70 });
    expect(settings.inventory.gin).toEqual({ bottles: 0, volumeMl: 100, abv: 1 });
  });

  it('очищает и ограничивает добавленные пользователем бутылки', () => {
    saveJson(STORAGE_KEYS.party, {
      customSpirits: [
        { id: 'custom:rum-1', name: '  Белый   ром ', bottles: 2, volumeMl: 500, abv: 40 },
        { id: 'плохой id', name: 'Виски', bottles: 99, volumeMl: 99999, abv: 300 },
        { id: 'custom:rum-1', name: 'Дубль', bottles: 1, volumeMl: 700, abv: 40 },
        { id: 'custom:empty', name: '   ', bottles: 1, volumeMl: 700, abv: 40 },
        null,
      ],
    });
    const custom = loadPartySettings().customSpirits;
    expect(custom).toHaveLength(2);
    expect(custom[0]).toEqual({
      id: 'custom:rum-1',
      name: 'Белый ром',
      bottles: 2,
      volumeMl: 500,
      abv: 40,
    });
    expect(custom[1].id).toMatch(/^custom:/);
    expect(custom[1]).toMatchObject({ name: 'Виски', bottles: 20, volumeMl: 2000, abv: 80 });
  });
});
