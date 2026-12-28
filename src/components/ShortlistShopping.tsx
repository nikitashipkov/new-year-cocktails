import { Check, RotateCcw, ShoppingBasket } from 'lucide-react';
import type { CSSProperties } from 'react';
import {
  SHORTLIST_SHOPPING,
  SHORTLIST_SHOPPING_CATEGORIES,
  SHORTLIST_SHOPPING_IDS,
} from '../data/shortlist';

interface ShortlistShoppingProps {
  checked: string[];
  onToggle: (id: string) => void;
  onReset: () => void;
}

export function ShortlistShopping({ checked, onToggle, onReset }: ShortlistShoppingProps) {
  const checkedValid = checked.filter((id) => SHORTLIST_SHOPPING_IDS.has(id));
  const total = SHORTLIST_SHOPPING.length;
  const done = checkedValid.length;
  const progress = total > 0 ? (done / total) * 100 : 0;

  return (
    <div
      className="shortlist-shopping panel"
      id="shortlist-shopping"
      aria-labelledby="shortlist-shopping-title"
    >
      <div className="shortlist-shopping__head">
        <span className="panel-icon panel-icon--amber" aria-hidden="true">
          <ShoppingBasket size={22} strokeWidth={1.8} />
        </span>
        <div>
          <span className="calc-card__kicker">Чек-лист покупок к шорт-листу</span>
          <h3 id="shortlist-shopping-title">Что купить и заказать</h3>
          <p>
            Отмечайте галочками то, что уже купили или заказали. Прогресс сохраняется в браузере
            и синхронизируется с друзьями вместе с общим планом.
          </p>
        </div>
      </div>

      <div className="shortlist-shopping__progress">
        <div className="shortlist-shopping__progress-copy">
          <span>Готовность закупки</span>
          <b>
            {done} из {total} отмечено
          </b>
        </div>
        <div
          className="shortlist-shopping__bar"
          role="progressbar"
          aria-label="Готовность закупки по шорт-листу"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={done}
        >
          <span style={{ width: `${progress}%` } as CSSProperties} />
        </div>
        <button
          type="button"
          className="text-button"
          onClick={onReset}
          disabled={done === 0}
        >
          <RotateCcw size={14} aria-hidden="true" />
          Сбросить отметки
        </button>
      </div>

      <div className="shortlist-shopping__groups">
        {SHORTLIST_SHOPPING_CATEGORIES.map((category) => {
          const items = SHORTLIST_SHOPPING.filter((item) => item.category === category.id);
          const categoryDone = items.filter((item) => checkedValid.includes(item.id)).length;
          return (
            <section
              key={category.id}
              className="shopping-group"
              aria-labelledby={`shortlist-group-${category.id}`}
            >
              <div className="shopping-group__head">
                <h4 id={`shortlist-group-${category.id}`}>{category.title}</h4>
                <span>
                  {categoryDone}/{items.length}
                </span>
              </div>
              <p className="shopping-group__desc">{category.description}</p>
              <ul className="checklist">
                {items.map((item) => {
                  const isChecked = checkedValid.includes(item.id);
                  return (
                    <li key={item.id}>
                      <label className={`check-item${isChecked ? ' is-checked' : ''}`}>
                        <input
                          type="checkbox"
                          className="sr-only"
                          checked={isChecked}
                          onChange={() => onToggle(item.id)}
                        />
                        <span className="check-item__box" aria-hidden="true">
                          <Check size={14} strokeWidth={2.8} />
                        </span>
                        <span className="check-item__body">
                          <span className="check-item__top">
                            <b>{item.label}</b>
                            <span className="check-item__amount">{item.amount}</span>
                          </span>
                          <span className="check-item__note">{item.note}</span>
                        </span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}
