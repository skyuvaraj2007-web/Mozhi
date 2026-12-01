import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { STAGE_ORDER } from '../config/assets';
import type { StageId } from '../types';

interface JourneyContextValue {
  currentStage: StageId;
  stageIndex: number;
  totalStages: number;
  isTransitioning: boolean;
  birthdayToken: string | null;
  finalToken: string | null;
  advanceTo: (stage: StageId) => void;
  unlockWithBirthdayToken: (token: string) => void;
  unlockWithFinalToken: (token: string) => void;
  replayJourney: () => void;
}

const SESSION_STAGE_KEY = 'lusu_journey_stage';

const JourneyContext = createContext<JourneyContextValue | null>(null);

function isValidStage(value: string | null): value is StageId {
  return Boolean(value && (STAGE_ORDER as readonly string[]).includes(value));
}

export const JourneyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentStage, setCurrentStage] = useState<StageId>(() => {
    try {
      const saved = sessionStorage.getItem(SESSION_STAGE_KEY);
      // Do not allow skipping past gated stages on refresh without token
      if (isValidStage(saved)) {
        const idx = STAGE_ORDER.indexOf(saved);
        if (idx <= 1) return saved;
        // For mid-journey refresh recovery (stages 2..13), allow restoring non-final gated stages
        if (idx < STAGE_ORDER.indexOf('special-photo-gift')) return saved;
      }
    } catch {
      // Ignore storage errors
    }
    return 'welcome';
  });

  const [isTransitioning, setIsTransitioning] = useState(false);
  const [birthdayToken, setBirthdayToken] = useState<string | null>(null);
  const [finalToken, setFinalToken] = useState<string | null>(null);

  useEffect(() => {
    try {
      sessionStorage.setItem(SESSION_STAGE_KEY, currentStage);
    } catch {
      // Ignore storage errors
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentStage]);

  const advanceTo = useCallback(
    (nextStage: StageId) => {
      if (isTransitioning) return;

      // Enforce sequential gating: cannot jump to post-password stages without finalToken
      if (
        (nextStage === 'special-photo-gift' ||
          nextStage === 'constellation' ||
          nextStage === 'treasure-hunt' ||
          nextStage === 'make-a-wish' ||
          nextStage === 'final-reveal') &&
        !finalToken
      ) {
        return;
      }

      setIsTransitioning(true);
      setCurrentStage(nextStage);
      setTimeout(() => {
        setIsTransitioning(false);
      }, 450);
    },
    [isTransitioning, finalToken]
  );

  const unlockWithBirthdayToken = useCallback(
    (token: string) => {
      if (isTransitioning) return;
      setBirthdayToken(token);
      setIsTransitioning(true);
      setCurrentStage('birthday-reveal');
      setTimeout(() => {
        setIsTransitioning(false);
      }, 450);
    },
    [isTransitioning]
  );

  const unlockWithFinalToken = useCallback(
    (token: string) => {
      if (isTransitioning) return;
      setFinalToken(token);
      setIsTransitioning(true);
      setCurrentStage('special-photo-gift');
      setTimeout(() => {
        setIsTransitioning(false);
      }, 450);
    },
    [isTransitioning]
  );

  const replayJourney = useCallback(() => {
    if (isTransitioning) return;
    setIsTransitioning(true);
    setCurrentStage('welcome');
    try {
      sessionStorage.setItem(SESSION_STAGE_KEY, 'welcome');
    } catch {
      // Ignore
    }
    setTimeout(() => {
      setIsTransitioning(false);
    }, 450);
  }, [isTransitioning]);

  const stageIndex = STAGE_ORDER.indexOf(currentStage);

  return (
    <JourneyContext.Provider
      value={{
        currentStage,
        stageIndex,
        totalStages: STAGE_ORDER.length,
        isTransitioning,
        birthdayToken,
        finalToken,
        advanceTo,
        unlockWithBirthdayToken,
        unlockWithFinalToken,
        replayJourney,
      }}
    >
      {children}
    </JourneyContext.Provider>
  );
};

export function useJourney(): JourneyContextValue {
  const ctx = useContext(JourneyContext);
  if (!ctx) {
    throw new Error('useJourney must be used within JourneyProvider');
  }
  return ctx;
}
