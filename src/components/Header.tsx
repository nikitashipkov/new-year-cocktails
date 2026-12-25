import { Martini, UserRound } from 'lucide-react';

interface HeaderProps {
  displayName: string;
  hasNamedProfile: boolean;
  onOpenProfile: () => void;
}

export function Header({ displayName, hasNamedProfile, onOpenProfile }: HeaderProps) {
  const initial = displayName.trim().charAt(0).toUpperCase() || 'Г';

  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <a className="brand" href="#top" aria-label="Полка 2027 — наверх">
          <span className="brand__mark" aria-hidden="true">
            <Martini size={19} strokeWidth={1.9} />
          </span>
          <span className="brand__text">
            <b>Полка</b>
            <small>Новый год · 2027</small>
          </span>
        </a>

        <nav className="site-nav" aria-label="Основная навигация">
          <a href="#shelf">Полка</a>
          <a href="#catalog">Коктейли</a>
          <a href="#calculator">Калькулятор</a>
          <a href="#tools">Приборы</a>
        </nav>

        <button
          type="button"
          className={`profile-chip${hasNamedProfile ? ' is-named' : ''}`}
          onClick={onOpenProfile}
          aria-label={
            hasNamedProfile
              ? `Профиль: ${displayName}. Изменить имя`
              : 'Ввести имя, это необязательно'
          }
        >
          {hasNamedProfile ? (
            <span className="profile-chip__avatar" aria-hidden="true">
              {initial}
            </span>
          ) : (
            <UserRound size={17} aria-hidden="true" />
          )}
          <span className="profile-chip__label">
            {hasNamedProfile ? displayName : 'Ввести имя'}
          </span>
        </button>
      </div>
    </header>
  );
}
