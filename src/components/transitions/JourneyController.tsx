import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { FallingHearts } from '../layout/FallingHearts';
import { GalaxyBackground } from '../layout/GalaxyBackground';
import { TopBar } from '../layout/TopBar';
import { HeartSplashTransition } from './HeartSplashTransition';
import { STAGE_ORDER } from '../../config/assets';
import { useAudio } from '../../context/AudioContext';
import { useJourney } from '../../context/JourneyContext';
import type { StageId } from '../../types';
import { BirthdayCountdownScene } from '../countdown/BirthdayCountdownScene';
import { BirthdaySplash19 } from '../countdown/BirthdaySplash19';
import { getCountdownState } from '../countdown/countdownSchedule';

const stageImporters: Record<StageId, () => Promise<unknown>> = {
  welcome: () => import('../../pages/WelcomePage'),
  'birthday-key': () => import('../../pages/BirthdayKeyPage'),
  'birthday-reveal': () => import('../../pages/BirthdayRevealPage'),
  'little-gift': () => import('../../pages/LittleGiftPage'),
  'balloon-game': () => import('../../pages/BalloonGamePage'),
  memories: () => import('../../pages/MemoriesPage'),
  'personal-gift': () => import('../../pages/PersonalGiftPage'),
  'tea-corner': () => import('../../pages/TeaCornerPage'),
  nicknames: () => import('../../pages/NicknamesPage'),
  poetry: () => import('../../pages/PoetryPage'),
  'secret-messages': () => import('../../pages/SecretMessagesPage'),
  'birthday-cake': () => import('../../pages/BirthdayCakePage'),
  'final-gift': () => import('../../pages/FinalGiftPage'),
  'final-password': () => import('../../pages/FinalPasswordPage'),
  'special-photo-gift': () => import('../../pages/SpecialPhotoGiftPage'),
  constellation: () => import('../../pages/ConstellationPage'),
  'treasure-hunt': () => import('../../pages/TreasureHuntPage'),
  'make-a-wish': () => import('../../pages/MakeAWishPage'),
  'final-reveal': () => import('../../pages/FinalRevealPage'),
};

const WelcomePage = lazy(() =>
  import('../../pages/WelcomePage').then((m) => ({ default: m.WelcomePage }))
);
const BirthdayKeyPage = lazy(() =>
  import('../../pages/BirthdayKeyPage').then((m) => ({ default: m.BirthdayKeyPage }))
);
const BirthdayRevealPage = lazy(() =>
  import('../../pages/BirthdayRevealPage').then((m) => ({ default: m.BirthdayRevealPage }))
);
const LittleGiftPage = lazy(() =>
  import('../../pages/LittleGiftPage').then((m) => ({ default: m.LittleGiftPage }))
);
const BalloonGamePage = lazy(() =>
  import('../../pages/BalloonGamePage').then((m) => ({ default: m.BalloonGamePage }))
);
const MemoriesPage = lazy(() =>
  import('../../pages/MemoriesPage').then((m) => ({ default: m.MemoriesPage }))
);
const PersonalGiftPage = lazy(() =>
  import('../../pages/PersonalGiftPage').then((m) => ({ default: m.PersonalGiftPage }))
);
const TeaCornerPage = lazy(() =>
  import('../../pages/TeaCornerPage').then((m) => ({ default: m.TeaCornerPage }))
);
const NicknamesPage = lazy(() =>
  import('../../pages/NicknamesPage').then((m) => ({ default: m.NicknamesPage }))
);
const PoetryPage = lazy(() =>
  import('../../pages/PoetryPage').then((m) => ({ default: m.PoetryPage }))
);
const SecretMessagesPage = lazy(() =>
  import('../../pages/SecretMessagesPage').then((m) => ({ default: m.SecretMessagesPage }))
);
const BirthdayCakePage = lazy(() =>
  import('../../pages/BirthdayCakePage').then((m) => ({ default: m.BirthdayCakePage }))
);
const FinalGiftPage = lazy(() =>
  import('../../pages/FinalGiftPage').then((m) => ({ default: m.FinalGiftPage }))
);
const FinalPasswordPage = lazy(() =>
  import('../../pages/FinalPasswordPage').then((m) => ({ default: m.FinalPasswordPage }))
);
const SpecialPhotoGiftPage = lazy(() =>
  import('../../pages/SpecialPhotoGiftPage').then((m) => ({ default: m.SpecialPhotoGiftPage }))
);
const ConstellationPage = lazy(() =>
  import('../../pages/ConstellationPage').then((m) => ({ default: m.ConstellationPage }))
);
const TreasureHuntPage = lazy(() =>
  import('../../pages/TreasureHuntPage').then((m) => ({ default: m.TreasureHuntPage }))
);
const MakeAWishPage = lazy(() =>
  import('../../pages/MakeAWishPage').then((m) => ({ default: m.MakeAWishPage }))
);
const FinalRevealPage = lazy(() =>
  import('../../pages/FinalRevealPage').then((m) => ({ default: m.FinalRevealPage }))
);

