import { Check, Plus, Wine, X } from 'lucide-react';
import { useState } from 'react';
import type { CSSProperties, FormEvent } from 'react';
import {
  CUSTOM_SPIRIT_SUGGESTIONS,
  SPIRITS,
  customSpiritAccent,
} from '../data/spirits';
import { calculateAlcohol, formatLiters, formatMl, pluralRu } from '../lib/calculators';
import type {
  CustomSpirit,
  CustomSpiritInput,
  Inventory,
  Recipe,
  SpiritId,
} from '../types';
import { BottleArt } from './BottleArt';
import { LikerNames } from './LikerNames';
import { LikeButton } from './LikeButton';

const CUSTOM_PALETTES: SpiritId[] = ['tequila', 'gin', 'jager', 'vodka'];

const SUGGESTION_ABV: Record<string, number> = {
  ром: 40,
  виски: 40,
  бурбон: 40,
  коньяк: 40,
  'красный вермут': 16,
  'сухой вермут': 16,
  кампари: 25,
  апероль: 11,
  'трипл-сек': 40,
  'кофейный ликер': 20,
  'малиновый ликер': 20,
  шампанское: 12,
  просекко: 11,
  абсент: 70,
  мараскино: 32,
};

function suggestionAbv(name: string): number | undefined {
  const key = name
    .normalize('NFC')
    .toLocaleLowerCase('ru-RU')
    .replace(/ё/g, 'е')
    .replace(/\s+/g, ' ')
    .trim();
  return SUGGESTION_ABV[key];
}

interface SpiritShelfProps {
  inventory: Inventory;
  customSpirits: CustomSpirit[];
  recipes: Recipe[];
  likedSpirits: string[];
  spiritLikes: Record<string, number>;
  spiritLikers: Record<string, string[]>;
  onToggleSpirit: (id: string) => void;
  onAddCustomSpirit: (input: CustomSpiritInput) => void;
}

