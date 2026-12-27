import {
  CheckCircle2,
  ExternalLink,
  Martini,
  ShoppingBasket,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { GLASS_LABELS } from '../data/recipeMeta';
import { SPIRIT_BY_ID } from '../data/spirits';
import { isTargetSpiritIngredient } from '../lib/ingredients';
import type { Recipe } from '../types';
import { LikerNames } from './LikerNames';
import { LikeButton } from './LikeButton';

interface RecipeDialogProps {
  recipe: Recipe | null;
  liked: boolean;
  likeCount: number;
  likers: string[];
  onClose: () => void;
  onToggleLike: (id: string) => void;
}

export function RecipeDialog({
  recipe,
  liked,
  likeCount,
  likers,
  onClose,
  onToggleLike,
}: RecipeDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    setImageFailed(false);
  }, [recipe?.id]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (recipe && !dialog.open) {
      dialog.showModal();
    } else if (!recipe && dialog.open) {
      dialog.close();
    }
  }, [recipe]);

  return (
    <dialog
      ref={dialogRef}
      className="recipe-modal"
      aria-labelledby={recipe ? 'recipe-dialog-title' : undefined}
      onClose={onClose}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) dialogRef.current?.close();
      }}
    >
      {recipe ? (
        <div className="recipe-modal__layout">
          <div className="recipe-modal__visual">
            {recipe.image && !imageFailed ? (
              <img
                src={recipe.image}
                alt={`Коктейль ${recipe.nameRu}`}
                referrerPolicy="no-referrer"
                onError={() => setImageFailed(true)}
              />
            ) : (
              <div className="recipe-modal__fallback" aria-hidden="true">
                <Martini size={64} strokeWidth={1.2} />
                <span>{recipe.nameRu}</span>
              </div>
            )}
            <div className="recipe-modal__visual-shade" aria-hidden="true" />
            <span className="recipe-modal__category">
              {recipe.sourceType === 'iba' ? `${recipe.category} · IBA` : recipe.category}
            </span>
            <div className="recipe-modal__spirits">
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

          <div className="recipe-modal__content">
            <button
              type="button"
              className="modal-close"
              onClick={() => dialogRef.current?.close()}
              aria-label="Закрыть рецепт"
            >
              <X size={20} aria-hidden="true" />
            </button>

            <div className="recipe-modal__heading">
              <h2 id="recipe-dialog-title">{recipe.nameRu}</h2>
              <p className="recipe-modal__original">{recipe.name}</p>
              <p className="recipe-modal__description">{recipe.description}</p>
            </div>

            <div className="recipe-modal__toolbar">
              <LikeButton
                active={liked}
                count={likeCount}
                onToggle={() => onToggleLike(recipe.id)}
                label={
                  liked
                    ? `Убрать лайк с коктейля «${recipe.nameRu}»`
                    : `Поставить лайк коктейлю «${recipe.nameRu}»`
                }
                text={liked ? 'В избранном' : 'В избранное'}
                alwaysShowCount
                variant="wide"
              />
              <div className="recipe-modal__tags">
                {recipe.tags.map((tag) => (
                  <span key={tag}>#{tag}</span>
                ))}
              </div>
            </div>
            <LikerNames
              names={likers}
              className="recipe-modal__likers"
              alwaysShow
            />

            <dl className="recipe-modal__facts">
              <div>
                <dt>Крепость</dt>
                <dd>{recipe.strength}</dd>
              </div>
              <div>
                <dt>Бокал</dt>
                <dd>{GLASS_LABELS[recipe.glass]}</dd>
              </div>
              <div>
                <dt>Выход</dt>
                <dd>1 порция</dd>
              </div>
            </dl>

            <section className="recipe-section" aria-labelledby="ingredients-title">
              <div className="recipe-section__head">
                <h3 id="ingredients-title">Ингредиенты</h3>
                <span>на 1 порцию</span>
              </div>
              <ul className="ingredient-list">
                {recipe.ingredients.map((raw, index) => (
                  <li
                    key={`${raw}-${index}`}
                    className={isTargetSpiritIngredient(raw) ? 'is-target' : undefined}
                  >
                    <i aria-hidden="true" />
                    <span>{recipe.ingredientsRu[index]}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="recipe-section" aria-labelledby="method-title">
              <div className="recipe-section__head">
                <h3 id="method-title">Как готовить</h3>
              </div>
              <ol className="method-list">
                {recipe.methodRu.map((step, index) => (
                  <li key={step}>
                    <span>{String(index + 1).padStart(2, '0')}</span>
                    <p>{step}</p>
                  </li>
                ))}
              </ol>
            </section>

            {recipe.garnishRu ? (
              <div className="garnish-note">
                <span>Украшение</span>
                <p>{recipe.garnishRu}</p>
              </div>
            ) : null}

            {recipe.pantryOnly ? (
              <div className="purchase-box purchase-box--ready">
                <CheckCircle2 size={21} aria-hidden="true" />
                <div>
                  <b>Крепкий алкоголь уже есть</b>
                  <p>
                    Других алкогольных бутылок для этого рецепта не нужно. Соки, сиропы и
                    газировку проверьте по списку ингредиентов.
                  </p>
                </div>
              </div>
            ) : (
              <div className="purchase-box purchase-box--buy">
                <ShoppingBasket size={21} aria-hidden="true" />
                <div>
                  <b>Что докупить из алкоголя</b>
                  <p>{recipe.extraAlcohol.join(' · ')}.</p>
                </div>
              </div>
            )}

            <div className="recipe-modal__source">
              {recipe.sourceType === 'iba' && recipe.sourceUrl ? (
                <>
                  <a href={recipe.sourceUrl} target="_blank" rel="noopener noreferrer">
                    Открыть оригинал на IBA World
                    <ExternalLink size={14} aria-hidden="true" />
                  </a>
                  <span>Рецепт и фото: IBA World</span>
                </>
              ) : (
                <>
                  <span className="recipe-modal__author-note">
                    {recipe.category === 'Фирменный шот'
                      ? 'Фирменный шот Jägermeister · вне каталога IBA'
                      : recipe.category === 'Авторский шот'
                        ? 'Авторский шот проекта · вне каталога IBA'
                        : recipe.category === 'Классический шот'
                          ? 'Классический шот · вне каталога IBA'
                          : 'Авторский рецепт проекта · вне каталога IBA'}
                  </span>
                  <span>
                    {recipe.category === 'Фирменный шот'
                      ? 'Рецепт и фото: Jägermeister'
                      : 'Подача: «Полка»'}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </dialog>
  );
}
