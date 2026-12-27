import {
  Blend,
  Check,
  Citrus,
  Filter,
  GlassWater,
  Hammer,
  Martini,
  Package,
  RotateCcw,
  Ruler,
  Snowflake,
  Soup,
  Utensils,
  Waves,
} from 'lucide-react';
import type { CSSProperties } from 'react';
import type { LucideIcon } from 'lucide-react';
import { pluralRu } from '../lib/calculators';
import type { GlassCount, ToolIcon, ToolItem } from '../lib/tools';

const TOOL_ICONS: Record<ToolIcon, LucideIcon> = {
  blender: Blend,
  jigger: Ruler,
  shaker: Waves,
  mixing: GlassWater,
  spoon: Soup,
  strainer: Filter,
  citrus: Citrus,
  ice: Snowflake,
  knife: Utensils,
  muddler: Hammer,
  bucket: Package,
};

interface ToolsSectionProps {
  tools: ToolItem[];
  glasses: GlassCount[];
  checked: string[];
  onToggle: (id: string) => void;
  onReset: () => void;
}

export function ToolsSection({
  tools,
  glasses,
  checked,
  onToggle,
  onReset,
}: ToolsSectionProps) {
  const validIds = new Set(tools.map((tool) => tool.id));
  const checkedValid = checked.filter((id) => validIds.has(id));
  const progress = tools.length > 0 ? (checkedValid.length / tools.length) * 100 : 0;

  return (
    <section className="section tools-section" id="tools">
      <div className="container">
        <div className="section-heading">
          <div>
            <div className="eyebrow">
              <span className="eyebrow__line" aria-hidden="true" />
              04 · Рабочее место
            </div>
            <h2>
              Что должно быть <em>под рукой</em>
            </h2>
            <p>
              Чек-лист для барной стойки: соберите всё, что понадобится для рецептов выше.
              Отмечайте пункты — прогресс сохранится в браузере.
            </p>
          </div>
        </div>

        <div className="tools-progress panel">
          <div className="tools-progress__copy">
            <span>Готовность барной стойки</span>
            <h3>
              {checkedValid.length} из {tools.length} под рукой
            </h3>
          </div>
          <div
            className="tools-progress__bar"
            role="progressbar"
            aria-label="Готовность приборов"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress)}
          >
            <span style={{ width: `${progress}%` } as CSSProperties} />
          </div>
          <button
            type="button"
            className="text-button"
            onClick={onReset}
            disabled={checkedValid.length === 0}
          >
            <RotateCcw size={14} aria-hidden="true" />
            Сбросить отметки
          </button>
        </div>

        <div className="tools-grid">
          {tools.map((tool) => {
            const Icon = TOOL_ICONS[tool.icon];
            const isChecked = checkedValid.includes(tool.id);
            return (
              <label
                key={tool.id}
                className={`tool-card${isChecked ? ' is-checked' : ''}`}
              >
                <input
                  type="checkbox"
                  className="sr-only"
                  checked={isChecked}
                  onChange={() => onToggle(tool.id)}
                />
                <span className="tool-card__check" aria-hidden="true">
                  <Check size={14} strokeWidth={2.8} />
                </span>
                <span className="tool-card__icon" aria-hidden="true">
                  <Icon size={23} strokeWidth={1.7} />
                </span>
                <span className="tool-card__copy">
                  <span className="tool-card__head">
                    <b>{tool.title}</b>
                    <small>{tool.usageLabel}</small>
                  </span>
                  <span className="tool-card__description">{tool.description}</span>
                </span>
              </label>
            );
          })}
        </div>

        <div className="glasses-panel panel">
          <div className="glasses-panel__head">
            <span className="panel-icon panel-icon--amber" aria-hidden="true">
              <Martini size={22} strokeWidth={1.8} />
            </span>
            <div>
              <span className="calc-card__kicker">Посуда</span>
              <h3>Какие бокалы и рюмки понадобятся</h3>
              <p>
                Не обязательно скупать весь бар: начните с купе и хайбола — они закрывают
                большинство рецептов, а для шотов хватит пары стопок. Остальное можно заменить
                подходящим по объёму бокалом.
              </p>
            </div>
          </div>
          <ul className="glass-list">
            {glasses.map((glass) => (
              <li key={glass.key}>
                <span>{glass.label}</span>
                <small>
                  {glass.count} {pluralRu(glass.count, 'рецепт', 'рецепта', 'рецептов')}
                </small>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
