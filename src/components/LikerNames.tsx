import { Heart } from 'lucide-react';

interface LikerNamesProps {
  names: string[];
  prefix?: string;
  className?: string;
  alwaysShow?: boolean;
}

export function LikerNames({
  names,
  prefix = 'Лайкнули',
  className,
  alwaysShow = false,
}: LikerNamesProps) {
  const unique = [...new Set(names.map((name) => name.trim()).filter(Boolean))].sort(
    (a, b) => a.localeCompare(b, 'ru'),
  );

  if (unique.length === 0 && !alwaysShow) return null;

  return (
    <div className={`liker-names${className ? ` ${className}` : ''}`}>
      <Heart size={12} aria-hidden="true" fill="currentColor" />
      <span>
        {unique.length > 0 ? (
          <>
            {prefix}: <b>{unique.join(', ')}</b>
          </>
        ) : (
          'Пока никто не лайкнул'
        )}
      </span>
    </div>
  );
}
