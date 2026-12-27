import { ArrowUpRight, Martini } from 'lucide-react';
import { useState } from 'react';
import type { CSSProperties } from 'react';
import { GLASS_SHORT } from '../data/recipeMeta';
import { SPIRIT_BY_ID } from '../data/spirits';
import type { Recipe } from '../types';
import { LikerNames } from './LikerNames';
import { LikeButton } from './LikeButton';

interface RecipeCardProps {
  recipe: Recipe;
  liked: boolean;
  likeCount: number;
  likers: string[];
  onToggleLike: () => void;
  onOpen: () => void;
}

export function RecipeCard({
  recipe,
  liked,
  likeCount,
  likers,
  onToggleLike,
  onOpen,
}: RecipeCardProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const extraText = recipe.extraAlcohol.length
    ? `Докупить: ${recipe.extraAlcohol.slice(0, 2).join(' · ')}${
        recipe.extraAlcohol.length > 2 ? ` +${recipe.extraAlcohol.length - 2}` : ''
      }`
    : '';

  return (
    <article className={`recipe-card${liked ? ' is-liked' : ''}`}>
      <div className="recipe-card__media">
        {recipe.image && !imageFailed ? (
          <img
            src={recipe.image}
            alt={`Коктейль ${recipe.nameRu}`}
            style={recipe.imageFocus ? { objectPosition: recipe.imageFocus } : undefined}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <div className="recipe-card__fallback" aria-hidden="true">
            <Martini size={34} strokeWidth={1.3} />
            <span>{recipe.nameRu}</span>
          </div>
        )}
        <div className="recipe-card__shade" aria-hidden="true" />
        <span className="recipe-card__category">{recipe.category}</span>
        <LikeButton
          active={liked}
          count={likeCount}
          onToggle={onToggleLike}
          variant="overlay"
          label={
            liked
              ? `Убрать лайк с коктейля «${recipe.nameRu}»`
              : `Поставить лайк коктейлю «${recipe.nameRu}»`
          }
        />
        <div className="recipe-card__spirits" aria-label="Крепкий алкоголь в составе">
          {recipe.matchedSpirits.map((id) => (
            <span
              key={id}
              style={{ '--dot-color': SPIRIT_BY_ID[id].accent } as CSSProperties}
            >
              <i aria-hidden="true" />
              {SPIRIT_BY_ID[id].shortName}
            </span>
          ))}
        </div>
      </div>

      <div className="recipe-card__body">
        <div className="recipe-card__status">
          {recipe.pantryOnly ? (
            <span className="status-pill status-pill--ready">
              <i aria-hidden="true" />
              Ваши бутылки
            </span>
          ) : (
            <span className="status-pill status-pill--buy" title={recipe.extraAlcohol.join(', ')}>
              + {extraText}
            </span>
          )}
        </div>

        <h3>{recipe.nameRu}</h3>
        <p className="recipe-card__original">{recipe.name}</p>
        <p className="recipe-card__description">{recipe.description}</p>
        <LikerNames names={likers} className="recipe-card__likers" />

        <div className="recipe-card__tags" aria-label="Вкусовые теги">
          {recipe.tags.slice(0, 3).map((tag) => (
            <span key={tag}>#{tag}</span>
          ))}
        </div>

        <div className="recipe-card__footer">
          <span>{recipe.strength}</span>
          <i aria-hidden="true" />
          <span>{GLASS_SHORT[recipe.glass]}</span>
          <span className="recipe-card__open">
            Рецепт
            <ArrowUpRight size={15} aria-hidden="true" />
          </span>
        </div>
      </div>

      <button
        type="button"
        className="recipe-card__hit"
        aria-label={`Открыть рецепт «${recipe.nameRu}»`}
        onClick={onOpen}
      />
    </article>
  );
}
