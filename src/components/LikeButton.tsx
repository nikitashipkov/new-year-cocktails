import { Heart } from 'lucide-react';

interface LikeButtonProps {
  active: boolean;
  count: number;
  onToggle: () => void;
  label: string;
  text?: string;
  alwaysShowCount?: boolean;
  variant?: 'overlay' | 'inline' | 'wide';
}

export function LikeButton({
  active,
  count,
  onToggle,
  label,
  text,
  alwaysShowCount = false,
  variant = 'inline',
}: LikeButtonProps) {
  return (
    <button
      type="button"
      className={`like-button like-button--${variant}${active ? ' is-active' : ''}`}
      aria-pressed={active}
      aria-label={label}
      onClick={onToggle}
    >
      <Heart
        aria-hidden="true"
        size={variant === 'wide' ? 20 : 18}
        strokeWidth={2}
        fill={active ? 'currentColor' : 'none'}
      />
      {text ? <span className="like-button__text">{text}</span> : null}
      {alwaysShowCount || count > 0 ? (
        <span className="like-button__count" aria-hidden="true">
          {count}
        </span>
      ) : null}
    </button>
  );
}
