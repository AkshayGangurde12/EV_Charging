/**
 * ChargingContext — single source of truth for the active charging session.
 *
 * Key design decisions:
 *  - Simulation is accelerated: 1 real second = SPEED_MULTIPLIER simulated seconds.
 *    At 60× speed a 50 kW / 60 kWh session (20%→80%) completes in ~43 s of real time.
 *  - The interval is started / stopped entirely inside startTimer / stopTimer.
 *    Status changes are the only thing that triggers those calls, via a ref-based
 *    effect so we never have stale-closure bugs.
 *  - History is written to AsyncStorage only on terminal states (Completed / Stopped),
 *    deduplicated by session id.
 */

import React, {
  createContext,
  useContext,
  useRef,
  useState,
  useEffect,
  useCallback,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ── Constants ─────────────────────────────────────────────────────────────────
const HISTORY_KEY       = '@yano:charging_history_v2';
const TICK_MS           = 1000;   // wall-clock tick interval
const SPEED_MULTIPLIER  = 60;     // 1 real second = 60 simulated seconds (demo acceleration)
const BATTERY_KWH       = 60;     // assumed battery size for all vehicles

// ── Status enum ───────────────────────────────────────────────────────────────
export const SESSION_STATUS = {
  PREPARING : 'Preparing',
  CHARGING  : 'Charging',
  PAUSED    : 'Paused',
  COMPLETED : 'Completed',
  STOPPED   : 'Stopped',
};

// ── Utilities ─────────────────────────────────────────────────────────────────
const uuid = () =>
  'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });

export const fmtDuration = (totalSeconds) => {
  const s = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${String(sec).padStart(2, '0')}s`;
  return `${sec}s`;
};

// ── Context ───────────────────────────────────────────────────────────────────
const ChargingContext = createContext(null);

export const ChargingProvider = ({ children }) => {
  const [session, setSession]           = useState(null);
  const [history, setHistory]           = useState([]);
  const [historyLoaded, setHistoryLoaded] = useState(false);

  // Refs — survive re-renders without causing them
  const intervalRef = useRef(null);
  const statusRef   = useRef(null); // tracks current status to avoid stale closures

  // ── History persistence ───────────────────────────────────────────────────
  useEffect(() => {
    AsyncStorage.getItem(HISTORY_KEY)
      .then((raw) => { if (raw) setHistory(JSON.parse(raw)); })
      .catch(() => {})
      .finally(() => setHistoryLoaded(true));
  }, []);

  const persistHistory = useCallback((entries) => {
    AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(entries)).catch(() => {});
  }, []);

  const addToHistory = useCallback((entry) => {
    setHistory((prev) => {
      if (prev.some((h) => h.id === entry.id)) return prev; // deduplicate
      const next = [entry, ...prev];
      persistHistory(next);
      return next;
    });
  }, [persistHistory]);

  // ── Timer ─────────────────────────────────────────────────────────────────
  const stopTimer = useCallback(() => {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const startTimer = useCallback(() => {
    stopTimer(); // guarantee no duplicate
    intervalRef.current = setInterval(() => {
      setSession((prev) => {
        if (!prev || prev.status !== SESSION_STATUS.CHARGING) {
          // Status changed between ticks — stop the interval on next render cycle
          return prev;
        }

        // Simulated seconds elapsed this tick
        const simSecs    = SPEED_MULTIPLIER;
        const kwhPerTick = (prev.charger.speedKw / 3600) * simSecs;
        const newEnergy  = Math.min(prev.energyKwh + kwhPerTick, prev.targetEnergyKwh);

        // Battery percentage interpolated linearly
        const energyFraction = newEnergy / prev.targetEnergyKwh;
        const newBattery     = Math.min(
          prev.startBattery + energyFraction * (prev.targetBattery - prev.startBattery),
          prev.targetBattery
        );
        const newProgressPct  = Math.min(energyFraction * 100, 100);
        const newElapsed      = prev.elapsedSeconds + simSecs; // simulated elapsed
        const newCost         = parseFloat((newEnergy * prev.charger.pricePerUnit).toFixed(2));

        // Remaining time (simulated seconds)
        const kwhLeft    = Math.max(prev.targetEnergyKwh - newEnergy, 0);
        const secsLeft   = kwhLeft > 0
          ? Math.round((kwhLeft / prev.charger.speedKw) * 3600)
          : 0;

        const completed  = newEnergy >= prev.targetEnergyKwh - 0.0001;

        return {
          ...prev,
          energyKwh      : parseFloat(newEnergy.toFixed(4)),
          batteryPct     : parseFloat(newBattery.toFixed(1)),
          progressPct    : parseFloat(newProgressPct.toFixed(1)),
          elapsedSeconds : newElapsed,
          costRs         : newCost,
          secsRemaining  : secsLeft,
          status         : completed ? SESSION_STATUS.COMPLETED : SESSION_STATUS.CHARGING,
        };
      });
    }, TICK_MS);
  }, [stopTimer]);

  // ── React to status changes ───────────────────────────────────────────────
  useEffect(() => {
    if (!session) return;

    const st = session.status;
    statusRef.current = st;

    if (st === SESSION_STATUS.CHARGING) {
      startTimer();
    } else {
      stopTimer();

      // Persist terminal sessions
      if (st === SESSION_STATUS.COMPLETED || st === SESSION_STATUS.STOPPED) {
        addToHistory({
          ...session,
          endedAt      : new Date().toISOString(),
          durationLabel: fmtDuration(session.elapsedSeconds),
        });
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.status]);

  // Cleanup on unmount
  useEffect(() => () => stopTimer(), [stopTimer]);

  // ── Public API ─────────────────────────────────────────────────────────────
  const startSession = useCallback((params) => {
    // Block if session already running
    const cur = statusRef.current;
    if (cur && cur !== SESSION_STATUS.COMPLETED && cur !== SESSION_STATUS.STOPPED) return;

    const { charger, station, vehicle, startBattery, targetBattery } = params;
    const rangePct         = targetBattery - startBattery;
    const targetEnergyKwh  = (rangePct / 100) * BATTERY_KWH;
    const totalSimSecs     = Math.round((targetEnergyKwh / charger.speedKw) * 3600);

    setSession({
      id             : uuid(),
      charger,
      station,
      vehicle        : vehicle || 'My EV',
      startBattery,
      targetBattery,
      targetEnergyKwh,
      energyKwh      : 0,
      batteryPct     : startBattery,
      progressPct    : 0,
      elapsedSeconds : 0,
      secsRemaining  : totalSimSecs,
      costRs         : 0,
      status         : SESSION_STATUS.PREPARING,
      startedAt      : new Date().toISOString(),
    });

    // Transition Preparing → Charging after 2 s
    setTimeout(() => {
      setSession((prev) =>
        prev?.status === SESSION_STATUS.PREPARING
          ? { ...prev, status: SESSION_STATUS.CHARGING }
          : prev
      );
    }, 2000);
  }, []);

  const pauseSession = useCallback(() => {
    setSession((prev) =>
      prev?.status === SESSION_STATUS.CHARGING
        ? { ...prev, status: SESSION_STATUS.PAUSED }
        : prev
    );
  }, []);

  const resumeSession = useCallback(() => {
    setSession((prev) =>
      prev?.status === SESSION_STATUS.PAUSED
        ? { ...prev, status: SESSION_STATUS.CHARGING }
        : prev
    );
  }, []);

  const stopSession = useCallback(() => {
    setSession((prev) =>
      prev &&
      prev.status !== SESSION_STATUS.COMPLETED &&
      prev.status !== SESSION_STATUS.STOPPED
        ? { ...prev, status: SESSION_STATUS.STOPPED }
        : prev
    );
  }, []);

  // Jump immediately to 100 % (demo "Complete Now" button)
  const completeNow = useCallback(() => {
    setSession((prev) => {
      if (!prev) return prev;
      if (prev.status === SESSION_STATUS.COMPLETED || prev.status === SESSION_STATUS.STOPPED) return prev;
      return {
        ...prev,
        energyKwh    : prev.targetEnergyKwh,
        batteryPct   : prev.targetBattery,
        progressPct  : 100,
        secsRemaining: 0,
        costRs       : parseFloat((prev.targetEnergyKwh * prev.charger.pricePerUnit).toFixed(2)),
        status       : SESSION_STATUS.COMPLETED,
      };
    });
  }, []);

  const clearSession = useCallback(() => {
    stopTimer();
    statusRef.current = null;
    setSession(null);
  }, [stopTimer]);

  const clearHistory = useCallback(async () => {
    setHistory([]);
    try { await AsyncStorage.removeItem(HISTORY_KEY); } catch (_) {}
  }, []);

  return (
    <ChargingContext.Provider
      value={{
        session,
        history,
        historyLoaded,
        startSession,
        pauseSession,
        resumeSession,
        stopSession,
        completeNow,
        clearSession,
        clearHistory,
        fmtDuration,
      }}
    >
      {children}
    </ChargingContext.Provider>
  );
};

export const useCharging = () => {
  const ctx = useContext(ChargingContext);
  if (!ctx) throw new Error('useCharging must be used inside ChargingProvider');
  return ctx;
};
