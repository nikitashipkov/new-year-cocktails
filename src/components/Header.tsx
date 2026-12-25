import {
  Cloud,
  CloudCheck,
  CloudOff,
  Martini,
  RefreshCw,
  UserRound,
} from 'lucide-react';
import type { CloudStatus } from '../types';

interface HeaderProps {
  displayName: string;
  hasNamedProfile: boolean;
  onOpenProfile: () => void;
  cloudEnabled: boolean;
  cloudStatus: CloudStatus;
  onRetryCloud: () => void;
}

const CLOUD_LABELS: Record<
  Exclude<CloudStatus, 'disabled'>,
  { short: string; long: string }
> = {
  online: {
    short: 'Общие лайки',
    long: 'Общие лайки синхронизированы со всеми друзьями',
  },
  syncing: {
    short: 'Синхронизация…',
    long: 'Идёт синхронизация общих лайков',
  },
  connecting: {
    short: 'Подключение…',
    long: 'Подключение к общим лайкам',
  },
  offline: {
    short: 'Нет связи',
    long: 'Нет связи с общими лайками. Нажмите, чтобы повторить',
  },
};

export function Header({
  displayName,
  hasNamedProfile,
  onOpenProfile,
  cloudEnabled,
  cloudStatus,
  onRetryCloud,
}: HeaderProps) {
  const initial = displayName.trim().charAt(0).toUpperCase() || 'Г';
  const cloudLabel = cloudStatus === 'disabled' ? null : CLOUD_LABELS[cloudStatus];
  const cloudIcon =
    cloudStatus === 'online' ? (
      <CloudCheck size={17} aria-hidden="true" />
    ) : cloudStatus === 'offline' ? (
      <CloudOff size={17} aria-hidden="true" />
    ) : cloudStatus === 'syncing' ? (
      <RefreshCw size={15} className="cloud-pill__spinner" aria-hidden="true" />
    ) : (
      <Cloud size={17} aria-hidden="true" />
    );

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

        <div className="header-actions">
          {cloudEnabled && cloudLabel ? (
            cloudStatus === 'offline' ? (
              <button
                type="button"
                className="cloud-pill cloud-pill--offline"
                onClick={onRetryCloud}
                aria-label={cloudLabel.long}
                title={cloudLabel.long}
              >
                {cloudIcon}
                <span className="cloud-pill__text">{cloudLabel.short} · повторить</span>
              </button>
            ) : (
              <span
                className={`cloud-pill cloud-pill--${cloudStatus}`}
                role="status"
                aria-label={cloudLabel.long}
                title={cloudLabel.long}
              >
                {cloudIcon}
                <span className="cloud-pill__text">{cloudLabel.short}</span>
              </span>
            )
          ) : null}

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
      </div>
    </header>
  );
}
