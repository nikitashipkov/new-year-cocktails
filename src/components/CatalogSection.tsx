import {
  Heart,
  RotateCcw,
  Search,
  Share2,
  SlidersHorizontal,
  Wine,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { ALL_RECIPE_IDS } from '../data/recipes';
import { SPIRITS } from '../data/spirits';
import { pluralRu } from '../lib/calculators';
import type { ShoppingListItem } from '../lib/shoppingList';
import type { CloudStatus, Profiles, Recipe, SpiritId } from '../types';
import { RecipeCard } from './RecipeCard';
import { ShoppingList } from './ShoppingList';

type SpiritFilter = SpiritId | 'all';
type SortMode = 'pantry' | 'alpha' | 'likes';

interface CatalogSectionProps {
  recipes: Recipe[];
  lockedShotCount: number;
  profiles: Profiles;
  activeProfileKey: string;
  recipeLikeCounts: Map<string, number>;
  recipeLikers: Map<string, string[]>;
  cloudEnabled: boolean;
  cloudStatus: CloudStatus;
  onToggleRecipe: (id: string) => void;
  onOpenRecipe: (recipe: Recipe) => void;
  onOpenProfile: () => void;
  onShareVote: () => void;
  shoppingItems: ShoppingListItem[];
}

function normalizeSearch(value: string): string {
  return value.normalize('NFC').toLocaleLowerCase('ru-RU').replace(/ё/g, 'е');
}

export function CatalogSection({
  recipes,
  lockedShotCount,
  profiles,
  activeProfileKey,
  recipeLikeCounts,
  recipeLikers,
  cloudEnabled,
  cloudStatus,
  onToggleRecipe,
  onOpenRecipe,
  onOpenProfile,
  onShareVote,
  shoppingItems,
}: CatalogSectionProps) {
  const [query, setQuery] = useState('');
  const [spiritFilter, setSpiritFilter] = useState<SpiritFilter>('all');
  const [onlyPantry, setOnlyPantry] = useState(false);
  const [onlyLiked, setOnlyLiked] = useState(false);
  const [onlyShots, setOnlyShots] = useState(false);
  const [sortMode, setSortMode] = useState<SortMode>('pantry');

  const activeProfile = profiles[activeProfileKey];
  const ibaCount = useMemo(
    () => recipes.filter((recipe) => recipe.sourceType === 'iba').length,
    [recipes],
  );
  const authorCount = useMemo(
    () => recipes.filter((recipe) => recipe.sourceType === 'author').length,
    [recipes],
  );
  const shotCount = useMemo(
    () => recipes.filter((recipe) => recipe.glass === 'shot').length,
    [recipes],
  );
  const authorCocktailCount = Math.max(0, authorCount - shotCount);
  const pantryCount = useMemo(
    () => recipes.filter((recipe) => recipe.pantryOnly).length,
    [recipes],
  );
  const myLikes = useMemo(
    () => new Set(activeProfile?.likedRecipes ?? []),
    [activeProfile?.likedRecipes],
  );
  const likedRecipeCount = useMemo(
    () =>
      [...recipeLikeCounts].filter(
        ([id, count]) => count > 0 && ALL_RECIPE_IDS.has(id),
      ).length,
    [recipeLikeCounts],
  );

  const spiritCounts = useMemo(() => {
    const counts: Record<SpiritId, number> = { tequila: 0, gin: 0, jager: 0, vodka: 0 };
    for (const recipe of recipes) {
      for (const id of recipe.matchedSpirits) counts[id] += 1;
    }
    return counts;
  }, [recipes]);

  const filtered = useMemo(() => {
    const needle = normalizeSearch(query.trim());
    const list = recipes.filter((recipe) => {
      if (spiritFilter !== 'all' && !recipe.matchedSpirits.includes(spiritFilter)) return false;
      if (onlyPantry && !recipe.pantryOnly) return false;
      if (onlyLiked && !myLikes.has(recipe.id)) return false;
      if (onlyShots && recipe.glass !== 'shot') return false;
      if (!needle) return true;
      const haystack = normalizeSearch(
        [
          recipe.nameRu,
          recipe.name,
          recipe.description,
          recipe.category,
          recipe.tags.join(' '),
          recipe.ingredientsRu.join(' '),
          recipe.ingredients.join(' '),
        ].join(' '),
      );
      return haystack.includes(needle);
    });

    return [...list].sort((a, b) => {
      if (sortMode === 'likes') {
        const diff = (recipeLikeCounts.get(b.id) ?? 0) - (recipeLikeCounts.get(a.id) ?? 0);
        if (diff !== 0) return diff;
      } else if (sortMode === 'pantry') {
        const diff = Number(b.pantryOnly) - Number(a.pantryOnly);
        if (diff !== 0) return diff;
      }
      return a.nameRu.localeCompare(b.nameRu, 'ru');
    });
  }, [
    onlyLiked,
    onlyPantry,
    onlyShots,
    query,
    recipes,
    sortMode,
    spiritFilter,
    myLikes,
    recipeLikeCounts,
  ]);

  const hasActiveFilters =
    query.trim() !== '' ||
    spiritFilter !== 'all' ||
    onlyPantry ||
    onlyLiked ||
    onlyShots ||
    sortMode !== 'pantry';
  const myRecipeLikes = activeProfile?.likedRecipes.length ?? 0;
  const mySpiritLikes = activeProfile?.likedSpirits.length ?? 0;
  const myVotesTotal = myRecipeLikes + mySpiritLikes;
  const showVoteStrip = Boolean(myVotesTotal > 0 || (activeProfile && activeProfile.name !== 'Гость'));
  const syncSuffix =
    !cloudEnabled
      ? ''
      : cloudStatus === 'online'
        ? ' · видно всем друзьям'
        : cloudStatus === 'offline'
          ? ' · отправим, когда появится связь'
          : ' · синхронизация…';

  const resetFilters = () => {
    setQuery('');
    setSpiritFilter('all');
    setOnlyPantry(false);
    setOnlyLiked(false);
    setOnlyShots(false);
    setSortMode('pantry');
  };

  const emptyCopy = (() => {
    if (onlyLiked) {
      return {
        title: 'В избранном пока пусто',
        text: 'Нажмите на сердечко у коктейля или напитка — он появится здесь и в вашем выборе.',
      };
    }
    return {
      title: 'Ничего не нашлось',
      text: 'Попробуйте другое название, ингредиент или сбросьте фильтры — в карте точно есть что выбрать.',
    };
  })();

  return (
    <section className="section catalog-section" id="catalog">
      <div className="container">
        <div className="section-heading">
          <div>
            <div className="eyebrow">
              <span className="eyebrow__line" aria-hidden="true" />
              03 · Коктейльная карта
            </div>
            <h2>
              Что <em>смешиваем?</em>
            </h2>
            <p>
              Открыто {ibaCount} из 102 рецептов IBA, {authorCocktailCount}{' '}
              {pluralRu(authorCocktailCount, 'авторский коктейль', 'авторских коктейля', 'авторских коктейлей')}{' '}
              и {shotCount} {pluralRu(shotCount, 'шот', 'шота', 'шотов')} — с Ягером, текилой,
              джином, водкой и не только. Чем больше алкоголя на полке, тем больше рецептов
              становится доступно. Нажмите на карточку, чтобы открыть состав и способ
              приготовления.{' '}
              {lockedShotCount > 0 ? (
                <>
                  Ещё {lockedShotCount} {pluralRu(lockedShotCount, 'шот', 'шота', 'шотов')}{' '}
                  {pluralRu(lockedShotCount, 'откроется', 'откроются', 'откроются')}, когда на
                  полке появится нужный алкоголь.
                </>
              ) : null}
            </p>
          </div>
          <div className="catalog-heading__badge" aria-label="Источник каталога">
            <span>IBA World · база 102</span>
            <b>{ibaCount} из 102</b>
            <small>рецептов открыто</small>
          </div>
        </div>

        {showVoteStrip ? (
          <div className="vote-strip">
            <div className="vote-strip__who">
              <span className="vote-strip__avatar" aria-hidden="true">
                {(activeProfile?.name ?? 'Г').charAt(0).toUpperCase()}
              </span>
              <div>
                <b>{activeProfile?.name ?? 'Гость'}</b>
                <span>
                  {myVotesTotal > 0
                    ? `${myRecipeLikes} ${pluralRu(myRecipeLikes, 'коктейль', 'коктейля', 'коктейлей')} · ${mySpiritLikes} ${pluralRu(mySpiritLikes, 'напиток', 'напитка', 'напитков')} в избранном${syncSuffix}`
                    : cloudEnabled
                      ? 'Поставьте лайк — его увидят все друзья'
                      : 'Поставьте лайки — ими можно поделиться'}
                </span>
              </div>
            </div>
            <div className="vote-strip__actions">
              <button
                type="button"
                className="button button--small button--soft"
                onClick={onShareVote}
                disabled={myVotesTotal === 0}
                title={
                  myVotesTotal === 0
                    ? 'Сначала поставьте хотя бы один лайк'
                    : 'Скопировать ссылку с вашим выбором'
                }
              >
                <Share2 size={15} aria-hidden="true" />
                Поделиться выбором
              </button>
              <button type="button" className="text-button" onClick={onOpenProfile}>
                Изменить имя
              </button>
            </div>
          </div>
        ) : null}

        <div className="catalog-controls">
          <div className="search-field">
            <Search size={19} aria-hidden="true" />
            <label htmlFor="catalog-search" className="sr-only">
              Поиск по коктейлям и ингредиентам
            </label>
            <input
              id="catalog-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Найти коктейль или ингредиент…"
              autoComplete="off"
            />
            {query ? (
              <button
                type="button"
                className="search-field__clear"
                onClick={() => setQuery('')}
                aria-label="Очистить поиск"
              >
                <X size={16} aria-hidden="true" />
              </button>
            ) : null}
          </div>

          <div className="catalog-controls__row">
            <div className="filter-chips" role="group" aria-label="Фильтр по алкоголю">
              <button
                type="button"
                className={`filter-chip${spiritFilter === 'all' && !onlyLiked && !onlyShots ? ' is-active' : ''}`}
                aria-pressed={spiritFilter === 'all' && !onlyLiked && !onlyShots}
                onClick={() => {
                  setSpiritFilter('all');
                  setOnlyLiked(false);
                  setOnlyShots(false);
                }}
              >
                Все
                <span>{recipes.length}</span>
              </button>
              <button
                type="button"
                className={`filter-chip filter-chip--shots${onlyShots ? ' is-active' : ''}`}
                aria-pressed={onlyShots}
                onClick={() => {
                  setOnlyShots((value) => !value);
                  setSpiritFilter('all');
                  setOnlyLiked(false);
                }}
              >
                <Wine size={14} aria-hidden="true" />
                Шоты
                <span>{shotCount}</span>
              </button>
              {SPIRITS.map((spirit) => (
                <button
                  key={spirit.id}
                  type="button"
                  className={`filter-chip${
                    spiritFilter === spirit.id && !onlyLiked && !onlyShots ? ' is-active' : ''
                  }`}
                  aria-pressed={spiritFilter === spirit.id && !onlyLiked && !onlyShots}
                  onClick={() => {
                    setSpiritFilter(spirit.id);
                    setOnlyLiked(false);
                    setOnlyShots(false);
                  }}
                >
                  <i
                    aria-hidden="true"
                    style={{ background: spirit.accent }}
                  />
                  {spirit.shortName}
                  <span>{spiritCounts[spirit.id]}</span>
                </button>
              ))}
              <button
                type="button"
                className={`filter-chip filter-chip--liked${onlyLiked ? ' is-active' : ''}`}
                aria-pressed={onlyLiked}
                onClick={() => {
                  setOnlyLiked((value) => !value);
                  if (!onlyLiked) {
                    setSpiritFilter('all');
                    setOnlyShots(false);
                  }
                }}
              >
                <Heart size={14} aria-hidden="true" fill={onlyLiked ? 'currentColor' : 'none'} />
                Избранное
                <span>{myRecipeLikes}</span>
              </button>
            </div>

            <div className="catalog-controls__tools">
              <button
                type="button"
                className={`toggle-chip${onlyPantry ? ' is-active' : ''}`}
                aria-pressed={onlyPantry}
                onClick={() => setOnlyPantry((value) => !value)}
              >
                <SlidersHorizontal size={15} aria-hidden="true" />
                Только из вашей полки
                <span>{pantryCount}</span>
              </button>

              <label className="sort-field">
                <span>Сортировка</span>
                <select
                  value={sortMode}
                  onChange={(event) => setSortMode(event.target.value as SortMode)}
                >
                  <option value="pantry">Сначала с полки</option>
                  <option value="alpha">По алфавиту</option>
                  <option value="likes">По лайкам</option>
                </select>
              </label>
            </div>
          </div>
        </div>

        <div className="results-bar">
          <p aria-live="polite">
            {filtered.length > 0 ? (
              <>
                Показано <b>{filtered.length}</b> из {recipes.length}
              </>
            ) : (
              'Ничего не найдено'
            )}
          </p>
          {hasActiveFilters ? (
            <button type="button" className="text-button" onClick={resetFilters}>
              <RotateCcw size={14} aria-hidden="true" />
              Сбросить фильтры
            </button>
          ) : null}
        </div>

        {filtered.length > 0 ? (
          <div className="recipe-grid">
            {filtered.map((recipe) => (
              <RecipeCard
                key={recipe.id}
                recipe={recipe}
                liked={myLikes.has(recipe.id)}
                likeCount={recipeLikeCounts.get(recipe.id) ?? 0}
                likers={recipeLikers.get(recipe.id) ?? []}
                onToggleLike={() => onToggleRecipe(recipe.id)}
                onOpen={() => onOpenRecipe(recipe)}
              />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <span className="empty-state__icon" aria-hidden="true">
              {spiritFilter === 'jager' ? <SlidersHorizontal size={30} /> : <Search size={30} />}
            </span>
            <h3>{emptyCopy.title}</h3>
            <p>{emptyCopy.text}</p>
            <button type="button" className="button button--gold" onClick={resetFilters}>
              Показать все коктейли
            </button>
          </div>
        )}

        <ShoppingList items={shoppingItems} likedRecipeCount={likedRecipeCount} />
      </div>
    </section>
  );
}
