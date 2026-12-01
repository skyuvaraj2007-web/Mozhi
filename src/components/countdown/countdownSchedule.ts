/**
 * Pure Asia/Kolkata (IST, UTC+05:30) schedule calculator for Mozhi's Midnight Birthday Experience.
 * Uses absolute epoch timestamps so behavior is identical regardless of device timezone.
 *
 * Schedule:
 * - Before 2026-12-01 23:59:50 IST: live-countdown (shows immediately on open)
 * - 23:59:50 – 23:59:59 IST: final-countdown (10..1)
 * - 00:00:00 – 00:00:09 IST (02 Dec 2026): midnight-celebration (fireworks + heart explosion)
 * - 00:00:10 – 00:00:17 IST (02 Dec 2026): birthday-splash ("19 CHEERS & MILES TO GO AHEAD", 8s)
 * - At or after 00:00:18 IST: after (Screen 01 Welcome page)
 */

export const FINAL_TEN_START_MS = Date.parse('2026-12-01T23:59:50+05:30');
export const MIDNIGHT_MS = Date.parse('2026-12-02T00:00:00+05:30');
export const CELEBRATION_END_MS = Date.parse('2026-12-02T00:00:10+05:30');
export const SPLASH_END_MS = Date.parse('2026-12-02T00:00:18+05:30');

export type CountdownPhase =
  | 'live-countdown'
  | 'final-countdown'
  | 'midnight-celebration'
  | 'birthday-splash'
  | 'after';

export interface CountdownState {
  phase: CountdownPhase;
  isActiveIntro: boolean;
  remainingMs: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  /** 10 down to 1 during `final-countdown`, otherwise null */
  finalSecond: number | null;
  /** 0..10000 ms elapsed since midnight during `midnight-celebration` */
  celebrationElapsedMs: number;
  /** 0..8000 ms elapsed during `birthday-splash` */
  splashElapsedMs: number;
}

export function getCountdownState(nowMs: number = Date.now()): CountdownState {
  if (nowMs < FINAL_TEN_START_MS) {
    const remainingMs = Math.max(0, MIDNIGHT_MS - nowMs);
    return {
      phase: 'live-countdown',
      isActiveIntro: true,
      remainingMs,
      ...splitDuration(remainingMs),
      finalSecond: null,
      celebrationElapsedMs: 0,
      splashElapsedMs: 0,
    };
  }

  if (nowMs < MIDNIGHT_MS) {
    const remainingMs = Math.max(0, MIDNIGHT_MS - nowMs);
    const finalSecond = Math.min(10, Math.max(1, Math.ceil(remainingMs / 1000)));
    return {
      phase: 'final-countdown',
      isActiveIntro: true,
      remainingMs,
      ...splitDuration(remainingMs),
      finalSecond,
      celebrationElapsedMs: 0,
      splashElapsedMs: 0,
    };
  }

  if (nowMs < CELEBRATION_END_MS) {
    return {
      phase: 'midnight-celebration',
      isActiveIntro: true,
      remainingMs: 0,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      finalSecond: null,
      celebrationElapsedMs: nowMs - MIDNIGHT_MS,
      splashElapsedMs: 0,
    };
  }

  if (nowMs < SPLASH_END_MS) {
    return {
      phase: 'birthday-splash',
      isActiveIntro: true,
      remainingMs: 0,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      finalSecond: null,
      celebrationElapsedMs: 0,
      splashElapsedMs: nowMs - CELEBRATION_END_MS,
    };
  }

  return {
    phase: 'after',
    isActiveIntro: false,
    remainingMs: 0,
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    finalSecond: null,
    celebrationElapsedMs: 0,
    splashElapsedMs: 0,
  };
}

function splitDuration(ms: number): {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
} {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  return { days, hours, minutes, seconds };
}
