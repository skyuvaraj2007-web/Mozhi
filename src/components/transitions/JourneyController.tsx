import React, { Suspense, lazy, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { GalaxyBackground } from '../layout/GalaxyBackground';
import { TopBar } from '../layout/TopBar';
import { useAudio } from '../../context/AudioContext';
import { useJourney } from '../../context/JourneyContext';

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
const FinalRevealPage = lazy(() =>
  import('../../pages/FinalRevealPage').then((m) => ({ default: m.FinalRevealPage }))
);

const StageLoader: React.FC = () => (
  <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center">
    <Loader2 className="w-8 h-8 text-[#80CFFF] animate-spin" />
  </div>
);

export const JourneyController: React.FC = () => {
  const { currentStage } = useJourney();
  const { setActiveStage } = useAudio();

  useEffect(() => {
    setActiveStage(currentStage);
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
      case 'final-reveal':
        return <FinalRevealPage />;
    }
  };

  return (
    <div className="min-h-screen bg-[#080E2A] text-[#F4F2FF] relative overflow-x-hidden">
      <GalaxyBackground />
      <TopBar />

      <main className="relative z-10 pt-16">
        <Suspense fallback={<StageLoader />}>
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStage}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.4, ease: 'easeOut' }}
            >
              {renderStage()}
            </motion.div>
          </AnimatePresence>
        </Suspense>
      </main>
    </div>
  );
};
