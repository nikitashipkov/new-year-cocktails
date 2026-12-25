import { useCallback, useEffect, useRef, useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import { CLOUD_ENABLED } from '../config/cloud';
import * as cloud from '../lib/cloud';
import { GUEST_KEY } from '../lib/storage';
import type {
  CloudLikeRow,
  CloudStatus,
  Profile,
  Profiles,
} from '../types';

interface SharedLikesParams {
  profiles: Profiles;
  activeKey: string;
  setProfiles: Dispatch<SetStateAction<Profiles>>;
  notify: (message: string) => void;
}

export interface SharedLikesController {
  enabled: boolean;
  status: CloudStatus;
  rows: CloudLikeRow[];
  cloudReady: boolean;
  activeUserId: string | null;
  retry: () => void;
  pushProfile: (profileKey: string, profile: Profile) => void;
  transferGuestSession: (toKey: string) => void;
}

function emptyProfile(name: string): Profile {
  return { name, likedRecipes: [], likedSpirits: [] };
}

export function useSharedLikes({
  profiles,
  activeKey,
  setProfiles,
  notify,
}: SharedLikesParams): SharedLikesController {
  const [rows, setRows] = useState<CloudLikeRow[]>([]);
  const [rowsLoaded, setRowsLoaded] = useState(false);
  const [activeUserId, setActiveUserId] = useState<string | null>(null);
  const [activating, setActivating] = useState(CLOUD_ENABLED);
  const [pendingWrites, setPendingWrites] = useState(0);
  const [authFailed, setAuthFailed] = useState(false);
  const [readFailed, setReadFailed] = useState(false);
  const [writeFailed, setWriteFailed] = useState(false);
  const [authAttempt, setAuthAttempt] = useState(0);

  const mountedRef = useRef(true);
  const profilesRef = useRef(profiles);
  profilesRef.current = profiles;
  const activeKeyRef = useRef(activeKey);
  activeKeyRef.current = activeKey;
  const notifyRef = useRef(notify);
  notifyRef.current = notify;
  const sessionRef = useRef<cloud.CloudSession | null>(null);
  const sessionKeyRef = useRef<string | null>(null);
  const activatingRef = useRef(CLOUD_ENABLED);
  const offlineNotifiedRef = useRef(false);
  const lastProfileByKeyRef = useRef(new Map<string, Profile>());
  const writeChainRef = useRef<Promise<void>>(Promise.resolve());
  const pushProfileRef = useRef<(profileKey: string, profile: Profile) => void>(() => undefined);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const refreshRows = useCallback(async (): Promise<boolean> => {
    if (!CLOUD_ENABLED) return false;
    try {
      const nextRows = await cloud.fetchAllLikes();
      if (!mountedRef.current) return true;
      setRows(nextRows);
      setRowsLoaded(true);
      setReadFailed(false);
      return true;
    } catch {
      if (mountedRef.current) setReadFailed(true);
      return false;
    }
  }, []);

  // Публичная лента лайков: первичная загрузка, Realtime и резервный polling.
  useEffect(() => {
    if (!CLOUD_ENABLED) return undefined;
    let disposed = false;
    let debounceTimer: number | undefined;

    void refreshRows();

    const unsubscribe = cloud.subscribeToLikes(() => {
      if (debounceTimer) window.clearTimeout(debounceTimer);
      debounceTimer = window.setTimeout(() => {
        if (!disposed) void refreshRows();
      }, 240);
    });

    const poll = window.setInterval(() => {
      if (document.visibilityState === 'visible') void refreshRows();
    }, 15_000);

    const handleOnline = () => {
      void refreshRows();
      setAuthAttempt((value) => value + 1);
    };
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') void refreshRows();
    };

    window.addEventListener('online', handleOnline);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      disposed = true;
      if (debounceTimer) window.clearTimeout(debounceTimer);
      window.clearInterval(poll);
      unsubscribe();
      window.removeEventListener('online', handleOnline);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [refreshRows]);

  // Анонимная сессия и первичное слияние/отправка активного профиля.
  useEffect(() => {
    if (!CLOUD_ENABLED) return undefined;
    let cancelled = false;
    sessionRef.current = null;
    sessionKeyRef.current = null;
    activatingRef.current = true;
    setActiveUserId(null);
    setActivating(true);
    setAuthFailed(false);

    void (async () => {
      try {
        const session = await cloud.ensureProfileSession(activeKey);
        if (cancelled) return;
        sessionRef.current = session;
        sessionKeyRef.current = activeKey;

        const localProfile =
          profilesRef.current[activeKey] ??
          emptyProfile(activeKey === GUEST_KEY ? 'Гость' : 'Гость');
        const mode = cloud.isProfileDirty(activeKey) ? 'authoritative' : 'merge';
        let synced = await cloud.syncProfileWithCloud(session, localProfile, mode);
        if (cancelled) return;

        // Пока шёл первичный обмен, пользователь мог успеть поставить лайк.
        // Объединяем облако со свежим локальным состоянием и отправляем снова.
        const latestLocal = profilesRef.current[activeKey];
        if (latestLocal && latestLocal !== localProfile) {
          const combined = cloud.mergeProfiles(synced, latestLocal);
          synced = await cloud.syncProfileWithCloud(session, combined, 'authoritative');
          if (cancelled) return;
        }

        cloud.setProfileDirty(activeKey, false);
        const pendingAfterSync = lastProfileByKeyRef.current.get(activeKey);
        if (pendingAfterSync) {
          lastProfileByKeyRef.current.delete(activeKey);
          cloud.setProfileDirty(activeKey, true);
        }
        setProfiles((previous) => {
          if (cloud.profilesAreEqual(previous[activeKey], synced)) return previous;
          return { ...previous, [activeKey]: synced };
        });
        setActiveUserId(session.userId);
        activatingRef.current = false;
        setActivating(false);
        setWriteFailed(false);
        offlineNotifiedRef.current = false;
        await refreshRows();
        if (pendingAfterSync && !cancelled) {
          window.setTimeout(() => {
            if (!mountedRef.current) return;
            const latest = profilesRef.current[activeKey] ?? pendingAfterSync;
            pushProfileRef.current(activeKey, latest);
          }, 60);
        }
      } catch {
        if (cancelled) return;
        sessionRef.current = null;
        sessionKeyRef.current = null;
        setActiveUserId(null);
        activatingRef.current = false;
        setActivating(false);
        setAuthFailed(true);
        if (!offlineNotifiedRef.current) {
          offlineNotifiedRef.current = true;
          notifyRef.current(
            'Нет связи с общими лайками. Сохраняем выбор на устройстве и повторим позже.',
          );
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [activeKey, authAttempt, refreshRows, setProfiles]);

  // Переносим голоса остальных локальных профилей (например, из версии 1.0.0).
  useEffect(() => {
    if (!CLOUD_ENABLED || !activeUserId) return undefined;
    let cancelled = false;

    void (async () => {
      for (const [key, profile] of Object.entries(profilesRef.current)) {
        if (cancelled) return;
        if (key === activeKeyRef.current) continue;
        if (profile.likedRecipes.length === 0 && profile.likedSpirits.length === 0) continue;
        try {
          const session = await cloud.ensureProfileSession(key);
          if (cancelled) return;
          const mode = cloud.isProfileDirty(key) ? 'authoritative' : 'merge';
          const synced = await cloud.syncProfileWithCloud(session, profile, mode);
          if (cancelled) return;
          cloud.setProfileDirty(key, false);
          if (!cloud.profilesAreEqual(profilesRef.current[key], synced)) {
            setProfiles((previous) =>
              cloud.profilesAreEqual(previous[key], synced)
                ? previous
                : { ...previous, [key]: synced },
            );
          }
        } catch {
          // Профиль отправится при следующем подключении или смене активного.
        }
      }
      if (!cancelled) await refreshRows();
    })();

    return () => {
      cancelled = true;
    };
  }, [activeUserId, refreshRows, setProfiles]);

  const pushProfile = useCallback(
    (profileKey: string, profile: Profile) => {
      if (!CLOUD_ENABLED) return;
      lastProfileByKeyRef.current.set(profileKey, profile);
      cloud.setProfileDirty(profileKey, true);
      if (activatingRef.current && profileKey === activeKeyRef.current) {
        // Активная сессия сама подхватит последнее состояние после первичного merge.
        return;
      }
      setPendingWrites((value) => value + 1);

      writeChainRef.current = writeChainRef.current.then(async () => {
        const latest = lastProfileByKeyRef.current.get(profileKey);
        if (!latest) {
          if (mountedRef.current) {
            setPendingWrites((value) => Math.max(0, value - 1));
          }
          return;
        }

        try {
          const session =
            sessionKeyRef.current === profileKey && sessionRef.current
              ? sessionRef.current
              : await cloud.ensureProfileSession(profileKey);
          const synced = await cloud.syncProfileWithCloud(session, latest, 'authoritative');

          if (lastProfileByKeyRef.current.get(profileKey) === latest) {
            lastProfileByKeyRef.current.delete(profileKey);
            cloud.setProfileDirty(profileKey, false);
          }

          if (
            mountedRef.current &&
            sessionKeyRef.current === profileKey &&
            activeKeyRef.current === profileKey
          ) {
            setProfiles((previous) =>
              cloud.profilesAreEqual(previous[profileKey], synced)
                ? previous
                : { ...previous, [profileKey]: synced },
            );
          }
          if (mountedRef.current) {
            setWriteFailed(false);
            offlineNotifiedRef.current = false;
          }
          await refreshRows();
        } catch {
          if (mountedRef.current) {
            setWriteFailed(true);
            if (!offlineNotifiedRef.current) {
              offlineNotifiedRef.current = true;
              notifyRef.current(
                'Нет связи с общими лайками. Лайк сохранён — отправим, когда сеть вернётся.',
              );
            }
          }
        } finally {
          if (mountedRef.current) {
            setPendingWrites((value) => Math.max(0, value - 1));
          }
        }
      });
    },
    [refreshRows, setProfiles],
  );

  const transferGuestSession = useCallback((toKey: string) => {
    if (!CLOUD_ENABLED) return;
    cloud.transferCloudSession(GUEST_KEY, toKey);
  }, []);

  const retry = useCallback(() => {
    void refreshRows();
    setAuthAttempt((value) => value + 1);
  }, [refreshRows]);

  pushProfileRef.current = pushProfile;

  let status: CloudStatus;
  if (!CLOUD_ENABLED) status = 'disabled';
  else if (authFailed || readFailed || writeFailed) status = 'offline';
  else if (!rowsLoaded) status = 'connecting';
  else if (activating || !activeUserId) status = 'connecting';
  else if (pendingWrites > 0) status = 'syncing';
  else status = 'online';

  return {
    enabled: CLOUD_ENABLED,
    status,
    rows,
    cloudReady: CLOUD_ENABLED && rowsLoaded && activeUserId !== null,
    activeUserId,
    retry,
    pushProfile,
    transferGuestSession,
  };
}
