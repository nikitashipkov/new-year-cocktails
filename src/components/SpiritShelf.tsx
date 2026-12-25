import { Check, Wine } from 'lucide-react';
import type { CSSProperties } from 'react';
import { SPIRITS } from '../data/spirits';
import { calculateAlcohol, formatLiters, formatMl, pluralRu } from '../lib/calculators';
import type { Inventory, Recipe, SpiritId } from '../types';
import { BottleArt } from './BottleArt';
import { LikeButton } from './LikeButton';

interface SpiritShelfProps {
  inventory: Inventory;
  recipes: Recipe[];
  likedSpirits: SpiritId[];
  spiritLikes: Record<SpiritId, number>;
  onToggleSpirit: (id: SpiritId) => void;
}

export function SpiritShelf({
  inventory,
  recipes,
  likedSpirits,
  spiritLikes,
  onToggleSpirit,
}: SpiritShelfProps) {
  const totalMl = SPIRITS.reduce(
    (sum, spirit) => sum + inventory[spirit.id].bottles * inventory[spirit.id].volumeMl,
    0,
  );
  const totals = calculateAlcohol({
    guests: 1,
    cocktailsPerPerson: 1,
    basePourMl: 50,
    iceStyle: 'standard',
    chillBottles: true,
    inventory,
  });

  return (
    <section className="section shelf-section" id="shelf">
      <div className="container">
        <div className="section-heading shelf-heading">
          <div>
            <div className="eyebrow">
              <span className="eyebrow__line" aria-hidden="true" />
              01 · Наша полка
            </div>
            <h2>
              Четыре бутылки — <em>{recipes.length} поводов</em>
            </h2>
          </div>
          <div className="shelf-heading__aside">
            <p>
              Запас из переписки: две бутылки текилы, бутылка джина, Ягермейстер и литр водки
              «Ортодокс». Объёмы можно уточнить в калькуляторе ниже.
            </p>
            <div className="shelf-total">
              <Wine size={16} aria-hidden="true" />
              <span>
                <b>{formatLiters(totalMl, 1)}</b> в бутылках ·{' '}
                <b>{formatMl(totals.totalPureMl)}</b> чистого спирта
              </span>
            </div>
          </div>
        </div>

        <div className="spirit-grid">
          {SPIRITS.map((spirit, index) => {
            const item = inventory[spirit.id];
            const bottleTotalMl = item.bottles * item.volumeMl;
            const recipeCount = recipes.filter((recipe) =>
              recipe.matchedSpirits.includes(spirit.id),
            ).length;
            const liked = likedSpirits.includes(spirit.id);
            const likeCount = spiritLikes[spirit.id] ?? 0;

            return (
              <article
                key={spirit.id}
                className={`spirit-card spirit-card--${spirit.id}${liked ? ' is-liked' : ''}`}
                style={{ '--spirit-accent': spirit.accent } as CSSProperties}
              >
                <div className="spirit-card__head">
                  <div className="spirit-card__number">0{index + 1}</div>
                  <BottleArt spiritId={spirit.id} />
                  <div className="spirit-card__title">
                    <span className="spirit-card__subname">{spirit.subname}</span>
                    <h3>{spirit.name}</h3>
                    <div className="spirit-card__volume">
                      {item.bottles > 0
                        ? `${item.bottles} бут. × ${formatLiters(item.volumeMl, 2)} = ${formatMl(bottleTotalMl)}`
                        : 'Нет в запасе'}
                    </div>
                  </div>
                </div>

                <p className="spirit-card__description">{spirit.description}</p>
                <p className="spirit-card__note">{spirit.note}</p>

                <div className="spirit-card__footer">
                  <span className="spirit-card__recipes">
                    <Check size={14} strokeWidth={2.4} aria-hidden="true" />
                    {recipeCount > 0
                      ? `${recipeCount} ${pluralRu(recipeCount, 'рецепт', 'рецепта', 'рецептов')} IBA`
                      : '0 рецептов IBA'}
                  </span>
                  <LikeButton
                    active={liked}
                    count={likeCount}
                    onToggle={() => onToggleSpirit(spirit.id)}
                    label={
                      liked
                        ? `Убрать лайк с напитка ${spirit.name}`
                        : `Поставить лайк напитку ${spirit.name}`
                    }
                  />
                </div>
              </article>
            );
          })}
        </div>

        <p className="shelf-footnote">
          <b>Честно про Ягермейстер:</b> в официальном каталоге IBA действительно нет коктейлей с
          ним — проверено по всем 102 рецептам. На сайте он остаётся в полке и в расчётах: пьётся
          шотом или с тоником и льдом.
        </p>
      </div>
    </section>
  );
}
