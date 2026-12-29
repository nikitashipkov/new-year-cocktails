import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  Minus,
  Plus,
  SlidersHorizontal,
  Snowflake,
  Trash2,
  Wine,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import { SPIRITS, createDefaultInventory, customSpiritAccent } from '../data/spirits';
import {
  ICE_STYLES,
  calculateAlcohol,
  calculateIce,
  formatMl,
  formatNumber,
  formatWeight,
  pluralRu,
} from '../lib/calculators';
import type {
  IceStyle,
  InventoryItem,
  PartySettings,
  SpiritId,
} from '../types';

const POUR_OPTIONS = [40, 50, 60, 75];

interface PartyCalculatorProps {
  settings: PartySettings;
  onChange: (next: PartySettings) => void;
}

interface StepperProps {
  id: string;
  label: string;
  hint: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}

interface NumericInputProps {
  id?: string;
  ariaLabel?: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onCommit: (value: number) => void;
}

function NumericInput({
  id,
  ariaLabel,
  value,
  min,
  max,
  step = 1,
  onCommit,
}: NumericInputProps) {
  const [draft, setDraft] = useState(String(value));

  useEffect(() => {
    setDraft(String(value));
  }, [value]);

  const commit = (raw: string) => {
    const parsed = Number(raw.replace(',', '.'));
    if (raw.trim() === '' || !Number.isFinite(parsed)) {
      setDraft(String(value));
      return;
    }
    const normalized = Math.round(Math.min(max, Math.max(min, parsed)));
    setDraft(String(normalized));
    if (normalized !== value) onCommit(normalized);
  };

  return (
    <input
      id={id}
      aria-label={ariaLabel}
      type="number"
      inputMode="numeric"
      min={min}
      max={max}
      step={step}
      value={draft}
      onChange={(event) => {
        const raw = event.target.value;
        setDraft(raw);
        const parsed = Number(raw.replace(',', '.'));
        if (raw.trim() !== '' && Number.isFinite(parsed) && parsed >= min && parsed <= max) {
          onCommit(Math.round(parsed));
        }
      }}
      onBlur={(event) => commit(event.target.value)}
      onKeyDown={(event) => {
        if (event.key === 'Enter') {
          commit(event.currentTarget.value);
          event.currentTarget.blur();
        }
      }}
    />
  );
}

