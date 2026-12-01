import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { createDefaultScreenMusicConfig, STAGE_ORDER } from '../config/assets';
import {
  fetchResolvedAssets,
  fetchScreenMusicConfig,
  type ResolvedAsset,
} from '../services/assetService';
import type { ScreenMusicConfigMap, StageId } from '../types';

const VOLUME_STORAGE_KEY = 'lusu_bg_volume';
const SIGNED_URL_REFRESH_MS = 45 * 60 * 1000; // Refresh before 1-hour signed URL expiry
const CROSSFADE_DURATION_MS = 2500; // 2.5s cinematic crossfade between tracks
const VOICE_FADE_DOWN_MS = 500;
const VOICE_FADE_UP_MS = 800;

interface AudioContextValue {
  isBgPlaying: boolean;
  isBgMuted: boolean;
  hasBgTrack: boolean;
  visitorVolume: number;
  setVisitorVolume: (vol: number) => void;
  toggleBgMusic: () => void;
  pauseBgForVoice: () => void;
  resumeBgAfterVoice: () => void;
  activeStage: StageId;
  setActiveStage: (stage: StageId) => void;
  assets: Record<string, ResolvedAsset>;
  screenMusicConfig: ScreenMusicConfigMap;
  refreshAssets: () => Promise<void>;
}

const AudioContext = createContext<AudioContextValue | null>(null);

function cleanupAudioElement(audio: HTMLAudioElement | null) {
  if (!audio) return;
  try {
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
  } catch {
    // Ignore cleanup errors in non-browser test environments
  }
}

