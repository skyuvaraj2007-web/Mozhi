import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { createDefaultScreenMusicConfig } from '../config/assets';
import {
  fetchResolvedAssets,
  fetchScreenMusicConfig,
  type ResolvedAsset,
} from '../services/assetService';
import type { ScreenMusicConfigMap, StageId } from '../types';

const VOLUME_STORAGE_KEY = 'lusu_bg_volume';
const SIGNED_URL_REFRESH_MS = 45 * 60 * 1000; // Refresh before 1-hour (3600s) signed URL expiry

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

export const AudioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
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

  const bgAudioRef = useRef<HTMLAudioElement | null>(null);
  const currentStoragePathRef = useRef<string | null>(null);
  const currentUrlRef = useRef<string | null>(null);
  const isVoicePlayingRef = useRef(false);

  const refreshAssets = useCallback(async () => {
    try {
      const [resolved, musicCfg] = await Promise.all([
        fetchResolvedAssets(),
        fetchScreenMusicConfig(),
      ]);
      setAssets(resolved);
      setScreenMusicConfig(musicCfg);
    } catch {
      // Fallback to placeholders if network fails
    }
  }, []);

  useEffect(() => {
    void refreshAssets();
    const refreshTimer = window.setInterval(() => {
      void refreshAssets();
    }, SIGNED_URL_REFRESH_MS);
    return () => {
      window.clearInterval(refreshTimer);
    };
  }, [refreshAssets]);

  // Unlock audio capability only after first explicit visitor interaction
  useEffect(() => {
    if (hasInteracted) return;
    const markInteracted = () => setHasInteracted(true);
    window.addEventListener('pointerdown', markInteracted, { once: true });
    window.addEventListener('keydown', markInteracted, { once: true });
    return () => {
      window.removeEventListener('pointerdown', markInteracted);
      window.removeEventListener('keydown', markInteracted);
    };
  }, [hasInteracted]);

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
    stageMusic?.enabled && stageMusic?.storagePath ? stageMusic.storagePath : null;
  const stageTrackUrl =
    stageMusic?.enabled && stageMusic?.signedUrl ? stageMusic.signedUrl : null;
  const stageVolume = stageMusic ? stageMusic.volume : 0.45;
  const effectiveVolume = Math.min(1, Math.max(0, stageVolume * visitorVolume));

  // Stop previous track & load new screen track when stage or track path changes
  useEffect(() => {
    if (
      currentStoragePathRef.current === stageStoragePath &&
      Boolean(stageTrackUrl) === Boolean(bgAudioRef.current)
    ) {
      // Same underlying track: update volume & refresh URL only if paused (never reset active playback)
      if (bgAudioRef.current) {
        bgAudioRef.current.volume = effectiveVolume;
        if (stageTrackUrl && currentUrlRef.current !== stageTrackUrl && bgAudioRef.current.paused) {
          bgAudioRef.current.src = stageTrackUrl;
          currentUrlRef.current = stageTrackUrl;
        }
      }
      return;
    }

    // Stop previous screen's track immediately (no overlapping audio)
    if (bgAudioRef.current) {
      bgAudioRef.current.pause();
      bgAudioRef.current.src = '';
      bgAudioRef.current = null;
    }
    currentStoragePathRef.current = stageStoragePath;
    currentUrlRef.current = stageTrackUrl;

    if (!stageTrackUrl) {
      setIsBgPlaying(false);
      return;
    }

    const audio = new Audio(stageTrackUrl);
    audio.loop = true;
    audio.volume = effectiveVolume;
    bgAudioRef.current = audio;

    if (hasInteracted && !isBgMuted && !isVoicePlayingRef.current) {
      audio
        .play()
        .then(() => setIsBgPlaying(true))
        .catch(() => setIsBgPlaying(false));
    } else {
      setIsBgPlaying(false);
    }

    return () => {
      // Cleanup on unmount
    };
  }, [stageStoragePath, stageTrackUrl, effectiveVolume, hasInteracted, isBgMuted]);

  // Start playback once visitor interacts if not muted and track is loaded
  useEffect(() => {
    const audio = bgAudioRef.current;
    if (!audio || !stageTrackUrl) return;
    audio.volume = effectiveVolume;

    if (hasInteracted && !isBgMuted && !isVoicePlayingRef.current && audio.paused) {
      audio
        .play()
        .then(() => setIsBgPlaying(true))
        .catch(() => setIsBgPlaying(false));
    }
  }, [hasInteracted, isBgMuted, stageTrackUrl, effectiveVolume]);

  // Ensure audio stops on provider unmount
  useEffect(() => {
    return () => {
      if (bgAudioRef.current) {
        bgAudioRef.current.pause();
        bgAudioRef.current = null;
      }
    };
  }, []);

  const toggleBgMusic = useCallback(() => {
    setHasInteracted(true);
    const audio = bgAudioRef.current;
    if (!audio || !stageTrackUrl) {
      setIsBgMuted((prev) => !prev);
      setIsBgPlaying(false);
      return;
    }

    if (isBgPlaying || !isBgMuted) {
      audio.pause();
      setIsBgPlaying(false);
      setIsBgMuted(true);
    } else {
      setIsBgMuted(false);
      if (!isVoicePlayingRef.current) {
        audio
          .play()
          .then(() => setIsBgPlaying(true))
          .catch(() => setIsBgPlaying(false));
      }
    }
  }, [isBgPlaying, isBgMuted, stageTrackUrl]);

  const pauseBgForVoice = useCallback(() => {
    isVoicePlayingRef.current = true;
    const audio = bgAudioRef.current;
    if (audio && !audio.paused) {
      audio.pause();
      setIsBgPlaying(false);
    }
  }, []);

  const resumeBgAfterVoice = useCallback(() => {
    isVoicePlayingRef.current = false;
    const audio = bgAudioRef.current;
    if (audio && stageTrackUrl && hasInteracted && !isBgMuted) {
      audio
        .play()
        .then(() => setIsBgPlaying(true))
        .catch(() => setIsBgPlaying(false));
    }
  }, [stageTrackUrl, hasInteracted, isBgMuted]);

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
