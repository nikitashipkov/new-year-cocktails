import { ArrowDown, Martini, Snowflake, Sparkles, Wine } from 'lucide-react';
import {
  FestiveGarland,
  HangingOrnaments,
  HeroSnow,
  HolidayTree,
} from './HolidayDecor';
import { formatMl, formatWeight, pluralRu } from '../lib/calculators';

interface HeroProps {
  recipeCount: number;
  ibaCatalogCount: number;
  authorCount: number;
  shotCount: number;
  extraUnlockedCount: number;
  pantryRecipeCount: number;
  spiritCount: number;
  guests: number;
  cocktailsPerPerson: number;
  iceTotalGrams: number;
  perPersonMl: number;
}

export function Hero({
  recipeCount,
  ibaCatalogCount,
  authorCount,
  shotCount,
  extraUnlockedCount,
  pantryRecipeCount,
  spiritCount,
  guests,
  cocktailsPerPerson,
  iceTotalGrams,
  perPersonMl,
}: HeroProps) {
  const curatedIbaCount = Math.max(0, recipeCount - extraUnlockedCount - authorCount);
  const authorCocktailCount = Math.max(0, authorCount - shotCount);
  const extraText =
    extraUnlockedCount > 0
      ? ` и ещё ${extraUnlockedCount} ${pluralRu(extraUnlockedCount, 'рецепт', 'рецепта', 'рецептов')} из полного каталога`
      : '';
  return (
    <section className="hero" id="top">
      <HeroSnow />
      <FestiveGarland />
      <HangingOrnaments />
      <div className="hero__glow hero__glow--one" aria-hidden="true" />
      <div className="hero__glow hero__glow--two" aria-hidden="true" />
      <HolidayTree className="hero__tree" />
      <div className="container hero__inner">
        <div className="hero__copy reveal">
          <div className="hero__topline">
            <div className="eyebrow">
              <span className="eyebrow__line" aria-hidden="true" />
              31 декабря · домашний бар
            </div>
            <span className="holiday-tag">
              <Sparkles size={12} strokeWidth={2} aria-hidden="true" />
              С Новым годом!
            </span>
          </div>
          <h1>
            Новый год{' '}
            <br />
            <em>со вкусом</em>
          </h1>
          <p className="hero__lead">
            {recipeCount} {pluralRu(recipeCount, 'рецепт', 'рецепта', 'рецептов')} в
            подборке: {curatedIbaCount}{' '}
            {pluralRu(curatedIbaCount, 'рецепт', 'рецепта', 'рецептов')} IBA с вашей полки,{' '}
            {authorCocktailCount}{' '}
            {pluralRu(authorCocktailCount, 'авторский коктейль', 'авторских коктейля', 'авторских коктейлей')}{' '}
            и {shotCount} {pluralRu(shotCount, 'шот', 'шота', 'шотов')} — с Ягером, текилой,
            джином, водкой и не только{extraText}. В запасе — все {ibaCatalogCount} рецепта IBA:
            добавьте новый алкоголь, и подходящие коктейли откроются сами.
          </p>
          <div className="hero__actions">
            <a className="button button--gold" href="#catalog">
              Выбрать коктейль
              <ArrowDown size={18} aria-hidden="true" />
            </a>
            <a className="button button--ghost" href="#calculator">
              Рассчитать вечер
            </a>
          </div>
          <dl className="hero__stats" aria-label="Коротко о подборке">
            <div>
              <dt>{ibaCatalogCount}</dt>
              <dd>
                рецепта
                <br />
                IBA в базе
              </dd>
            </div>
            <div>
              <dt>{spiritCount}</dt>
              <dd>
                {pluralRu(spiritCount, 'напиток', 'напитка', 'напитков')}
                <br />
                на полке
              </dd>
            </div>
            <div>
              <dt>{pantryRecipeCount}</dt>
              <dd>
                без лишних
                <br />
                покупок
              </dd>
            </div>
          </dl>
        </div>

        <div className="hero-art reveal reveal--delay" aria-hidden="true">
          <div className="hero-art__ring hero-art__ring--outer" />
          <div className="hero-art__ring hero-art__ring--inner" />
          <svg className="hero-art__glass" viewBox="0 0 460 540" fill="none">
            <defs>
              <linearGradient id="heroDrink" x1="170" y1="150" x2="302" y2="320">
                <stop offset="0" stopColor="#ffd77f" />
                <stop offset="0.5" stopColor="#f1a84a" />
                <stop offset="1" stopColor="#ba5f27" />
              </linearGradient>
              <linearGradient id="heroGlass" x1="120" y1="120" x2="340" y2="380">
                <stop offset="0" stopColor="#ffffff" stopOpacity="0.75" />
                <stop offset="0.5" stopColor="#ffffff" stopOpacity="0.14" />
                <stop offset="1" stopColor="#ffffff" stopOpacity="0.5" />
              </linearGradient>
              <radialGradient id="heroHalo" cx="50%" cy="48%" r="50%">
                <stop offset="0" stopColor="#e9b967" stopOpacity="0.3" />
                <stop offset="0.65" stopColor="#9f5138" stopOpacity="0.12" />
                <stop offset="1" stopColor="#081412" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="heroOrange" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#ffd57b" />
                <stop offset="1" stopColor="#df6f36" />
              </linearGradient>
              <filter id="heroBlur" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="16" />
              </filter>
            </defs>

            <circle cx="230" cy="270" r="222" fill="url(#heroHalo)" />
            <ellipse
              cx="230"
              cy="456"
              rx="148"
              ry="20"
              fill="#000000"
              fillOpacity="0.36"
              filter="url(#heroBlur)"
            />

            <g className="hero-art__sparkles">
              <path d="M74 174l4 10 10 4-10 4-4 10-4-10-10-4 10-4 4-10Z" fill="#efc57c" />
              <path d="M388 132l3 8 8 3-8 3-3 8-3-8-8-3 8-3 3-8Z" fill="#f5d9a3" />
              <circle cx="399" cy="264" r="3.5" fill="#e9b967" fillOpacity="0.75" />
              <circle cx="84" cy="338" r="3" fill="#f3d7a3" fillOpacity="0.65" />
              <circle cx="122" cy="94" r="2.4" fill="#ffffff" fillOpacity="0.55" />
              <circle cx="344" cy="418" r="2.8" fill="#e9b967" fillOpacity="0.7" />
            </g>

            {/* Ножка и основание */}
            <path d="M230 342v102" stroke="url(#heroGlass)" strokeWidth="7" strokeLinecap="round" />
            <ellipse
              cx="230"
              cy="447"
              rx="76"
              ry="13"
              fill="#ffffff"
              fillOpacity="0.08"
              stroke="url(#heroGlass)"
              strokeWidth="3.5"
            />
            <ellipse
              cx="230"
              cy="444"
              rx="48"
              ry="6"
              fill="#ffffff"
              fillOpacity="0.12"
            />

            {/* Чаша */}
            <path
              d="M105 156h250c-2 95-42 177-125 192-83-15-123-97-125-192Z"
              fill="#ffffff"
              fillOpacity="0.045"
              stroke="url(#heroGlass)"
              strokeWidth="3.2"
            />
            <path
              d="M125 184h210c-10 76-43 137-105 149-62-12-95-73-105-149Z"
              fill="url(#heroDrink)"
            />
            <path
              d="M125 184h210c-3 24-8 47-17 68-39 5-74 2-104-9-29-10-56-26-79-46-4-4-7-8-10-13Z"
              fill="#ffe2a1"
              fillOpacity="0.18"
            />
            <ellipse cx="230" cy="184" rx="105" ry="14" fill="#ffe6af" fillOpacity="0.58" />
            <ellipse
              cx="230"
              cy="156"
              rx="125"
              ry="17"
              fill="#ffffff"
              fillOpacity="0.06"
              stroke="url(#heroGlass)"
              strokeWidth="3"
            />

            {/* Блики на стекле */}
            <path
              d="M134 180c6 59 27 105 69 131"
              stroke="#ffffff"
              strokeOpacity="0.55"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <path
              d="M324 186c-5 53-26 98-64 123"
              stroke="#ffffff"
              strokeOpacity="0.2"
              strokeWidth="3"
              strokeLinecap="round"
            />

            {/* Пузырьки */}
            <g fill="#fff3ce" fillOpacity="0.68">
              <circle cx="185" cy="250" r="4" />
              <circle cx="212" cy="290" r="2.7" />
              <circle cx="280" cy="232" r="3.3" />
              <circle cx="255" cy="272" r="5.1" />
              <circle cx="307" cy="204" r="2.4" />
              <circle cx="164" cy="210" r="2.8" />
            </g>

            {/* Апельсиновый слайс на кромке */}
            <g transform="rotate(17 333 158)">
              <circle cx="333" cy="158" r="45" fill="#8c4d1f" />
              <circle cx="333" cy="158" r="42" fill="url(#heroOrange)" />
              <circle cx="333" cy="158" r="34" fill="#ffe4a4" fillOpacity="0.95" />
              <g stroke="#e79b47" strokeWidth="3" strokeLinecap="round">
                <path d="M333 127v62" />
                <path d="M302 158h62" />
                <path d="M311 136l44 44" />
                <path d="M355 136l-44 44" />
              </g>
              <circle cx="333" cy="158" r="7" fill="#fff1cf" />
            </g>

            {/* Веточка розмарина */}
            <g stroke="#82b59b" strokeLinecap="round">
              <path d="M153 160c-11-29-8-55 9-82" strokeWidth="3" />
              <path d="M157 131c-15-1-24-7-28-18M158 116c12-2 21-9 25-19M153 147c-12-2-20-7-24-15M151 104c9-5 15-12 17-22M153 89c-8-5-11-12-11-21" strokeWidth="2.6" />
            </g>
          </svg>

          <div className="hero-note hero-note--ice">
            <span className="hero-note__icon">
              <Snowflake size={18} strokeWidth={1.8} />
            </span>
            <span>
              <small>Льда на вечер</small>
              <b>{formatWeight(iceTotalGrams, 1)}</b>
            </span>
          </div>
          <div className="hero-note hero-note--people">
            <span className="hero-note__icon">
              <Wine size={18} strokeWidth={1.8} />
            </span>
            <span>
              <small>
                На человека · {guests} {pluralRu(guests, 'гость', 'гостя', 'гостей')}
              </small>
              <b>{formatMl(perPersonMl)}</b>
            </span>
          </div>
          <div className="hero-stamp">
            <Martini size={16} strokeWidth={1.8} />
            <span>
              План: {cocktailsPerPerson}{' '}
              {pluralRu(cocktailsPerPerson, 'коктейль', 'коктейля', 'коктейлей')} на человека
            </span>
          </div>
        </div>
      </div>
      <div className="hero__bottom-line container" aria-hidden="true">
        <span>18+</span>
        <span className="hero__bottom-greeting">✦ С Новым годом! ✦</span>
        <span>Рецепты International Bartenders Association</span>
      </div>
    </section>
  );
}