export function SpiritShelf({
  inventory,
  customSpirits,
  recipes,
  likedSpirits,
  spiritLikes,
  spiritLikers,
  onToggleSpirit,
  onAddCustomSpirit,
}: SpiritShelfProps) {
  const [formOpen, setFormOpen] = useState(false);
  const [name, setName] = useState('');
  const [bottles, setBottles] = useState('1');
  const [volume, setVolume] = useState('700');
  const [abv, setAbv] = useState('40');
  const [formError, setFormError] = useState('');

  const customTotalMl = customSpirits.reduce(
    (sum, item) => sum + item.bottles * item.volumeMl,
    0,
  );
  const totalMl =
    SPIRITS.reduce(
      (sum, spirit) => sum + inventory[spirit.id].bottles * inventory[spirit.id].volumeMl,
      0,
    ) + customTotalMl;
  const totals = calculateAlcohol({
    guests: 1,
    cocktailsPerPerson: 1,
    basePourMl: 50,
    iceStyle: 'standard',
    chillBottles: true,
    inventory,
    customSpirits,
  });

  const resetForm = () => {
    setName('');
    setBottles('1');
    setVolume('700');
    setAbv('40');
    setFormError('');
  };

  const handleNameChange = (value: string) => {
    setName(value);
    const suggested = suggestionAbv(value);
    if (suggested) setAbv(String(suggested));
    if (formError) setFormError('');
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanName = name.replace(/\s+/g, ' ').trim();
    const numericBottles = Number(bottles.replace(',', '.'));
    const numericVolume = Number(volume.replace(',', '.'));
    const numericAbv = Number(abv.replace(',', '.'));
    if (!cleanName) {
      setFormError('Введите название напитка.');
      return;
    }
    if (!Number.isFinite(numericBottles) || numericBottles < 1 || numericBottles > 20) {
      setFormError('Количество бутылок — от 1 до 20.');
      return;
    }
    if (!Number.isFinite(numericVolume) || numericVolume < 50 || numericVolume > 2000) {
      setFormError('Объём бутылки — от 50 до 2000 мл.');
      return;
    }
    if (!Number.isFinite(numericAbv) || numericAbv < 1 || numericAbv > 80) {
      setFormError('Крепость — от 1 до 80%.');
      return;
    }
    onAddCustomSpirit({
      name: cleanName.slice(0, 40),
      bottles: Math.round(numericBottles),
      volumeMl: Math.round(numericVolume),
      abv: Math.round(numericAbv),
    });
    resetForm();
    setFormOpen(false);
  };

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
              {customSpirits.length > 0 ? 'Ваша полка' : 'Четыре бутылки'} —{' '}
              <em>{recipes.length} поводов</em>
            </h2>
          </div>
          <div className="shelf-heading__aside">
            <p>
              Запас из переписки: две бутылки текилы, бутылка джина, Ягермейстер и литр водки
              «Ортодокс». Объёмы можно уточнить в калькуляторе ниже, а если дома есть ещё
              алкоголь — добавьте его на полку.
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

        <div className="shelf-actions">
          <button
            type="button"
            className="button button--small button--soft"
            aria-expanded={formOpen}
            aria-controls="add-spirit-form"
            onClick={() => {
              setFormOpen((value) => !value);
              setFormError('');
            }}
          >
            {formOpen ? <X size={15} aria-hidden="true" /> : <Plus size={16} aria-hidden="true" />}
            {formOpen ? 'Свернуть форму' : 'Добавить ещё алкоголь'}
          </button>
          {customSpirits.length > 0 ? (
            <span className="shelf-actions__count">
              Своих позиций на полке: {customSpirits.length}
            </span>
          ) : (
            <span className="shelf-actions__count">
              Ром, виски, вермут, ликёры — всё, что есть дома
            </span>
          )}
        </div>

        {formOpen ? (
          <form
            className="add-spirit panel"
            id="add-spirit-form"
            onSubmit={handleSubmit}
            noValidate
          >
            <div className="add-spirit__intro">
              <span className="panel-icon panel-icon--amber" aria-hidden="true">
                <Plus size={20} strokeWidth={1.9} />
              </span>
              <div>
                <h3>Что ещё есть из алкоголя?</h3>
                <p>
                  Добавьте бутылку: она появится на полке, в расчётах алкоголя и льда, а друзья
                  увидят её и смогут поставить лайк. Название можно выбрать из подсказок или
                  ввести своё.
                </p>
              </div>
            </div>
            <div className="add-spirit__fields">
              <label className="add-spirit__field add-spirit__field--name">
                <span>Название</span>
                <input
                  type="text"
                  list="custom-spirit-suggestions"
                  maxLength={40}
                  value={name}
                  onChange={(event) => handleNameChange(event.target.value)}
                  placeholder="Например, белый ром"
                  autoComplete="off"
                  required
                />
              </label>
              <label className="add-spirit__field">
                <span>Бутылок</span>
                <input
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={20}
                  value={bottles}
                  onChange={(event) => setBottles(event.target.value)}
                  required
                />
              </label>
              <label className="add-spirit__field">
                <span>Объём, мл</span>
                <input
                  type="number"
                  inputMode="numeric"
                  min={50}
                  max={2000}
                  step={50}
                  value={volume}
                  onChange={(event) => setVolume(event.target.value)}
                  required
                />
              </label>
              <label className="add-spirit__field">
                <span>Крепость, %</span>
                <input
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={80}
                  value={abv}
                  onChange={(event) => setAbv(event.target.value)}
                  required
                />
              </label>
              <button type="submit" className="button button--gold add-spirit__submit">
                Добавить на полку
              </button>
            </div>
            <datalist id="custom-spirit-suggestions">
              {CUSTOM_SPIRIT_SUGGESTIONS.map((suggestion) => (
                <option key={suggestion} value={suggestion} />
              ))}
            </datalist>
            {formError ? (
              <p className="add-spirit__error" role="alert">
                {formError}
              </p>
            ) : null}
          </form>
        ) : null}

        <div className="spirit-grid">
          {SPIRITS.map((spirit, index) => {
            const item = inventory[spirit.id];
            const bottleTotalMl = item.bottles * item.volumeMl;
            const ibaRecipeCount = recipes.filter(
              (recipe) =>
                recipe.sourceType === 'iba' && recipe.matchedSpirits.includes(spirit.id),
            ).length;
            const authorCocktailCount = recipes.filter(
              (recipe) =>
                recipe.sourceType === 'author' &&
                recipe.glass !== 'shot' &&
                recipe.matchedSpirits.includes(spirit.id),
            ).length;
            const shotCount = recipes.filter(
              (recipe) =>
                recipe.glass === 'shot' && recipe.matchedSpirits.includes(spirit.id),
            ).length;
            const recipeSummary = [
              ibaRecipeCount > 0
                ? `${ibaRecipeCount} ${pluralRu(ibaRecipeCount, 'рецепт', 'рецепта', 'рецептов')} IBA`
                : null,
              authorCocktailCount > 0
                ? `${authorCocktailCount} ${pluralRu(authorCocktailCount, 'коктейль', 'коктейля', 'коктейлей')}`
                : null,
              shotCount > 0
                ? `${shotCount} ${pluralRu(shotCount, 'шот', 'шота', 'шотов')}`
                : null,
            ]
              .filter(Boolean)
              .join(' · ');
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
                  <BottleArt paletteKey={spirit.id} />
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
                <LikerNames
                  names={spiritLikers[spirit.id] ?? []}
                  prefix="Нравится"
                  className="spirit-card__likers"
                />

                <div className="spirit-card__footer">
                  <span className="spirit-card__recipes">
                    <Check size={14} strokeWidth={2.4} aria-hidden="true" />
                    {recipeSummary}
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

          {customSpirits.map((spirit, index) => {
            const accent = customSpiritAccent(index);
            const paletteKey = CUSTOM_PALETTES[index % CUSTOM_PALETTES.length];
            const firstLetter = Array.from(spirit.name.trim())[0]?.toUpperCase() ?? '★';
            const bottleTotalMl = spirit.bottles * spirit.volumeMl;
            const liked = likedSpirits.includes(spirit.id);
            const likeCount = spiritLikes[spirit.id] ?? 0;
            const number = String(SPIRITS.length + index + 1).padStart(2, '0');

            return (
              <article
                key={spirit.id}
                className={`spirit-card spirit-card--custom${liked ? ' is-liked' : ''}`}
                style={{ '--spirit-accent': accent } as CSSProperties}
              >
                <div className="spirit-card__head">
                  <div className="spirit-card__number">{number}</div>
                  <BottleArt paletteKey={paletteKey} symbol={firstLetter} caption="YOUR BAR" />
                  <div className="spirit-card__title">
                    <span className="spirit-card__subname">Ваша позиция · {spirit.abv}%</span>
                    <h3>{spirit.name}</h3>
                    <div className="spirit-card__volume">
                      {spirit.bottles > 0
                        ? `${spirit.bottles} бут. × ${formatLiters(spirit.volumeMl, 2)} = ${formatMl(bottleTotalMl)}`
                        : 'Нет в запасе'}
                    </div>
                  </div>
                </div>

                <p className="spirit-card__description">
                  Добавлено вами на полку. Участвует в расчёте алкоголя на каждого, общего запаса
                  и льда для бутылок.
                </p>
                <p className="spirit-card__note">
                  Своя позиция · {formatLiters(spirit.volumeMl, 2)} в бутылке. Количество, объём и
                  крепость можно изменить в калькуляторе.
                </p>
                <LikerNames
                  names={spiritLikers[spirit.id] ?? []}
                  prefix="Нравится"
                  className="spirit-card__likers"
                />

                <div className="spirit-card__footer">
                  <span className="spirit-card__recipes">
                    <Check size={14} strokeWidth={2.4} aria-hidden="true" />
                    В расчётах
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
          <b>Честно про Ягермейстер:</b> в официальном каталоге IBA нет коктейлей с ним, зато мы
          добавили 3 авторских коктейля и 3 фирменных шота. В базе сайта — все 102 рецепта IBA:
          добавьте новый алкоголь на полку, и подходящие коктейли откроются в карте. Свои бутылки
          сразу попадают в общий план, расчёты и лайки.
        </p>
      </div>
    </section>
  );
}