function Stepper({ id, label, hint, value, min, max, onChange }: StepperProps) {
  const setClamped = (next: number) => onChange(Math.min(max, Math.max(min, next)));
  return (
    <div className="stepper-field">
      <div className="stepper-field__copy">
        <label htmlFor={id}>{label}</label>
        <span>{hint}</span>
      </div>
      <div className="stepper">
        <button
          type="button"
          onClick={() => setClamped(value - 1)}
          disabled={value <= min}
          aria-label={`Уменьшить: ${label}`}
        >
          <Minus size={17} aria-hidden="true" />
        </button>
        <NumericInput
          id={id}
          value={value}
          min={min}
          max={max}
          onCommit={onChange}
        />
        <button
          type="button"
          onClick={() => setClamped(value + 1)}
          disabled={value >= max}
          aria-label={`Увеличить: ${label}`}
        >
          <Plus size={17} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

export function PartyCalculator({ settings, onChange }: PartyCalculatorProps) {
  const alcohol = calculateAlcohol(settings);
  const ice = calculateIce(settings);
  const pourOptions = POUR_OPTIONS.includes(settings.basePourMl)
    ? POUR_OPTIONS
    : [...POUR_OPTIONS, settings.basePourMl].sort((a, b) => a - b);

  const update = (patch: Partial<PartySettings>) => onChange({ ...settings, ...patch });

  const updateInventory = (id: SpiritId, patch: Partial<InventoryItem>) => {
    update({
      inventory: {
        ...settings.inventory,
        [id]: { ...settings.inventory[id], ...patch },
      },
    });
  };

  const updateCustomSpirit = (
    id: string,
    patch: Partial<{ bottles: number; volumeMl: number; abv: number }>,
  ) => {
    update({
      customSpirits: settings.customSpirits.map((item) =>
        item.id === id ? { ...item, ...patch } : item,
      ),
    });
  };

  const removeCustomSpirit = (id: string) => {
    update({
      customSpirits: settings.customSpirits.filter((item) => item.id !== id),
    });
  };

  return (
    <section className="section calculator-section" id="calculator">
      <div className="container">
        <div className="section-heading">
          <div>
            <div className="eyebrow">
              <span className="eyebrow__line" aria-hidden="true" />
              03 · Калькулятор вечера
            </div>
            <h2>
              Считаем, <em>сколько брать</em>
            </h2>
            <p>
              Подставьте размер компании и план на вечер. Калькулятор покажет, сколько алкоголя
              выходит на каждого, хватит ли запаса и сколько льда подготовить.
            </p>
          </div>
        </div>

        <div className="party-shared panel">
          <div className="party-shared__intro">
            <span className="panel-icon" aria-hidden="true">
              <Wine size={20} strokeWidth={1.8} />
            </span>
            <div>
              <b>Параметры компании</b>
              <span>Они общие для расчёта алкоголя и льда</span>
            </div>
          </div>
          <div className="party-shared__controls">
            <Stepper
              id="guests-input"
              label="Гостей"
              hint="Сколько человек за столом"
              value={settings.guests}
              min={1}
              max={30}
              onChange={(guests) => update({ guests })}
            />
            <Stepper
              id="cocktails-input"
              label="Коктейлей на человека"
              hint="Сколько планируете на вечер"
              value={settings.cocktailsPerPerson}
              min={0}
              max={10}
              onChange={(cocktailsPerPerson) => update({ cocktailsPerPerson })}
            />
          </div>
        </div>

        <div className="calc-grid">
          <article className="panel calc-card alcohol-card">
            <header className="calc-card__head">
              <span className="panel-icon panel-icon--amber" aria-hidden="true">
                <Wine size={22} strokeWidth={1.8} />
              </span>
              <div>
                <span className="calc-card__kicker">Алкоголь</span>
                <h3>Сколько выходит на каждого</h3>
              </div>
              <span className="calc-card__badge">
                {alcohol.totalBottles}{' '}
                {pluralRu(alcohol.totalBottles, 'бутылка', 'бутылки', 'бутылок')} ·{' '}
                {formatMl(alcohol.totalMl)}
              </span>
            </header>

            <div className="alcohol-metrics">
              <div className="alcohol-metric alcohol-metric--primary">
                <span>Всего напитка</span>
                <strong>{formatMl(alcohol.perPersonMl)}</strong>
                <small>на человека, если разделить весь запас</small>
              </div>
              <div className="alcohol-metric">
                <span>Чистый спирт</span>
                <strong>{formatMl(alcohol.perPersonPureMl)}</strong>
                <small>
                  ≈ {formatNumber(alcohol.standardDrinksPerPerson, 1)}{' '}
                  {pluralRu(
                    alcohol.standardDrinksPerPerson,
                    'порция',
                    'порции',
                    'порций',
                  )}{' '}
                  по 10 г
                </small>
              </div>
              <div className="alcohol-metric">
                <span>Хватит на</span>
                <strong>
                  {alcohol.supplyCocktailsPerPerson}{' '}
                  <em>
                    {pluralRu(
                      alcohol.supplyCocktailsPerPerson,
                      'коктейль',
                      'коктейля',
                      'коктейлей',
                    )}
                  </em>
                </strong>
                <small>на человека при {formatMl(settings.basePourMl)} на бокал</small>
              </div>
            </div>

            <div className={`plan-banner${alcohol.enough ? ' plan-banner--ok' : ' plan-banner--warn'}`}>
              {alcohol.enough ? (
                <CheckCircle2 size={21} aria-hidden="true" />
              ) : (
                <AlertTriangle size={21} aria-hidden="true" />
              )}
              <div>
                <b>
                  {alcohol.enough
                    ? 'Запаса хватает'
                    : `Не хватит ${formatMl(alcohol.deficitMl)}`}
                </b>
                <p>
                  {alcohol.enough
                    ? `На вечер по плану нужно ${formatMl(alcohol.plannedTotalBaseMl)} крепкого алкоголя — по ${formatMl(alcohol.plannedPerPersonBaseMl)} на человека. Останется ещё ${formatMl(alcohol.surplusMl)}.`
                    : `На план нужно ${formatMl(alcohol.plannedTotalBaseMl)}, в запасе ${formatMl(alcohol.totalMl)}. Докупите примерно ${alcohol.extraBottlesNeeded} ${pluralRu(alcohol.extraBottlesNeeded, 'бутылку', 'бутылки', 'бутылок')} по 0,7 л.`}
                </p>
              </div>
            </div>

            <div className="coverage">
              <div className="coverage__labels">
                <span>Покрытие плана</span>
                <b>{formatNumber(alcohol.coveragePct, 0)}%</b>
              </div>
              <div
                className="coverage__bar"
                role="progressbar"
                aria-label="Покрытие плана запасом алкоголя"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.min(100, Math.round(alcohol.coveragePct))}
              >
                <span
                  style={
                    { width: `${Math.min(100, alcohol.coveragePct)}%` } as CSSProperties
                  }
                />
              </div>
            </div>

            <div className="pour-setting">
              <div>
                <b>Крепкий алкоголь в коктейле</b>
                <span>Средняя порция на один бокал</span>
              </div>
              <div className="segmented" role="group" aria-label="Крепкий алкоголь в одном коктейле">
                {pourOptions.map((option) => (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={settings.basePourMl === option}
                    className={settings.basePourMl === option ? 'is-active' : ''}
                    onClick={() => update({ basePourMl: option })}
                  >
                    {option} мл
                  </button>
                ))}
              </div>
            </div>

            <div className="spirit-split">
              <div className="spirit-split__head">
                <h4>Если делить весь запас поровну</h4>
                <span>
                  {formatMl(alcohol.totalMl)} · {formatNumber(alcohol.totalPureGrams, 0)} г
                  чистого спирта
                </span>
              </div>
              <ul>
                {alcohol.bySpirit.map((item) => (
                  <li key={item.id}>
                    <div className="spirit-split__row">
                      <span className="spirit-split__name">
                        <i style={{ background: item.accent }} aria-hidden="true" />
                        {item.name}
                      </span>
                      <b>
                        {formatMl(item.perPersonMl)}
                        <small> на человека</small>
                      </b>
                    </div>
                    <div className="spirit-split__bar" aria-hidden="true">
                      <span
                        style={
                          {
                            width: `${Math.max(2, item.sharePct)}%`,
                            background: item.accent,
                          } as CSSProperties
                        }
                      />
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <details className="inventory-editor">
              <summary>
                <span>
                  <SlidersHorizontal size={16} aria-hidden="true" />
                  Уточнить бутылки, объём и крепость
                </span>
                <ChevronDown size={18} aria-hidden="true" />
              </summary>
              <div className="inventory-editor__body">
                <div className="inventory-row inventory-row--head" aria-hidden="true">
                  <span>Напиток</span>
                  <span>Бут.</span>
                  <span>Объём, мл</span>
                  <span>Град.</span>
                </div>
                {SPIRITS.map((spirit) => {
                  const item = settings.inventory[spirit.id];
                  return (
                    <div className="inventory-row" key={spirit.id}>
                      <span className="inventory-row__name">
                        <i style={{ background: spirit.accent }} aria-hidden="true" />
                        {spirit.shortName}
                      </span>
                      <NumericInput
                        min={0}
                        max={20}
                        value={item.bottles}
                        ariaLabel={`${spirit.name}: количество бутылок`}
                        onCommit={(next) =>
                          updateInventory(spirit.id, {
                            bottles: next,
                          })
                        }
                      />
                      <NumericInput
                        min={100}
                        max={2000}
                        step={50}
                        value={item.volumeMl}
                        ariaLabel={`${spirit.name}: объём бутылки в миллилитрах`}
                        onCommit={(next) =>
                          updateInventory(spirit.id, {
                            volumeMl: next,
                          })
                        }
                      />
                      <NumericInput
                        min={1}
                        max={70}
                        value={item.abv}
                        ariaLabel={`${spirit.name}: крепость в градусах`}
                        onCommit={(next) =>
                          updateInventory(spirit.id, {
                            abv: next,
                          })
                        }
                      />
                    </div>
                  );
                })}
                {settings.customSpirits.length > 0 ? (
                  <div className="inventory-custom-label">Добавленные вами</div>
                ) : null}
                {settings.customSpirits.map((spirit, index) => (
                  <div className="inventory-row inventory-row--custom" key={spirit.id}>
                    <span className="inventory-row__name">
                      <i
                        style={{ background: customSpiritAccent(index) }}
                        aria-hidden="true"
                      />
                      <span className="inventory-row__label">{spirit.name}</span>
                      <button
                        type="button"
                        className="inventory-row__remove"
                        onClick={() => removeCustomSpirit(spirit.id)}
                        aria-label={`Убрать ${spirit.name} с полки`}
                        title="Убрать с полки"
                      >
                        <Trash2 size={13} aria-hidden="true" />
                      </button>
                    </span>
                    <NumericInput
                      min={0}
                      max={20}
                      value={spirit.bottles}
                      ariaLabel={`${spirit.name}: количество бутылок`}
                      onCommit={(next) => updateCustomSpirit(spirit.id, { bottles: next })}
                    />
                    <NumericInput
                      min={50}
                      max={2000}
                      step={50}
                      value={spirit.volumeMl}
                      ariaLabel={`${spirit.name}: объём бутылки в миллилитрах`}
                      onCommit={(next) => updateCustomSpirit(spirit.id, { volumeMl: next })}
                    />
                    <NumericInput
                      min={1}
                      max={80}
                      value={spirit.abv}
                      ariaLabel={`${spirit.name}: крепость в градусах`}
                      onCommit={(next) => updateCustomSpirit(spirit.id, { abv: next })}
                    />
                  </div>
                ))}
                {settings.customSpirits.length === 0 ? (
                  <p className="inventory-custom-empty">
                    Нет добавленных бутылок.{' '}
                    <a href="#shelf">Добавить ещё алкоголь на полке ↑</a>
                  </p>
                ) : null}
                <button
                  type="button"
                  className="text-button"
                  onClick={() => update({ inventory: createDefaultInventory() })}
                >
                  Вернуть объёмы из переписки
                </button>
              </div>
            </details>

            <p className="calc-note">
              Условная порция — 10 г чистого спирта. Расчёт показывает запас, а не рекомендацию
              выпить всё за вечер. Безопасной дозы алкоголя не существует.
            </p>
          </article>

          <article className="panel calc-card ice-card">
            <header className="calc-card__head">
              <span className="panel-icon panel-icon--ice" aria-hidden="true">
                <Snowflake size={22} strokeWidth={1.8} />
              </span>
              <div>
                <span className="calc-card__kicker">Лёд</span>
                <h3>Сколько льда подготовить</h3>
              </div>
            </header>

            <div className="ice-result">
              <div className="ice-result__copy">
                <span>Всего льда</span>
                <strong>{formatWeight(ice.totalGrams, 1)}</strong>
                <p>
                  ≈ {ice.bagsOfTwoKg}{' '}
                  {pluralRu(ice.bagsOfTwoKg, 'пакет', 'пакета', 'пакетов')} по 2 кг
                </p>
              </div>
              <div className="ice-cubes" aria-hidden="true">
                <span />
                <span />
                <span />
                <span />
              </div>
            </div>

            <ul className="ice-breakdown">
              <li>
                <span>
                  <i className="ice-dot ice-dot--cocktails" aria-hidden="true" />
                  На коктейли
                </span>
                <b>{formatWeight(ice.cocktailsIceGrams, 2)}</b>
                <small>
                  {ice.drinksCount} × {ice.icePerDrinkGrams} г
                </small>
              </li>
              <li>
                <span>
                  <i className="ice-dot ice-dot--bottles" aria-hidden="true" />
                  На бутылки
                </span>
                <b>{formatWeight(ice.bottleIceGrams, 2)}</b>
                <small>
                  {settings.chillBottles
                    ? `${ice.bottlesCount} × 600 г`
                    : 'охлаждение выключено'}
                </small>
              </li>
              <li>
                <span>
                  <i className="ice-dot ice-dot--reserve" aria-hidden="true" />
                  Запас +20%
                </span>
                <b>{formatWeight(ice.reserveGrams, 2)}</b>
                <small>на таяние и повтор</small>
              </li>
            </ul>

            <div className="ice-setting">
              <div className="ice-setting__label">
                <b>Какой лёд используете</b>
                <span>На один коктейль</span>
              </div>
              <div className="segmented segmented--ice" role="group" aria-label="Тип льда">
                {(Object.entries(ICE_STYLES) as Array<[IceStyle, (typeof ICE_STYLES)[IceStyle]]>).map(
                  ([key, style]) => (
                    <button
                      key={key}
                      type="button"
                      aria-pressed={settings.iceStyle === key}
                      className={settings.iceStyle === key ? 'is-active' : ''}
                      onClick={() => update({ iceStyle: key })}
                    >
                      <b>{style.label}</b>
                      <small>{style.short}</small>
                    </button>
                  ),
                )}
              </div>
              <p className="ice-hint">{ICE_STYLES[settings.iceStyle].description}</p>
            </div>

            <label className="switch-row">
              <input
                type="checkbox"
                checked={settings.chillBottles}
                onChange={(event) => update({ chillBottles: event.target.checked })}
              />
              <span className="switch" aria-hidden="true" />
              <span className="switch-row__copy">
                <b>Охладить бутылки в ведре</b>
                <small>
                  {ice.bottlesCount} {pluralRu(ice.bottlesCount, 'бутылка', 'бутылки', 'бутылок')}{' '}
                  × 600 г льда
                </small>
              </span>
            </label>

            <p className="calc-note">
              Один пакет — 2 кг. Если лёд мелкий или вечер длинный, берите на пакет больше:
              запас дешевле, чем бегать в магазин в полночь.
            </p>
          </article>
        </div>
      </div>
    </section>
  );
}