export const AudioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  const isAdminRoute =
    location.pathname === '/admin' || location.pathname.startsWith('/admin/');

  const [assets, setAssets] = useState<Record<string, ResolvedAsset>>({});
  const [screenMusicConfig, setScreenMusicConfig] = useState<ScreenMusicConfigMap>(
    createDefaultScreenMusicConfig
  );
  const [activeStage, setActiveStage] = useState<StageId>('welcome');
  const [isBgPlaying, setIsBgPlaying] = useState(false);
  const [isBgMuted, setIsBgMuted] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [visitorVolume, setVisitorVolumeState] = useState<number>(() => {
    try {
      const saved = localStorage.getItem(VOLUME_STORAGE_KEY);
      if (saved !== null) {
        const parsed = Number.parseFloat(saved);
        if (Number.isFinite(parsed)) return Math.min(1, Math.max(0, parsed));
      }
    } catch {
      // Ignore storage errors
    }
    return 1;
  });

  // Persistent primary audio element + transient crossfade-out & preload elements
  const primaryAudioRef = useRef<HTMLAudioElement | null>(null);
  const fadingOutAudioRef = useRef<HTMLAudioElement | null>(null);
  const preloadAudioRef = useRef<HTMLAudioElement | null>(null);
  const fadeTimerRef = useRef<number | null>(null);

  const currentStoragePathRef = useRef<string | null>(null);
  const currentUrlRef = useRef<string | null>(null);
  const isVoicePlayingRef = useRef(false);

  const cancelActiveFade = useCallback(() => {
    if (fadeTimerRef.current !== null) {
      window.clearInterval(fadeTimerRef.current);
      fadeTimerRef.current = null;
    }
    if (fadingOutAudioRef.current) {
      cleanupAudioElement(fadingOutAudioRef.current);
      fadingOutAudioRef.current = null;
    }
  }, []);

  const runVolumeRamp = useCallback(
    (
      durationMs: number,
      onStep: (progress: number) => void,
      onComplete?: () => void
    ) => {
      if (fadeTimerRef.current !== null) {
        window.clearInterval(fadeTimerRef.current);
        fadeTimerRef.current = null;
      }

      if (durationMs <= 0) {
        onStep(1);
        onComplete?.();
        return;
      }

      const start = Date.now();
      fadeTimerRef.current = window.setInterval(() => {
        const elapsed = Date.now() - start;
        const progress = Math.min(1, elapsed / durationMs);
        onStep(progress);
        if (progress >= 1) {
          if (fadeTimerRef.current !== null) {
            window.clearInterval(fadeTimerRef.current);
            fadeTimerRef.current = null;
          }
          onComplete?.();
        }
      }, 40);
    },
    []
  );

  const refreshAssets = useCallback(async () => {
    try {
      const [resolved, musicCfg] = await Promise.all([
        fetchResolvedAssets(),
        isAdminRoute ? Promise.resolve(createDefaultScreenMusicConfig()) : fetchScreenMusicConfig(),
      ]);
      setAssets(resolved);
      if (!isAdminRoute) {
        setScreenMusicConfig(musicCfg);
      }
    } catch {
      // Fallback to placeholders if network fails
    }
  }, [isAdminRoute]);

  useEffect(() => {
    if (isAdminRoute) return;
    void refreshAssets();
    const refreshTimer = window.setInterval(() => {
      void refreshAssets();
    }, SIGNED_URL_REFRESH_MS);
    return () => {
      window.clearInterval(refreshTimer);
    };
  }, [isAdminRoute, refreshAssets]);

  // Immediately stop & clean up all visitor audio when entering /admin routes
  useEffect(() => {
    if (!isAdminRoute) return;
    cancelActiveFade();
    cleanupAudioElement(primaryAudioRef.current);
    primaryAudioRef.current = null;
    cleanupAudioElement(preloadAudioRef.current);
    preloadAudioRef.current = null;
    currentStoragePathRef.current = null;
    currentUrlRef.current = null;
    setIsBgPlaying(false);
  }, [isAdminRoute, cancelActiveFade]);

  // Unlock audio capability only after first explicit visitor interaction (never on /admin)
  useEffect(() => {
    if (isAdminRoute || hasInteracted) return;
    const markInteracted = () => setHasInteracted(true);
    window.addEventListener('pointerdown', markInteracted, { once: true });
    window.addEventListener('keydown', markInteracted, { once: true });
    return () => {
      window.removeEventListener('pointerdown', markInteracted);
      window.removeEventListener('keydown', markInteracted);
    };
  }, [isAdminRoute, hasInteracted]);

  const setVisitorVolume = useCallback((vol: number) => {
    const clamped = Math.min(1, Math.max(0, vol));
    setVisitorVolumeState(clamped);
    try {
      localStorage.setItem(VOLUME_STORAGE_KEY, String(clamped));
    } catch {
      // Ignore
    }
  }, []);

  const stageMusic = screenMusicConfig[activeStage];
  const stageStoragePath =
    !isAdminRoute && stageMusic?.enabled && stageMusic?.storagePath
      ? stageMusic.storagePath
      : null;
  const stageTrackUrl =
    !isAdminRoute && stageMusic?.enabled && stageMusic?.signedUrl ? stageMusic.signedUrl : null;
  const stageVolume = stageMusic ? stageMusic.volume : 0.45;
  const effectiveVolume = Math.min(1, Math.max(0, stageVolume * visitorVolume));

  // Preload the next screen's enabled music track to avoid transition silence (skip on /admin)
  useEffect(() => {
    if (isAdminRoute) return;
    const idx = STAGE_ORDER.indexOf(activeStage);
    const nextStage = idx >= 0 && idx + 1 < STAGE_ORDER.length ? STAGE_ORDER[idx + 1] : null;
    if (!nextStage) return;

    const nextMusic = screenMusicConfig[nextStage];
    const nextUrl = nextMusic?.enabled && nextMusic?.signedUrl ? nextMusic.signedUrl : null;

    if (!nextUrl || nextMusic.storagePath === stageStoragePath) {
      return;
    }

    try {
      const preloader = new Audio();
      preloader.preload = 'auto';
      preloader.src = nextUrl;
      preloadAudioRef.current = preloader;
    } catch {
      // Ignore preload errors
    }

    return () => {
      if (preloadAudioRef.current) {
        cleanupAudioElement(preloadAudioRef.current);
        preloadAudioRef.current = null;
      }
    };
  }, [isAdminRoute, activeStage, screenMusicConfig, stageStoragePath]);

  // Persistent global audio + 2.5s crossfade on track changes
  useEffect(() => {
    if (isAdminRoute) return;
    // Same underlying track (including signed URL refresh): never restart or reset currentTime
    if (
      currentStoragePathRef.current === stageStoragePath &&
      Boolean(stageTrackUrl) === Boolean(primaryAudioRef.current)
    ) {
      if (primaryAudioRef.current && fadeTimerRef.current === null && !isVoicePlayingRef.current) {
        primaryAudioRef.current.volume = effectiveVolume;
      }
      if (
        primaryAudioRef.current &&
        stageTrackUrl &&
        currentUrlRef.current !== stageTrackUrl &&
        primaryAudioRef.current.paused
      ) {
        primaryAudioRef.current.src = stageTrackUrl;
        currentUrlRef.current = stageTrackUrl;
      }
      return;
    }

    // Track actually changed (different screen track, or switching to/from silence)
    cancelActiveFade();

    const oldAudio = primaryAudioRef.current;
    const oldStartVolume = oldAudio ? oldAudio.volume : 0;
    const wasOldPlaying = Boolean(oldAudio && !oldAudio.paused);

    currentStoragePathRef.current = stageStoragePath;
    currentUrlRef.current = stageTrackUrl;

    // Case 1: Transitioning to silence (no track or disabled)
    if (!stageTrackUrl) {
      primaryAudioRef.current = null;
      setIsBgPlaying(false);

      if (oldAudio && wasOldPlaying) {
        fadingOutAudioRef.current = oldAudio;
        runVolumeRamp(
          1500,
          (progress) => {
            if (fadingOutAudioRef.current) {
              fadingOutAudioRef.current.volume = Math.max(0, oldStartVolume * (1 - progress));
            }
          },
          () => {
            cleanupAudioElement(fadingOutAudioRef.current);
            fadingOutAudioRef.current = null;
          }
        );
      } else {
        cleanupAudioElement(oldAudio);
      }
      return;
    }

    // Case 2: Transitioning to a new track (with 2.5s crossfade if old track was playing)
    if (!primaryAudioRef.current || wasOldPlaying) {
      // Move old playing audio to fadingOutAudioRef and create persistent primary for new track
      if (oldAudio && wasOldPlaying) {
        fadingOutAudioRef.current = oldAudio;
      } else {
        cleanupAudioElement(oldAudio);
      }
      primaryAudioRef.current = new Audio();
    }

    const nextAudio = primaryAudioRef.current;
    nextAudio.src = stageTrackUrl;
    nextAudio.loop = true;

    const shouldPlayNow = hasInteracted && !isBgMuted && !isVoicePlayingRef.current;

    if (!shouldPlayNow) {
      nextAudio.volume = effectiveVolume;
      setIsBgPlaying(false);
      if (fadingOutAudioRef.current) {
        cleanupAudioElement(fadingOutAudioRef.current);
        fadingOutAudioRef.current = null;
      }
      return;
    }

    nextAudio.volume = 0;
    nextAudio
      .play()
      .then(() => {
        setIsBgPlaying(true);
        const fadeDuration = fadingOutAudioRef.current ? CROSSFADE_DURATION_MS : 1200;
        runVolumeRamp(
          fadeDuration,
          (progress) => {
            if (primaryAudioRef.current === nextAudio && !isVoicePlayingRef.current) {
              nextAudio.volume = Math.min(1, effectiveVolume * progress);
            }
            if (fadingOutAudioRef.current) {
              fadingOutAudioRef.current.volume = Math.max(0, oldStartVolume * (1 - progress));
            }
          },
          () => {
            if (fadingOutAudioRef.current) {
              cleanupAudioElement(fadingOutAudioRef.current);
              fadingOutAudioRef.current = null;
            }
          }
        );
      })
      .catch(() => {
        setIsBgPlaying(false);
        if (fadingOutAudioRef.current) {
          cleanupAudioElement(fadingOutAudioRef.current);
          fadingOutAudioRef.current = null;
        }
      });
  }, [
    isAdminRoute,
    stageStoragePath,
    stageTrackUrl,
    effectiveVolume,
    hasInteracted,
    isBgMuted,
    cancelActiveFade,
    runVolumeRamp,
  ]);

  // Start playback once visitor interacts if not muted and track is loaded
  useEffect(() => {
    if (isAdminRoute) return;
    const audio = primaryAudioRef.current;
    if (!audio || !stageTrackUrl) return;

    if (hasInteracted && !isBgMuted && !isVoicePlayingRef.current && audio.paused) {
      audio.volume = 0;
      audio
        .play()
        .then(() => {
          setIsBgPlaying(true);
          runVolumeRamp(1000, (p) => {
            if (primaryAudioRef.current === audio && !isVoicePlayingRef.current) {
              audio.volume = Math.min(1, effectiveVolume * p);
            }
          });
        })
        .catch(() => setIsBgPlaying(false));
    }
  }, [isAdminRoute, hasInteracted, isBgMuted, stageTrackUrl, effectiveVolume, runVolumeRamp]);

  // Clean up all audio resources on provider unmount
  useEffect(() => {
    return () => {
      cancelActiveFade();
      cleanupAudioElement(primaryAudioRef.current);
      primaryAudioRef.current = null;
      cleanupAudioElement(preloadAudioRef.current);
      preloadAudioRef.current = null;
    };
  }, [cancelActiveFade]);

  const toggleBgMusic = useCallback(() => {
    setHasInteracted(true);
    const audio = primaryAudioRef.current;
    if (!audio || !stageTrackUrl) {
      setIsBgMuted((prev) => !prev);
      setIsBgPlaying(false);
      return;
    }

    if (isBgPlaying || !isBgMuted) {
      cancelActiveFade();
      audio.pause();
      setIsBgPlaying(false);
      setIsBgMuted(true);
    } else {
      setIsBgMuted(false);
      if (!isVoicePlayingRef.current) {
        audio.volume = effectiveVolume;
        audio
          .play()
          .then(() => setIsBgPlaying(true))
          .catch(() => setIsBgPlaying(false));
      }
    }
  }, [isBgPlaying, isBgMuted, stageTrackUrl, effectiveVolume, cancelActiveFade]);

  const pauseBgForVoice = useCallback(() => {
    isVoicePlayingRef.current = true;
    const audio = primaryAudioRef.current;
    if (!audio || audio.paused) return;

    const startVol = audio.volume;
    runVolumeRamp(
      VOICE_FADE_DOWN_MS,
      (p) => {
        if (primaryAudioRef.current === audio) {
          audio.volume = Math.max(0, startVol * (1 - p));
        }
      },
      () => {
        if (isVoicePlayingRef.current && primaryAudioRef.current === audio) {
          audio.pause();
          setIsBgPlaying(false);
        }
      }
    );
  }, [runVolumeRamp]);

  const resumeBgAfterVoice = useCallback(() => {
    isVoicePlayingRef.current = false;
    const audio = primaryAudioRef.current;
    if (audio && stageTrackUrl && hasInteracted && !isBgMuted) {
      audio.volume = 0;
      audio
        .play()
        .then(() => {
          setIsBgPlaying(true);
          runVolumeRamp(VOICE_FADE_UP_MS, (p) => {
            if (!isVoicePlayingRef.current && primaryAudioRef.current === audio) {
              audio.volume = Math.min(1, effectiveVolume * p);
            }
          });
        })
        .catch(() => setIsBgPlaying(false));
    }
  }, [stageTrackUrl, hasInteracted, isBgMuted, effectiveVolume, runVolumeRamp]);

  return (
    <AudioContext.Provider
      value={{
        isBgPlaying,
        isBgMuted,
        hasBgTrack: Boolean(stageTrackUrl),
        visitorVolume,
        setVisitorVolume,
        toggleBgMusic,
        pauseBgForVoice,
        resumeBgAfterVoice,
        activeStage,
        setActiveStage,
        assets,
        screenMusicConfig,
        refreshAssets,
      }}
    >
      {children}
    </AudioContext.Provider>
  );
};

export function useAudio(): AudioContextValue {
  const ctx = useContext(AudioContext);
  if (!ctx) {
    throw new Error('useAudio must be used within AudioProvider');
  }
  return ctx;
}
