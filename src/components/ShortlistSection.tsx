import { ArrowUpRight, Martini, Scale } from 'lucide-react';
import { useState } from 'react';
import type { CSSProperties } from 'react';
import { RECIPE_BY_ID } from '../data/recipes';
import { SHORTLIST_BOTTLES, SHORTLIST_ITEMS } from '../data/shortlist';
import type { ShortlistItem } from '../data/shortlist';
import { formatNumber } from '../lib/calculators';
import type { Recipe } from '../types';
import { ShortlistShopping } from './ShortlistShopping';

interface ShortlistSectionProps {
  checkedShopping: string[];
  onToggleShopping: (id: string) => void;
  onResetShopping: () => void;
  onOpenRecipe: (recipe: Recipe) => void;
}

interface ShortlistCardProps {
  item: ShortlistItem;
  onOpenRecipe: (recipe: Recipe) => void;
}

function ShortlistCard({ item, onOpenRecipe }: ShortlistCardProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const recipe = item.recipeId ? RECIPE_BY_ID[item.recipeId] : undefined;
  const image = recipe?.image ?? item.image;
  const imageFocus = item.imageFocus ?? recipe?.imageFocus;
  const showImage = Boolean(image) && !imageFailed;

  return (
    <article className={`shortlist-card shortlist-card--${item.role}`}>
      <div className="shortlist-card__media">
        {showImage ? (
          <img
            src={image}
            alt={`Коктейль ${item.nameRu}`}
            style={imageFocus ? { objectPosition: imageFocus } : undefined}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <div className="shortlist-card__fallback" aria-hidden="true">
            <Martini size={34} strokeWidth={1.4} />
          </div>
        )}
        <span className="shortlist-card__role">{item.roleLabel}</span>
        <span className="shortlist-card__servings">
          {item.servings} {item.role === 'shot' ? 'шотов' : 'порций'}
        </span>
      </div>
      <div className="shortlist-card__body">
        <h3>{item.nameRu}</h3>
        <ul className="shortlist-card__composition">
          {item.composition.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
        <p className="shortlist-card__batch">{item.batch}</p>
        {recipe ? (
          <button
            type="button"
            className="text-button shortlist-card__link"
            onClick={() => onOpenRecipe(recipe)}
            aria-label={`Открыть рецепт из шорт-листа «${item.nameRu}»`}
          >
            Рецепт и способ приготовления
            <ArrowUpRight size={14} aria-hidden="true" />
          </button>
        ) : (
          <p className="shortlist-card__note">{item.note}</p>
        )}
      </div>
    </article>
  );
}

export function ShortlistSection({
  checkedShopping,
  onToggleShopping,
  onResetShopping,
  onOpenRecipe,
}: ShortlistSectionProps) {
  const totalServings = SHORTLIST_ITEMS.reduce((sum, item) => sum + item.servings, 0);
  const longServings = SHORTLIST_ITEMS.filter(
    (item) => item.role === 'fruity' || item.role === 'spiced',
  ).reduce((sum, item) => sum + item.servings, 0);
  const negroniItem = SHORTLIST_ITEMS.find((item) => item.id === 'shortlist-negroni');
  const negroniServings = negroniItem?.servings ?? 0;
  const shotServings = SHORTLIST_ITEMS.filter((item) => item.role === 'shot').reduce(
    (sum, item) => sum + item.servings,
    0,
  );
  const usedTotal = SHORTLIST_BOTTLES.reduce((sum, bottle) => sum + bottle.usedMl, 0);
  const stockTotal = SHORTLIST_BOTTLES.reduce((sum, bottle) => sum + bottle.totalMl, 0);
  const buyTotal = SHORTLIST_BOTTLES.filter((bottle) => bottle.source === 'buy').reduce(
    (sum, bottle) => sum + bottle.totalMl,
    0,
  );

  return (
    <section className="section shortlist-section" id="shortlist">
      <div className="container">
        <div className="section-heading shortlist-heading">
          <div>
            <div className="eyebrow">
              <span className="eyebrow__line" aria-hidden="true" />
              02 · Шорт-лист вечеринки
            </div>
            <h2>
              Наш <em>шорт-лист</em>
            </h2>
            <p>
              Готовый набор под всю полку: четыре лонга, Негрони для ценителей и два шота.
              Алкоголь докупаем только на Негрони: Кампари и красный сладкий вермут. Остальные
              рецепты открываются в карточках, а виски-кола — простой микс без карточки IBA.
            </p>
          </div>
          <div className="shortlist-summary" aria-label="Коротко о шорт-листе">
            <div className="shortlist-stat">
              <b>{totalServings}</b>
              <span>порций всего</span>
            </div>
            <div className="shortlist-stat">
              <b>{longServings}</b>
              <span>лонгов</span>
            </div>
            <div className="shortlist-stat">
              <b>{negroniServings}</b>
              <span>Негрони для ценителей</span>
            </div>
            <div className="shortlist-stat">
              <b>{shotServings}</b>
              <span>шотов</span>
            </div>
          </div>
        </div>

        <div className="shortlist-grid">
          {SHORTLIST_ITEMS.map((item) => (
            <ShortlistCard key={item.id} item={item} onOpenRecipe={onOpenRecipe} />
          ))}
        </div>

        <div className="shortlist-balance panel">
          <div className="shortlist-balance__head">
            <span className="panel-icon panel-icon--amber" aria-hidden="true">
              <Scale size={22} strokeWidth={1.8} />
            </span>
            <div>
              <span className="calc-card__kicker">Баланс бутылок</span>
              <h3>Куда уходит весь алкоголь</h3>
              <p>
                Полка и покупка к Негрони сходятся почти без остатка. Бутылки Кампари и
                вермута считаем по 0,7 л — если взять литровые, останется больше.
              </p>
            </div>
          </div>
          <ul className="balance-list">
            {SHORTLIST_BOTTLES.map((bottle) => {
              const leftover = bottle.totalMl - bottle.usedMl;
              const percent = Math.min(100, (bottle.usedMl / bottle.totalMl) * 100);
              return (
                <li
                  key={bottle.id}
                  className={`balance-item${bottle.source === 'buy' ? ' is-buy' : ''}`}
                >
                  <div className="balance-item__top">
                    <b>{bottle.name}</b>
                    <span className="balance-item__badge">
                      {bottle.source === 'buy' ? 'купить' : 'из запаса'}
                    </span>
                  </div>
                  <div className="balance-item__bar" aria-hidden="true">
                    <span style={{ width: `${percent}%` } as CSSProperties} />
                  </div>
                  <div className="balance-item__meta">
                    <span>
                      {formatNumber(bottle.usedMl)} из {formatNumber(bottle.totalMl)} мл
                    </span>
                    <span>остаток {formatNumber(leftover)} мл</span>
                  </div>
                  <small>{bottle.breakdown}</small>
                </li>
              );
            })}
          </ul>
          <p className="shortlist-balance__total">
            Итого в деле <b>{formatNumber(usedTotal)}</b> из {formatNumber(stockTotal)} мл
            (из них {formatNumber(buyTotal)} мл — покупка). Остаётся{' '}
            <b>{formatNumber(stockTotal - usedTotal)} мл</b>: по 10 мл джина, Кампари и
            вермута.
          </p>
        </div>

        <ShortlistShopping
          checked={checkedShopping}
          onToggle={onToggleShopping}
          onReset={onResetShopping}
        />
      </div>
    </section>
  );
}