const StageLoader: React.FC = () => (
  <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center">
    <Loader2 className="w-8 h-8 text-[#80CFFF] animate-spin" />
  </div>
);

interface JourneyControllerProps {
  nowProvider?: () => number;
}

export const JourneyController: React.FC<JourneyControllerProps> = ({
  nowProvider = () => Date.now(),
}) => {
  const { currentStage } = useJourney();
  const { setActiveStage } = useAudio();
  const [splashId, setSplashId] = useState(0);
  const nowProviderRef = useRef(nowProvider);
  useEffect(() => {
    nowProviderRef.current = nowProvider;
  }, [nowProvider]);
  const [countdownState, setCountdownState] = useState(() => getCountdownState(nowProvider()));
  const prevStageRef = useRef<StageId>(currentStage);

  useEffect(() => {
    const update = () => {
      const nowMs = nowProviderRef.current();
      const next = getCountdownState(nowMs);
      setCountdownState(next);
      if (import.meta.env.DEV) {
        console.debug('[LUSU Countdown]', {
          currentIST: new Date(nowMs).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
          targetIST: '02/12/2026, 12:00:00 am IST',
          phase: next.phase,
          remainingMs: next.remainingMs,
          countdownEnabled: next.isActiveIntro,
          renderedComponent: next.isActiveIntro
            ? next.phase === 'birthday-splash'
              ? 'BirthdaySplash19'
              : 'BirthdayCountdownScene'
            : `Stage:${currentStage}`,
        });
      }
    };

    update();
    const timer = window.setInterval(update, 250);
    return () => window.clearInterval(timer);
  }, [currentStage]);

  useEffect(() => {
    setActiveStage(currentStage);

    if (prevStageRef.current !== currentStage) {
      prevStageRef.current = currentStage;
      setSplashId((id) => id + 1);
    }

    // Preload the next screen's JS chunk to prevent transition flicker
    const idx = STAGE_ORDER.indexOf(currentStage);
    const nextStage = idx >= 0 && idx + 1 < STAGE_ORDER.length ? STAGE_ORDER[idx + 1] : null;
    if (nextStage) {
      void stageImporters[nextStage]().catch(() => {
        // Ignore chunk preload error
      });
    }
  }, [currentStage, setActiveStage]);

  const renderStage = () => {
    switch (currentStage) {
      case 'welcome':
        return <WelcomePage />;
      case 'birthday-key':
        return <BirthdayKeyPage />;
      case 'birthday-reveal':
        return <BirthdayRevealPage />;
      case 'little-gift':
        return <LittleGiftPage />;
      case 'balloon-game':
        return <BalloonGamePage />;
      case 'memories':
        return <MemoriesPage />;
      case 'personal-gift':
        return <PersonalGiftPage />;
      case 'tea-corner':
        return <TeaCornerPage />;
      case 'nicknames':
        return <NicknamesPage />;
      case 'poetry':
        return <PoetryPage />;
      case 'secret-messages':
        return <SecretMessagesPage />;
      case 'birthday-cake':
        return <BirthdayCakePage />;
      case 'final-gift':
        return <FinalGiftPage />;
      case 'final-password':
        return <FinalPasswordPage />;
      case 'special-photo-gift':
        return <SpecialPhotoGiftPage />;
      case 'constellation':
        return <ConstellationPage />;
      case 'treasure-hunt':
        return <TreasureHuntPage />;
      case 'make-a-wish':
        return <MakeAWishPage />;
      case 'final-reveal':
        return <FinalRevealPage />;
    }
  };

  if (countdownState.isActiveIntro) {
    if (countdownState.phase === 'birthday-splash') {
      return <BirthdaySplash19 splashElapsedMs={countdownState.splashElapsedMs} />;
    }
    return <BirthdayCountdownScene state={countdownState} />;
  }

  return (
    <div className="min-h-screen bg-[#080E2A] text-[#F4F2FF] relative overflow-x-hidden">
      {/* Continuous galaxy backdrop & global blue/purple falling hearts rain */}
      <GalaxyBackground />
      <FallingHearts />
      <HeartSplashTransition splashId={splashId} targetStage={currentStage} />
      {currentStage === 'welcome' && <TopBar />}

      <main className={`relative z-10 ${currentStage === 'welcome' ? 'pt-16' : ''}`}>
        <Suspense fallback={<StageLoader />}>
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStage}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45, ease: 'easeInOut' }}
            >
              {renderStage()}
            </motion.div>
          </AnimatePresence>
        </Suspense>
      </main>
    </div>
  );
};
