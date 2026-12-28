import { useCallback, useEffect, useRef, useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import { CLOUD_ENABLED } from '../config/cloud';
import * as cloud from '../lib/cloud';
import { sanitizePartySettings } from '../lib/storage';
import type {
  CloudStatus,
  PartySettings,
} from '../types';

const PLAN_SESSION_KEY = '__party_plan__';

interface SharedPartyParams {
  party: PartySettings;
  setParty: Dispatch<SetStateAction<PartySettings>>;
  checkedTools: string[];
  setCheckedTools: Dispatch<SetStateAction<string[]>>;
  checkedShopping: string[];
  setCheckedShopping: Dispatch<SetStateAction<string[]>>;
  notify: (message: string) => void;
}

export interface SharedPartyController {
  enabled: boolean;
  status: CloudStatus;
  retry: () => void;
}

function planSignature(
  settings: PartySettings,
  tools: string[],
  shopping: string[],
): string {
  return JSON.stringify({
    settings: sanitizePartySettings(settings),
    tools,
    shopping,
  });
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

export function useSharedParty({
  party,
  setParty,
  checkedTools,
  setCheckedTools,
  checkedShopping,
  setCheckedShopping,
  notify,
}: SharedPartyParams): SharedPartyController {
  const [status, setStatus] = useState<CloudStatus>(
    CLOUD_ENABLED ? 'connecting' : 'disabled',
  );
  const [attempt, setAttempt] = useState(0);

  const partyRef = useRef(party);
  partyRef.current = party;
  const toolsRef = useRef(checkedTools);
  toolsRef.current = checkedTools;
  const shoppingRef = useRef(checkedShopping);
  shoppingRef.current = checkedShopping;
  const notifyRef = useRef(notify);
  notifyRef.current = notify;
  const sessionRef = useRef<cloud.CloudSession | null>(null);
  const initDoneRef = useRef(false);
  const dirtyRef = useRef(false);
  const pushingRef = useRef(false);
  const pushTimerRef = useRef<number | null>(null);
  const ignoreSignatureRef = useRef<string | null>(null);
  const lastSeenSignatureRef = useRef<string | null>(null);
  const offlineNotifiedRef = useRef(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const pushNow = useCallback(async () => {
    if (!CLOUD_ENABLED || pushingRef.current || !dirtyRef.current) return;
    pushingRef.current = true;
    try {
      const session =
        sessionRef.current ?? (await cloud.ensureProfileSession(PLAN_SESSION_KEY));
      sessionRef.current = session;

      while (dirtyRef.current && mountedRef.current) {
        const snapshot: cloud.SharedPlan = {
          version: 1,
          settings: partyRef.current,
          tools: toolsRef.current,
          shopping: shoppingRef.current,
        };
        const snapshotSignature = planSignature(
          snapshot.settings,
          snapshot.tools,
          snapshot.shopping,
        );
        if (mountedRef.current) setStatus('syncing');
        try {
          await cloud.saveSharedPlan(session, snapshot);
        } catch {
          if (mountedRef.current) {
            setStatus('offline');
            if (!offlineNotifiedRef.current) {
              offlineNotifiedRef.current = true;
              notifyRef.current(
                'Нет связи с общим планом. Изменения сохраняются локально и отправятся позже.',
              );
            }
          }
          dirtyRef.current = true;
          break;
        }
        if (
          planSignature(partyRef.current, toolsRef.current, shoppingRef.current) ===
          snapshotSignature
        ) {
          dirtyRef.current = false;
        } else {
          await wait(60);
        }
      }

      if (!dirtyRef.current && mountedRef.current) {
        setStatus('online');
        offlineNotifiedRef.current = false;
      }
    } catch {
      if (mountedRef.current) setStatus('offline');
    } finally {
      pushingRef.current = false;
    }
  }, []);

  const schedulePush = useCallback(() => {
    if (!CLOUD_ENABLED) return;
    if (pushTimerRef.current) window.clearTimeout(pushTimerRef.current);
    pushTimerRef.current = window.setTimeout(() => {
      pushTimerRef.current = null;
      void pushNow();
    }, 420);
  }, [pushNow]);

  // Первичная загрузка общего плана: применить облако или засеять его локальным.
  useEffect(() => {
    if (!CLOUD_ENABLED) return undefined;
    let cancelled = false;
    sessionRef.current = null;
    initDoneRef.current = false;
    setStatus('connecting');

    void (async () => {
      try {
        const session = await cloud.ensureProfileSession(PLAN_SESSION_KEY);
        if (cancelled) return;
        sessionRef.current = session;
        const remote = await cloud.fetchSharedPlan();
        if (cancelled) return;

        if (!remote) {
          await cloud.saveSharedPlan(session, {
            version: 1,
            settings: partyRef.current,
            tools: toolsRef.current,
            shopping: shoppingRef.current,
          });
          if (cancelled) return;
          dirtyRef.current = false;
          initDoneRef.current = true;
          offlineNotifiedRef.current = false;
          setStatus('online');
          return;
        }

        initDoneRef.current = true;
        if (dirtyRef.current) {
          // Пользователь успел что-то изменить, пока шла загрузка.
          schedulePush();
          return;
        }

        const remoteSignature = planSignature(remote.settings, remote.tools, remote.shopping);
        if (
          remoteSignature !==
          planSignature(partyRef.current, toolsRef.current, shoppingRef.current)
        ) {
          ignoreSignatureRef.current = remoteSignature;
          setParty(remote.settings);
          setCheckedTools(remote.tools);
          setCheckedShopping(remote.shopping);
        }
        offlineNotifiedRef.current = false;
        setStatus('online');
      } catch {
        if (cancelled) return;
        initDoneRef.current = false;
        setStatus('offline');
        if (!offlineNotifiedRef.current) {
          offlineNotifiedRef.current = true;
          notifyRef.current(
            'Нет связи с общим планом. Пока считаем и отмечаем приборы на этом устройстве.',
          );
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [attempt, schedulePush, setCheckedShopping, setCheckedTools, setParty]);

  // Любое локальное изменение плана — в очередь на отправку.
  useEffect(() => {
    if (!CLOUD_ENABLED) return;
    const signature = planSignature(party, checkedTools, checkedShopping);
    if (lastSeenSignatureRef.current === null) {
      lastSeenSignatureRef.current = signature;
      return;
    }
    if (lastSeenSignatureRef.current === signature) return;
    lastSeenSignatureRef.current = signature;
    if (ignoreSignatureRef.current === signature) {
      ignoreSignatureRef.current = null;
      return;
    }
    dirtyRef.current = true;
    if (!initDoneRef.current) return;
    schedulePush();
  }, [party, checkedTools, checkedShopping, schedulePush]);

  // Realtime + резервный polling + повтор после возврата сети.
  useEffect(() => {
    if (!CLOUD_ENABLED) return undefined;
    let cancelled = false;
    let debounceTimer: number | undefined;

    const refreshRemote = async () => {
      if (cancelled || dirtyRef.current || pushingRef.current || !initDoneRef.current) return;
      try {
        const remote = await cloud.fetchSharedPlan();
        if (cancelled || !remote || dirtyRef.current || pushingRef.current) return;
        const remoteSignature = planSignature(remote.settings, remote.tools, remote.shopping);
        if (
          remoteSignature ===
          planSignature(partyRef.current, toolsRef.current, shoppingRef.current)
        ) {
          if (mountedRef.current) setStatus('online');
          return;
        }
        ignoreSignatureRef.current = remoteSignature;
        setParty(remote.settings);
        setCheckedTools(remote.tools);
        setCheckedShopping(remote.shopping);
        if (mountedRef.current) setStatus('online');
      } catch {
        // Следующая попытка — по таймеру или после события online.
      }
    };

    const unsubscribe = cloud.subscribeToSharedPlan(() => {
      if (debounceTimer) window.clearTimeout(debounceTimer);
      debounceTimer = window.setTimeout(() => {
        void refreshRemote();
      }, 180);
    });

    const timer = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      if (dirtyRef.current && !pushingRef.current) {
        void pushNow();
      } else if (!initDoneRef.current) {
        setAttempt((value) => value + 1);
      } else {
        void refreshRemote();
      }
    }, 12_000);

    const handleOnline = () => {
      if (!dirtyRef.current && initDoneRef.current) {
        void refreshRemote();
      } else {
        setAttempt((value) => value + 1);
      }
    };
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') void refreshRemote();
    };

    window.addEventListener('online', handleOnline);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      cancelled = true;
      if (debounceTimer) window.clearTimeout(debounceTimer);
      window.clearInterval(timer);
      unsubscribe();
      window.removeEventListener('online', handleOnline);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [pushNow, setCheckedShopping, setCheckedTools, setParty]);

  const retry = useCallback(() => {
    setAttempt((value) => value + 1);
    if (dirtyRef.current) {
      void pushNow();
    }
  }, [pushNow]);

  // Чистим таймер отложенной отправки при размонтировании.
  useEffect(
    () => () => {
      if (pushTimerRef.current) window.clearTimeout(pushTimerRef.current);
    },
    [],
  );

  return {
    enabled: CLOUD_ENABLED,
    status: CLOUD_ENABLED ? status : 'disabled',
    retry,
  };
}
