import { Heart, ShoppingBasket } from 'lucide-react';
import { pluralRu } from '../lib/calculators';
import type { ShoppingListItem } from '../lib/shoppingList';

interface ShoppingListProps {
  items: ShoppingListItem[];
  likedRecipeCount: number;
}

export function ShoppingList({ items, likedRecipeCount }: ShoppingListProps) {
  const recipesToBuyFor = new Set(items.flatMap((item) => item.recipes.map((recipe) => recipe.id)))
    .size;

  return (
    <section className="shopping-panel panel" id="shopping-list" aria-labelledby="shopping-list-title">
      <div className="shopping-panel__head">
        <span className="panel-icon panel-icon--amber" aria-hidden="true">
          <ShoppingBasket size={22} strokeWidth={1.8} />
        </span>
        <div>
          <span className="calc-card__kicker">Список покупок по лайкам</span>
          <h3 id="shopping-list-title">Что докупить</h3>
          <p>
            Список собирается из коктейлей, которые лайкнули вы и друзья. Если для коктейля с
            сердечком не хватает алкоголя, он появится здесь. Добавьте купленное на полку —
            позиция исчезнет из списка сама.
          </p>
        </div>
      </div>

      {items.length > 0 ? (
        <>
          <p className="shopping-panel__summary">
            <Heart size={15} aria-hidden="true" fill="currentColor" />
            Нужно докупить <b>{items.length}</b>{' '}
            {pluralRu(items.length, 'позицию', 'позиции', 'позиций')} — для {recipesToBuyFor}{' '}
            {pluralRu(recipesToBuyFor, 'коктейля', 'коктейлей', 'коктейлей')} из{' '}
            {likedRecipeCount} {pluralRu(likedRecipeCount, 'лайкнутого', 'лайкнутых', 'лайкнутых')}.
          </p>
          <ul className="shopping-list">
            {items.map((item) => (
              <li key={item.id} className="shopping-item">
                <span className="shopping-item__mark" aria-hidden="true" />
                <div className="shopping-item__body">
                  <b>{item.label}</b>
                  <span className="shopping-item__for">
                    Для{' '}
                    {pluralRu(item.recipes.length, 'коктейля', 'коктейлей', 'коктейлей')}:{' '}
                    {item.recipes.map((recipe) => recipe.nameRu).join(', ')}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="shopping-panel__empty">
          {likedRecipeCount === 0
            ? 'Поставьте лайк коктейлю — если для него не хватает алкоголя, он появится в этом списке.'
            : 'Для всех коктейлей из избранного всё есть на полке — докупать ничего не нужно.'}
        </p>
      )}
    </section>
  );
}
