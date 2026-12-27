import { ExternalLink, Martini } from 'lucide-react';
import { IBA_EXTRACTED_AT, IBA_SOURCE, IBA_TOTAL_ON_SITE } from '../data/recipes';
import { HolidayTree } from './HolidayDecor';

const REPOSITORY_URL = 'https://github.com/nikitashipkov/new-year-cocktails';

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-main">
          <div>
            <a className="brand brand--footer" href="#top" aria-label="Полка 2027 — наверх">
              <span className="brand__mark" aria-hidden="true">
                <Martini size={19} strokeWidth={1.9} />
              </span>
              <span className="brand__text">
                <b>Полка</b>
                <small>Новый год · 2027</small>
              </span>
            </a>
            <p className="footer-tagline">
              Домашний бар без пафоса: рецепты, расчёты и место, чтобы каждый выбрал своё.
            </p>
          </div>
          <a
            className="button button--ghost-dark button--small"
            href={REPOSITORY_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            Исходный код на GitHub
            <ExternalLink size={14} aria-hidden="true" />
          </a>
        </div>

        <div className="footer-holiday">
          <div className="footer-holiday__copy">
            <span className="footer-holiday__kicker">31 декабря · Новый год · 2027</span>
            <p className="footer-holiday__script">С Новым годом!</p>
            <p className="footer-holiday__text">
              Пусть вечер будет вкусным, компания — весёлой, а льда и хорошего настроения
              хватит на всех.
            </p>
          </div>
          <div className="footer-holiday__art" aria-hidden="true">
            <span className="footer-holiday__spark footer-holiday__spark--one">✦</span>
            <HolidayTree className="footer-tree" />
            <span className="footer-holiday__spark footer-holiday__spark--two">✦</span>
            <span className="footer-holiday__spark footer-holiday__spark--three">✦</span>
            <span className="footer-holiday__spark footer-holiday__spark--four">✧</span>
          </div>
        </div>

        <div className="footer-notes">
          <div>
            <b>Откуда рецепты</b>
            <p>
              Официальный каталог{' '}
              <a href={IBA_SOURCE} target="_blank" rel="noopener noreferrer">
                IBA World
              </a>
              . В базе — все {IBA_TOTAL_ON_SITE} рецепта IBA: 44 открыты с исходной полки, ещё 58
              откроются, когда добавите нужный алкоголь. У каждого коктейля есть ссылка на
              первоисточник; фотографии принадлежат IBA World. Три рецепта с Ягермейстером —
              авторские, вне IBA.
            </p>
            <p className="footer-meta">Срез каталога: {IBA_EXTRACTED_AT}</p>
          </div>
          <div>
            <b>18+ и без лишних подвигов</b>
            <p>
              Алкоголь — только для совершеннолетних. Не садитесь за руль, чередуйте коктейли с
              водой и едой, а слабый алкогольный запах — не повод наливать до краёв. Если кто-то
              из компании не пьёт, на полке всегда найдётся содовая с лаймом.
            </p>
          </div>
        </div>

        <div className="footer-bottom">
          <span>Полка · Новый год 2027</span>
          <span>Собрано для своей компании</span>
        </div>
      </div>
    </footer>
  );
}
