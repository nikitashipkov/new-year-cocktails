import {
  Cloud,
  CloudCheck,
  CloudOff,
  Martini,
  Moon,
  RefreshCw,
  Sun,
  UserRound,
} from 'lucide-react';
import type { CloudStatus, Theme } from '../types';

interface HeaderProps {
  displayName: string;
  hasNamedProfile: boolean;
  onOpenProfile: () => void;
  cloudEnabled: boolean;
  cloudStatus: CloudStatus;
  planStatus: CloudStatus;
  onRetryCloud: () => void;
  theme: Theme;
  onToggleTheme: () => void;
}

type CloudBadgeState = 'online' | 'syncing' | 'connecting' | 'offline' | 'partial';

const CLOUD_LABELS: Record<CloudBadgeState, { short: string; long: string }> = {
  online: {
    short: 'Синхронизировано',
    long: 'Лайки, расчёт гостей, запас и приборы синхронизированы со всеми друзьями',
  },
  syncing: {
    short: 'Синхронизация…',
    long: 'Идёт синхронизация с друзьями',
  },
  connecting: {
    short: 'Подключение…',
    long: 'Подключение к общим данным',
  },
  offline: {
    short: 'Нет связи',
    long: 'Нет связи с общими лайками. Нажмите, чтобы повторить',
  },
  partial: {
    short: 'План локально',
    long: 'Лайки общие, а расчёт и приборы пока только на этом устройстве. Нажмите, чтобы повторить',
  },
};

function resolveCloudBadge(
  cloudStatus: CloudStatus,
  planStatus: CloudStatus,
): CloudBadgeState {
  if (cloudStatus === 'offline') return 'offline';
  if (cloudStatus === 'connecting' || cloudStatus === 'syncing') return cloudStatus;
  if (cloudStatus === 'online') {
    if (planStatus === 'offline') return 'partial';
    if (planStatus === 'connecting') return 'connecting';
    if (planStatus === 'syncing') return 'syncing';
    return 'online';
  }
  return 'connecting';
}

export function Header({
  displayName,
  hasNamedProfile,
  onOpenProfile,
  cloudEnabled,
  cloudStatus,
  planStatus,
  onRetryCloud,
  theme,
  onToggleTheme,
}: HeaderProps) {
  const initial = displayName.trim().charAt(0).toUpperCase() || 'Г';
  const badgeState = cloudEnabled ? resolveCloudBadge(cloudStatus, planStatus) : null;
  const cloudLabel = badgeState ? CLOUD_LABELS[badgeState] : null;
  const canRetry = badgeState === 'offline' || badgeState === 'partial';
  const cloudIcon =
    badgeState === 'online' ? (
      <CloudCheck size={17} aria-hidden="true" />
    ) : badgeState === 'offline' ? (
      <CloudOff size={17} aria-hidden="true" />
    ) : badgeState === 'partial' ? (
      <Cloud size={17} aria-hidden="true" />
    ) : badgeState === 'syncing' ? (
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
          <a href="#shortlist">Шорт-лист</a>
          <a href="#catalog">Коктейли</a>
          <a href="#shortlist-shopping">Покупки</a>
          <a href="#calculator">Калькулятор</a>
          <a href="#tools">Приборы</a>
        </nav>

        <div className="header-actions">
          {cloudEnabled && cloudLabel ? (
            canRetry ? (
              <button
                type="button"
                className={`cloud-pill cloud-pill--${badgeState}`}
                onClick={onRetryCloud}
                aria-label={cloudLabel.long}
                title={cloudLabel.long}
              >
                {cloudIcon}
                <span className="cloud-pill__text">{cloudLabel.short} · повторить</span>
              </button>
            ) : (
              <span
                className={`cloud-pill cloud-pill--${badgeState}`}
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
            className="theme-toggle"
            onClick={onToggleTheme}
            aria-label={theme === 'light' ? 'Включить тёмную тему' : 'Включить светлую тему'}
            title={theme === 'light' ? 'Тёмная тема' : 'Светлая тема'}
          >
            {theme === 'light' ? (
              <Moon size={17} aria-hidden="true" />
            ) : (
              <Sun size={17} aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            className={`profile-chip${hasNamedProfile ? ' is-named' : ''}`}
            onClick={onOpenProfile}
            aria-label={
              hasNamedProfile
                ? `Профиль: ${displayName}. Изменить имя`
                : 'Ввести имя'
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
