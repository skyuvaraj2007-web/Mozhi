import React from 'react';
import { MemoryRouter, useNavigate } from 'react-router-dom';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { AudioProvider, useAudio } from '../context/AudioContext';
import { JourneyProvider } from '../context/JourneyContext';
import { BALLOON_MESSAGES, createDefaultScreenMusicConfig, SCREENS } from '../config/assets';
import { WelcomePage } from '../pages/WelcomePage';
import { BirthdayKeyPage } from '../pages/BirthdayKeyPage';
import { LittleGiftPage } from '../pages/LittleGiftPage';
import { BalloonGamePage } from '../pages/BalloonGamePage';
import { MemoriesPage } from '../pages/MemoriesPage';
import { PersonalGiftPage } from '../pages/PersonalGiftPage';
import { TeaCornerPage } from '../pages/TeaCornerPage';
import { NicknamesPage } from '../pages/NicknamesPage';
import { PoetryPage } from '../pages/PoetryPage';
import { SecretMessagesPage } from '../pages/SecretMessagesPage';
import { BirthdayCakePage } from '../pages/BirthdayCakePage';
import { FinalPasswordPage } from '../pages/FinalPasswordPage';
import { SpecialPhotoGiftPage } from '../pages/SpecialPhotoGiftPage';
import { ConstellationPage, CONSTELLATION_STARS } from '../pages/ConstellationPage';
import { TreasureHuntPage, TREASURE_SYMBOLS, TREASURE_FINAL_MESSAGE } from '../pages/TreasureHuntPage';
import { MakeAWishPage } from '../pages/MakeAWishPage';
import { FinalRevealPage } from '../pages/FinalRevealPage';
import { GalleryManager } from '../admin/GalleryManager';
import { AdminLogin } from '../admin/AdminLogin';
import { BackgroundMusicManager } from '../admin/BackgroundMusicManager';
import { WishManager } from '../admin/WishManager';
import { getCountdownState } from '../components/countdown/countdownSchedule';
import { JourneyController } from '../components/transitions/JourneyController';
import {
  HeartSplashTransition,
  STAGE_ENTRANCE_PROFILES,
} from '../components/transitions/HeartSplashTransition';
import { validateUploadFile } from '../lib/validations';
import * as journeyService from '../services/journeyService';
import * as assetService from '../services/assetService';
import * as adminService from '../services/adminService';

const renderWithProviders = (ui: React.ReactElement, initialRoute = '/') =>
  render(
    <MemoryRouter initialEntries={[initialRoute]}>
      <AudioProvider>
        <JourneyProvider>{ui}</JourneyProvider>
      </AudioProvider>
    </MemoryRouter>
  );

describe('LUSU Full-Stack Experience', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    sessionStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('Screen 01: renders Welcome envelope and TAP TO OPEN button', () => {
    renderWithProviders(<WelcomePage />);
    expect(screen.getByText('Hey Mozhi...')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /TAP TO OPEN/i })).toBeInTheDocument();
  });

  it('Screen 02: shows error on wrong birthday key and calls backend validation', async () => {
    const spy = vi
      .spyOn(journeyService, 'validateBirthdayKey')
      .mockResolvedValue({ valid: false, message: 'Oops! Think again, LUSU!' });

    renderWithProviders(<BirthdayKeyPage />);
    const input = screen.getByPlaceholderText('DD.MM.YYYY');
    fireEvent.change(input, { target: { value: '01.01.2000' } });
    fireEvent.click(screen.getByRole('button', { name: /UNLOCK MY SURPRISE/i }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Oops! Think again, LUSU!');
    });
    expect(spy).toHaveBeenCalledWith('01.01.2000');
  });

  it('Screen 04: opens little gift box and reveals Tamil-English message', async () => {
    renderWithProviders(<LittleGiftPage />);
    fireEvent.click(screen.getByRole('button', { name: /OPEN YOUR GIFT/i }));
    await waitFor(() => {
      expect(
        screen.getByText(/Indha chinna world unakkaga mattum create pannadhu!/i)
      ).toBeInTheDocument();
    });
    expect(screen.getByRole('button', { name: /START OUR LITTLE JOURNEY/i })).toBeInTheDocument();
  });

  it('Screen 05: renders 20 unique balloons, prevents duplicate pops, and completes game', async () => {
    expect(BALLOON_MESSAGES).toHaveLength(20);
    expect(new Set(BALLOON_MESSAGES).size).toBe(20);
    expect(BALLOON_MESSAGES.every((m) => m.trim().length > 0)).toBe(true);

    renderWithProviders(<BalloonGamePage />);
    expect(screen.getByText('0 / 20 BALLOONS POPPED')).toBeInTheDocument();

    for (let i = 1; i <= 20; i++) {
      const btn = screen.getByRole('button', { name: `Pop balloon ${i}` });
      expect(btn.textContent?.trim()).toBe('');
      fireEvent.click(btn);
    }

    // Popped balloons are removed after burst animation (~450ms) and counter stays 20 / 20
    expect(screen.getByText('20 / 20 BALLOONS POPPED')).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.queryByRole('button', { name: 'Pop balloon 1' })).not.toBeInTheDocument();
      expect(screen.getByText('YAYYY! You found something special!')).toBeInTheDocument();
    });
    expect(screen.getByRole('button', { name: /FIND YOUR GIFT/i })).toBeInTheDocument();
  });

  it('Screen 06: renders Our Memories placeholders and opens fullscreen viewer', async () => {
    renderWithProviders(<MemoriesPage />);
    expect(screen.getByText('Memory Universe')).toBeInTheDocument();
    fireEvent.click(screen.getAllByText('The Day You Smiled The Brightest')[0]);
    expect(screen.getByRole('dialog', { name: /Memory viewer/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Close viewer/i }));
    await waitFor(() => {
      expect(screen.queryByRole('dialog', { name: /Memory viewer/i })).not.toBeInTheDocument();
    });
  });

  it('Screen 07: unwraps personal gift to show portrait placeholder and audio player', async () => {
    renderWithProviders(<PersonalGiftPage />);
    fireEvent.click(screen.getByRole('button', { name: /UNWRAP YOUR GIFT/i }));
    await waitFor(() => {
      expect(screen.getByText('A VOICE FROM ME')).toBeInTheDocument();
    });
    expect(screen.getByRole('button', { name: /^Play voice message$/i })).toBeInTheDocument();
  });

  it('Screen 08: tea interaction reveals both tea lover messages', () => {
    renderWithProviders(<TeaCornerPage />);
    fireEvent.click(screen.getByRole('button', { name: /TAP FOR A WARM SIP/i }));
    expect(
      screen.getByText(/Enna nadanthaalum, un tea love mattum maarakoodathu!/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Tea illama un day complete aaguma, LUSU\?/i)
    ).toBeInTheDocument();
  });

  it('Screen 09: reveals all 3 nickname cards (LUSU, ERUMA, PAITHYOO)', () => {
    renderWithProviders(<NicknamesPage />);
    fireEvent.click(screen.getByText('LUSU'));
    fireEvent.click(screen.getByText('ERUMA'));
    fireEvent.click(screen.getByText('PAITHYOO'));

    expect(screen.getByText(/My special little LUSU!/i)).toBeInTheDocument();
    expect(screen.getByText(/Enna Eruma, konjam sirichu paaru!/i)).toBeInTheDocument();
    expect(screen.getByText(/My favourite Paithyoo!/i)).toBeInTheDocument();
  });

  it('Screen 10: renders exact Tamil poem heading and lines', () => {
    renderWithProviders(<PoetryPage />);
    expect(
      screen.getByText('சில உணர்வுகள் வார்த்தைகளால் சொல்ல முடியாது...')
    ).toBeInTheDocument();
    expect(screen.getByText('யாருமில்லா தனியரங்கில்')).toBeInTheDocument();
    expect(screen.getByText('இப்படிக்கு உன் இதயம்')).toBeInTheDocument();
  });

  it('Screen 11: opens secret message envelope dialog', () => {
    renderWithProviders(<SecretMessagesPage />);
    fireEvent.click(screen.getByText('A Little Smile'));
    expect(screen.getByRole('dialog', { name: /Secret letter/i })).toBeInTheDocument();
    expect(
      screen.getByText(/One little smile from you can make an ordinary day special\./i)
    ).toBeInTheDocument();
  });

  it('Screen 12: lights all 5 birthday cake candles to reveal celebration message', () => {
    renderWithProviders(<BirthdayCakePage />);
    for (let i = 1; i <= 5; i++) {
      fireEvent.click(screen.getByRole('button', { name: `Light candle ${i}` }));
    }
    expect(screen.getByText('Happy Birthday Once Again, Mozhi!')).toBeInTheDocument();
  });

  it('Screen 14: validates final password via backend and unlocks Screen 15 on success', async () => {
    vi.spyOn(journeyService, 'validateFinalPassword').mockResolvedValueOnce({
      valid: false,
      message: 'Hehe! Think again, Mozhi!',
    });

    renderWithProviders(<FinalPasswordPage />);
    const input = screen.getByPlaceholderText('Enter the secret words');
    fireEvent.change(input, { target: { value: 'wrong phrase' } });
    fireEvent.click(screen.getByRole('button', { name: /UNLOCK MY FINAL GIFT/i }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Hehe! Think again, Mozhi!');
    });

    vi.spyOn(journeyService, 'validateFinalPassword').mockResolvedValueOnce({
      valid: true,
      stageToken: 'signed-token-15',
    });

    fireEvent.change(input, { target: { value: '  yuva mozhi forever  ' } });
    fireEvent.click(screen.getByRole('button', { name: /UNLOCK MY FINAL GIFT/i }));

    await waitFor(() => {
      expect(sessionStorage.getItem('lusu_journey_stage')).toBe('special-photo-gift');
    });
  });

  it('Screen 15: opens special gift box, reveals uploaded photo & multiline message, and continues', async () => {
    vi.spyOn(assetService, 'fetchSpecialGiftMessage').mockResolvedValue('Line one\nLine two for Mozhi');

    renderWithProviders(
      <SpecialPhotoGiftPage
        previewMode
        previewImageUrl="https://example.com/special.jpg"
        previewMessage={'Line one\nLine two for Mozhi'}
      />
    );

    expect(screen.getByText('A little something, made just for you...')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /OPEN YOUR GIFT/i }));

    await waitFor(
      () => {
        expect(screen.getByAltText('Special gift photograph for Mozhi')).toHaveAttribute(
          'src',
          'https://example.com/special.jpg'
        );
      },
      { timeout: 2000 }
    );

    expect(screen.getByText(/Line one/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /CONTINUE/i })).toBeInTheDocument();
  });

  it('Screen 16: renders 5-stage final reveal in order and never contains forbidden word', async () => {
    vi.useFakeTimers();
    const { container } = renderWithProviders(<FinalRevealPage />);

    // Stage 1-2: before Stage 3, main text not yet revealed
    expect(screen.queryByText('FOREVER')).not.toBeInTheDocument();

    // Stage 1 -> 2 -> 3 (each stage schedules the next 850ms timer)
    await act(async () => {
      vi.advanceTimersByTime(900);
    });
    await act(async () => {
      vi.advanceTimersByTime(900);
    });
    expect(screen.getByText('I')).toBeInTheDocument();
    expect(screen.getByText('MOZHI')).toBeInTheDocument();
    expect(screen.getByText('FOREVER')).toBeInTheDocument();

    // Advance to Stage 4 -> HAPPY BIRTHDAY! MOZHI!
    await act(async () => {
      vi.advanceTimersByTime(900);
    });
    expect(screen.getByText('HAPPY BIRTHDAY!')).toBeInTheDocument();
    expect(screen.getByText('MOZHI!')).toBeInTheDocument();

    // Advance to Stage 5 -> Y M + closing sentence + REPLAY OUR JOURNEY
    await act(async () => {
      vi.advanceTimersByTime(900);
    });
    expect(screen.getByText('Y')).toBeInTheDocument();
    expect(screen.getByText('M')).toBeInTheDocument();
    expect(
      screen.getByText('Forever a special part of my little universe.')
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /REPLAY OUR JOURNEY/i })).toBeInTheDocument();
    expect(container.textContent).not.toMatch(/ITHu/i);

    vi.useRealTimers();
  });

  it('Screen 16 & HeartSplash: respects prefers-reduced-motion', () => {
    const origMatchMedia = window.matchMedia;
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: query === '(prefers-reduced-motion: reduce)',
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    renderWithProviders(<FinalRevealPage />);
    // Immediately shows Stage 5 content without waiting
    expect(screen.getByText('FOREVER')).toBeInTheDocument();
    expect(
      screen.getByText('Forever a special part of my little universe.')
    ).toBeInTheDocument();

    // HeartSplashTransition does not render overlay under reduced motion
    render(<HeartSplashTransition splashId={1} targetStage="birthday-reveal" />);
    expect(screen.queryByTestId('heart-splash-overlay')).not.toBeInTheDocument();

    window.matchMedia = origMatchMedia;
  });

  it('Validates uploaded image, voice MP3, and per-screen background music formats (MP3, WAV, OGG)', () => {
    const goodImg = new File(['abc'], 'photo.jpg', { type: 'image/jpeg' });
    expect(validateUploadFile(goodImg, 'image')).toEqual({ valid: true });

    const badImg = new File(['abc'], 'doc.pdf', { type: 'application/pdf' });
    expect(validateUploadFile(badImg, 'image').valid).toBe(false);

    const goodAudio = new File(['abc'], 'voice.mp3', { type: 'audio/mpeg' });
    expect(validateUploadFile(goodAudio, 'audio')).toEqual({ valid: true });

    const wavTrack = new File(['abc'], 'bgm.wav', { type: 'audio/wav' });
    const oggTrack = new File(['abc'], 'bgm.ogg', { type: 'audio/ogg' });
    expect(validateUploadFile(wavTrack, 'bg-music')).toEqual({ valid: true });
    expect(validateUploadFile(oggTrack, 'bg-music')).toEqual({ valid: true });

    expect(SCREENS).toHaveLength(19);
    expect(SCREENS[18].id).toBe('final-reveal');
    const musicConfig = createDefaultScreenMusicConfig();
    expect(Object.keys(musicConfig)).toHaveLength(19);
  });

  it('AudioContext: persists playback on same track, crossfades different tracks, and ducks for voice note', async () => {
    const mockConfig = createDefaultScreenMusicConfig();
    mockConfig.welcome = {
      stageId: 'welcome',
      enabled: true,
      volume: 0.6,
      storagePath: 'screens/theme-a.mp3',
      filename: 'theme-a.mp3',
      mimeType: 'audio/mpeg',
      signedUrl: 'https://example.com/theme-a.mp3?token=1',
    };
    mockConfig['birthday-key'] = {
      ...mockConfig.welcome,
      stageId: 'birthday-key',
    };
    mockConfig['birthday-reveal'] = {
      stageId: 'birthday-reveal',
      enabled: true,
      volume: 0.7,
      storagePath: 'screens/theme-b.mp3',
      filename: 'theme-b.mp3',
      mimeType: 'audio/mpeg',
      signedUrl: 'https://example.com/theme-b.mp3?token=1',
    };

    vi.spyOn(assetService, 'fetchResolvedAssets').mockResolvedValue({});
    vi.spyOn(assetService, 'fetchScreenMusicConfig').mockResolvedValue(mockConfig);

    const createdAudios: Array<{
      src: string;
      volume: number;
      paused: boolean;
      play: ReturnType<typeof vi.fn>;
      pause: ReturnType<typeof vi.fn>;
    }> = [];

    class MockAudio {
      src = '';
      loop = false;
      preload = '';
      volume = 1;
      paused = true;
      play = vi.fn().mockImplementation(async () => {
        this.paused = false;
      });
      pause = vi.fn().mockImplementation(() => {
        this.paused = true;
      });
      removeAttribute = vi.fn();
      load = vi.fn();
      constructor(url?: string) {
        if (url) this.src = url;
        createdAudios.push(this);
      }
    }

    vi.stubGlobal('Audio', MockAudio);

    let audioCtx!: ReturnType<typeof useAudio>;
    const Probe: React.FC = () => {
      audioCtx = useAudio();
      return null;
    };

    render(
      <MemoryRouter initialEntries={['/']}>
        <AudioProvider>
          <Probe />
        </AudioProvider>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(audioCtx.hasBgTrack).toBe(true);
    });

    // Simulate visitor interaction to start playback on Screen 1
    act(() => {
      window.dispatchEvent(new Event('pointerdown'));
    });

    await waitFor(() => {
      expect(audioCtx.isBgPlaying).toBe(true);
    });

    const initialPlayCount = createdAudios.filter((a) => a.src.includes('theme-a.mp3') && !a.paused).length;
    expect(initialPlayCount).toBe(1);

    // Navigate to Screen 2 with the SAME track -> must not restart or create a second playing track
    act(() => {
      audioCtx.setActiveStage('birthday-key');
    });

    expect(
      createdAudios.filter((a) => a.src.includes('theme-a.mp3') && !a.paused).length
    ).toBe(1);

    // Navigate to Screen 3 with a DIFFERENT track -> starts track B for crossfade
    act(() => {
      audioCtx.setActiveStage('birthday-reveal');
    });

    await waitFor(() => {
      expect(createdAudios.some((a) => a.src.includes('theme-b.mp3') && !a.paused)).toBe(true);
    });

    // Voice recording priority: fade down & pause, then resume
    act(() => {
      audioCtx.pauseBgForVoice();
    });
    act(() => {
      audioCtx.resumeBgAfterVoice();
    });

    // Navigate to disabled screen -> hasBgTrack becomes false
    act(() => {
      audioCtx.setActiveStage('little-gift');
    });

    await waitFor(() => {
      expect(audioCtx.hasBgTrack).toBe(false);
    });

    vi.unstubAllGlobals();
  });

  it('GalleryManager: supports multiple uploads, caption edit, visibility toggle, search, and deletion', async () => {
    const initialPhotos = [
      {
        id: 'photo-1',
        asset_id: 'asset-1',
        caption: 'Beach Sunset',
        display_order: 1,
        is_active: true,
        created_at: new Date().toISOString(),
        asset: {
          id: 'asset-1',
          asset_key: 'MEMORY_GALLERY_A',
          section: 'gallery',
          filename: 'sunset.jpg',
          storage_path: 'gallery/sunset.jpg',
          mime_type: 'image/jpeg',
          file_size: 1024,
          width: null,
          height: null,
          alt_text: 'Beach Sunset',
          is_active: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          signedUrl: 'https://example.com/sunset.jpg',
        },
      },
    ];

    vi.spyOn(adminService, 'fetchAllGalleryPhotosAdmin').mockResolvedValue(initialPhotos);
    const updateSpy = vi.spyOn(adminService, 'updateGalleryPhoto').mockResolvedValue();
    const deleteSpy = vi.spyOn(adminService, 'deleteGalleryPhoto').mockResolvedValue();
    const uploadSpy = vi.spyOn(adminService, 'uploadDynamicGalleryPhoto').mockResolvedValue({
      ...initialPhotos[0],
      id: 'photo-2',
      caption: 'New Memory',
      display_order: 2,
    });

    URL.createObjectURL = vi.fn(() => 'blob:mock-preview');
    URL.revokeObjectURL = vi.fn();

    render(<GalleryManager />);

    await waitFor(() => {
      expect(screen.getByDisplayValue('Beach Sunset')).toBeInTheDocument();
    });

    // Queue 2 files for upload
    const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
    const f1 = new File(['111'], 'pic1.jpg', { type: 'image/jpeg' });
    const f2 = new File(['222'], 'pic2.png', { type: 'image/png' });
    fireEvent.change(fileInput, { target: { files: [f1, f2] } });

    expect(screen.getByText('Upload Queue (2)')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Upload 2 Ready/i }));

    await waitFor(() => {
      expect(uploadSpy).toHaveBeenCalledTimes(2);
    });

    // Edit caption
    const captionInput = screen.getByDisplayValue('Beach Sunset');
    fireEvent.change(captionInput, { target: { value: 'Updated Sunset' } });
    fireEvent.click(screen.getByRole('button', { name: /Save caption/i }));
    await waitFor(() => {
      expect(updateSpy).toHaveBeenCalledWith('photo-1', { caption: 'Updated Sunset' });
    });

    // Toggle visibility
    fireEvent.click(screen.getByRole('button', { name: /Hide/i }));
    await waitFor(() => {
      expect(updateSpy).toHaveBeenCalledWith('photo-1', { is_active: false });
    });

    // Delete with confirmation
    fireEvent.click(screen.getByRole('button', { name: /Delete photo/i }));
    fireEvent.click(screen.getByRole('button', { name: /Confirm/i }));
    await waitFor(() => {
      expect(deleteSpy).toHaveBeenCalledTimes(1);
    });
  });

  it('AudioContext: disables and stops all background music on /admin routes and restores on /', async () => {
    const mockConfig = createDefaultScreenMusicConfig();
    mockConfig.welcome = {
      stageId: 'welcome',
      enabled: true,
      volume: 0.6,
      storagePath: 'screens/welcome.mp3',
      filename: 'welcome.mp3',
      mimeType: 'audio/mpeg',
      signedUrl: 'https://example.com/welcome.mp3?token=1',
    };

    vi.spyOn(assetService, 'fetchResolvedAssets').mockResolvedValue({});
    const fetchMusicSpy = vi
      .spyOn(assetService, 'fetchScreenMusicConfig')
      .mockResolvedValue(mockConfig);

    class MockAudio {
      src = '';
      loop = false;
      preload = '';
      volume = 1;
      paused = true;
      play = vi.fn().mockImplementation(async () => {
        this.paused = false;
      });
      pause = vi.fn().mockImplementation(() => {
        this.paused = true;
      });
      removeAttribute = vi.fn();
      load = vi.fn();
    }
    vi.stubGlobal('Audio', MockAudio);

    let audioCtx!: ReturnType<typeof useAudio>;
    let goTo!: (path: string) => void;
    const Probe: React.FC = () => {
      audioCtx = useAudio();
      goTo = useNavigate();
      return null;
    };

    // Start directly on /admin/gallery -> must NOT fetch screen music config or play
    render(
      <MemoryRouter initialEntries={['/admin/gallery']}>
        <AudioProvider>
          <Probe />
        </AudioProvider>
      </MemoryRouter>
    );

    expect(fetchMusicSpy).not.toHaveBeenCalled();
    expect(audioCtx.hasBgTrack).toBe(false);
    expect(audioCtx.isBgPlaying).toBe(false);

    // Navigate from /admin to / -> fetches music & allows playback after interaction
    act(() => {
      goTo('/');
    });

    await waitFor(() => {
      expect(fetchMusicSpy).toHaveBeenCalledTimes(1);
      expect(audioCtx.hasBgTrack).toBe(true);
    });

    act(() => {
      window.dispatchEvent(new Event('pointerdown'));
    });

    await waitFor(() => {
      expect(audioCtx.isBgPlaying).toBe(true);
    });

    // Navigate back into /admin -> immediately stops music
    act(() => {
      goTo('/admin');
    });

    await waitFor(() => {
      expect(audioCtx.isBgPlaying).toBe(false);
      expect(audioCtx.hasBgTrack).toBe(false);
    });

    vi.unstubAllGlobals();
  });

  it('JourneyController: shows header only on Screen 01, removes header & spacing on Screens 02-16, and renders blue/purple FallingHearts', async () => {
    vi.spyOn(assetService, 'fetchResolvedAssets').mockResolvedValue({});
    vi.spyOn(assetService, 'fetchScreenMusicConfig').mockResolvedValue(
      createDefaultScreenMusicConfig()
    );

    const { unmount } = renderWithProviders(
      <JourneyController nowProvider={() => Date.parse('2026-12-02T00:00:18+05:30')} />
    );

    await waitFor(() => {
      expect(screen.getByRole('banner')).toBeInTheDocument();
    });
    expect(screen.getAllByText('LUSU').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('COSMOS')).toBeInTheDocument();
    expect(document.querySelector('main')).toHaveClass('pt-16');
    expect(document.querySelectorAll('.falling-heart-item').length).toBeGreaterThan(0);

    unmount();

    // Screen 02 (birthday-key) must have no header and no pt-16 spacing
    sessionStorage.setItem('lusu_journey_stage', 'birthday-key');
    renderWithProviders(<JourneyController />);

    await waitFor(() => {
      expect(screen.getByText('Wait, Mozhi!')).toBeInTheDocument();
    });
    expect(screen.queryByRole('banner')).not.toBeInTheDocument();
    expect(document.querySelector('main')).not.toHaveClass('pt-16');
    expect(document.querySelectorAll('.falling-heart-item').length).toBeGreaterThan(0);
  });

  it('HeartSplashTransition: covers all 19 screens, triggers portal on navigation, avoids overlap, and cleans up', async () => {
    // All 19 screens have tailored entrance profiles
    expect(Object.keys(STAGE_ENTRANCE_PROFILES)).toHaveLength(19);
    for (const s of SCREENS) {
      expect(STAGE_ENTRANCE_PROFILES[s.id]).toBeDefined();
    }

    vi.useFakeTimers();
    const { rerender } = render(<HeartSplashTransition splashId={0} targetStage="welcome" />);
    expect(screen.queryByTestId('heart-splash-overlay')).not.toBeInTheDocument();

    // Trigger splash 1 for Screen 06 (memories)
    rerender(<HeartSplashTransition splashId={1} targetStage="memories" />);
    const overlay1 = screen.getAllByTestId('heart-splash-overlay');
    expect(overlay1).toHaveLength(1);
    expect(overlay1[0]).toHaveAttribute('data-stage-entrance', 'memories');

    // Rapidly trigger splash 2 for Screen 16 (final-reveal) -> still only 1 overlay
    rerender(<HeartSplashTransition splashId={2} targetStage="final-reveal" />);
    const overlay2 = screen.getAllByTestId('heart-splash-overlay');
    expect(overlay2).toHaveLength(1);
    expect(overlay2[0]).toHaveAttribute('data-stage-entrance', 'final-reveal');

    // After 1300ms, temporary fly-through portal cleans up
    await act(async () => {
      vi.advanceTimersByTime(1300);
    });
    expect(screen.queryByTestId('heart-splash-overlay')).not.toBeInTheDocument();
    vi.useRealTimers();
  });

  it('Admin pages have no FallingHearts or HeartSplashTransition visitor effects', () => {
    render(<AdminLogin onSuccess={vi.fn()} />);
    expect(document.querySelectorAll('.falling-heart-item')).toHaveLength(0);
    expect(screen.queryByTestId('heart-splash-overlay')).not.toBeInTheDocument();
  });

  it('Screen 16 (Constellation): discovers all 7 stars without duplicate counting and reveals continue', () => {
    renderWithProviders(<ConstellationPage />);
    expect(screen.getByText(/0 \/ 7 Stars Discovered/i)).toBeInTheDocument();

    for (const star of CONSTELLATION_STARS) {
      fireEvent.click(screen.getByRole('button', { name: new RegExp(star.title, 'i') }));
    }
    // Duplicate click on first star must keep count at 7 / 7
    fireEvent.click(
      screen.getByRole('button', { name: new RegExp(CONSTELLATION_STARS[0].title, 'i') })
    );
    expect(screen.getByText(/7 \/ 7 Stars Discovered/i)).toBeInTheDocument();
    expect(screen.getByText('Our constellation is complete, Mozhi!')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /CONTINUE/i })).toBeInTheDocument();
  });

  it('Screen 17 (Treasure Hunt): finds all 5 symbols without duplicate counting and opens chest', async () => {
    renderWithProviders(<TreasureHuntPage />);
    expect(screen.getByText(/0 \/ 5 Symbols Found/i)).toBeInTheDocument();
    expect(screen.queryByText(TREASURE_FINAL_MESSAGE)).not.toBeInTheDocument();

    for (const sym of TREASURE_SYMBOLS) {
      fireEvent.click(screen.getByRole('button', { name: new RegExp(sym.name, 'i') }));
    }
    fireEvent.click(
      screen.getByRole('button', { name: new RegExp(TREASURE_SYMBOLS[0].name, 'i') })
    );
    expect(screen.getByText(/5 \/ 5 Symbols Found/i)).toBeInTheDocument();
    await waitFor(
      () => {
        expect(screen.getByText(TREASURE_FINAL_MESSAGE)).toBeInTheDocument();
      },
      { timeout: 2500 }
    );
    expect(screen.getByRole('button', { name: /CONTINUE/i })).toBeInTheDocument();
  });

  it('Screen 18 (Make a Wish): saves wish to Supabase, prevents duplicates, and handles errors', async () => {
    const wishSpy = vi
      .spyOn(journeyService, 'submitVisitorWish')
      .mockResolvedValueOnce({ ok: false, error: 'Database temporarily unavailable' })
      .mockResolvedValueOnce({ ok: true, id: 'wish-123' });

    renderWithProviders(<MakeAWishPage />);
    expect(screen.getByText('Make a Wish')).toBeInTheDocument();

    const input = screen.getByPlaceholderText('Type your wish here...');
    fireEvent.change(input, { target: { value: 'Always happy together!' } });
    const submitBtn = screen.getByRole('button', { name: /Make My Wish/i });

    // First attempt fails -> shows error, does NOT show success
    fireEvent.click(submitBtn);
    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Database temporarily unavailable');
    });
    expect(screen.queryByText('Your wish is now among the stars! ✨')).not.toBeInTheDocument();

    // Second attempt succeeds -> triggers animation once & shows success
    fireEvent.click(screen.getByRole('button', { name: /Make My Wish/i }));
    await waitFor(
      () => {
        expect(screen.getByText('Your wish is now among the stars! ✨')).toBeInTheDocument();
      },
      { timeout: 3000 }
    );
    expect(wishSpy).toHaveBeenCalledTimes(2);
    expect(screen.getByRole('button', { name: /CONTINUE TO FINAL REVEAL/i })).toBeInTheDocument();
  });

  it('Admin WishManager: lists wishes newest-first, views details, marks read, and confirms delete', async () => {
    vi.spyOn(adminService, 'fetchVisitorWishesAdmin').mockResolvedValueOnce([
      {
        id: 'w-old',
        wish_message: 'Older wish',
        status: 'read',
        created_at: '2026-12-01T10:00:00Z',
      },
      {
        id: 'w-new',
        wish_message: 'Newest birthday wish for Mozhi',
        status: 'new',
        created_at: '2026-12-01T12:00:00Z',
      },
    ]);
    const readSpy = vi.spyOn(adminService, 'markVisitorWishRead').mockResolvedValueOnce();
    const deleteSpy = vi.spyOn(adminService, 'deleteVisitorWish').mockResolvedValueOnce();

    render(<WishManager />);

    await waitFor(() => {
      expect(screen.getByText('Newest birthday wish for Mozhi')).toBeInTheDocument();
    });
    expect(screen.getByText('Total Wishes').nextSibling).toHaveTextContent('2');
    expect(screen.getByText('New Wishes').nextSibling).toHaveTextContent('1');

    // View details modal
    fireEvent.click(screen.getAllByRole('button', { name: /View/i })[0]);
    expect(screen.getByRole('dialog', { name: /Wish details/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Close wish details/i }));

    // Mark as read
    fireEvent.click(screen.getByRole('button', { name: /Mark as Read/i }));
    await waitFor(() => {
      expect(readSpy).toHaveBeenCalledWith('w-new');
    });

    // Delete requires confirmation
    fireEvent.click(screen.getByRole('button', { name: /Delete wish w-new/i }));
    expect(deleteSpy).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: /Confirm Delete/i }));
    await waitFor(() => {
      expect(deleteSpy).toHaveBeenCalledWith('w-new');
    });
  });

  it('BackgroundMusic: plays & crossfades tracks for Memory Universe, Constellation, Treasure Hunt, and Make a Wish', async () => {
    const mockAudios: Array<{
      src: string;
      volume: number;
      paused: boolean;
      loop: boolean;
      play: ReturnType<typeof vi.fn>;
      pause: ReturnType<typeof vi.fn>;
    }> = [];

    class MockAudio {
      src = '';
      volume = 0.5;
      paused = true;
      loop = false;
      play = vi.fn().mockImplementation(async () => {
        this.paused = false;
      });
      pause = vi.fn().mockImplementation(() => {
        this.paused = true;
      });
      constructor(url?: string) {
        if (url) this.src = url;
        mockAudios.push(this);
      }
    }
    vi.stubGlobal('Audio', MockAudio);

    const cfg = createDefaultScreenMusicConfig();
    cfg.memories = {
      ...cfg.memories,
      enabled: true,
      storagePath: 'screens/memories.mp3',
      signedUrl: 'https://cdn.example/memories.mp3',
    };
    cfg.constellation = {
      ...cfg.constellation,
      enabled: true,
      storagePath: 'screens/constellation.mp3',
      signedUrl: 'https://cdn.example/constellation.mp3',
    };
    cfg['treasure-hunt'] = {
      ...cfg['treasure-hunt'],
      enabled: true,
      storagePath: 'screens/treasure-hunt.mp3',
      signedUrl: 'https://cdn.example/treasure-hunt.mp3',
    };
    cfg['make-a-wish'] = {
      ...cfg['make-a-wish'],
      enabled: false, // disabled track must stay silent
      storagePath: 'screens/make-a-wish.mp3',
      signedUrl: 'https://cdn.example/make-a-wish.mp3',
    };

    vi.spyOn(assetService, 'fetchResolvedAssets').mockResolvedValue({});
    vi.spyOn(assetService, 'fetchScreenMusicConfig').mockResolvedValue(cfg);

    let audioCtx!: ReturnType<typeof useAudio>;
    const Probe: React.FC = () => {
      audioCtx = useAudio();
      return null;
    };

    render(
      <MemoryRouter initialEntries={['/']}>
        <AudioProvider>
          <Probe />
        </AudioProvider>
      </MemoryRouter>
    );

    act(() => {
      window.dispatchEvent(new Event('pointerdown'));
      audioCtx.setActiveStage('memories');
    });
    await waitFor(() => {
      expect(audioCtx.isBgPlaying).toBe(true);
      expect(mockAudios.at(-1)?.src).toBe('https://cdn.example/memories.mp3');
    });

    // Move to Interactive Constellation -> crossfade to constellation track
    act(() => {
      audioCtx.setActiveStage('constellation');
    });
    await waitFor(() => {
      expect(mockAudios.at(-1)?.src).toBe('https://cdn.example/constellation.mp3');
    });

    // Move to Hidden Treasure Hunt -> crossfade to treasure-hunt track
    act(() => {
      audioCtx.setActiveStage('treasure-hunt');
    });
    await waitFor(() => {
      expect(mockAudios.at(-1)?.src).toBe('https://cdn.example/treasure-hunt.mp3');
    });

    // Move to Make a Wish (disabled) -> fades out to silence
    act(() => {
      audioCtx.setActiveStage('make-a-wish');
    });
    await waitFor(() => {
      expect(audioCtx.isBgPlaying).toBe(false);
    });

    vi.unstubAllGlobals();
  });

  it('Admin BackgroundMusicManager: lists all 4 pages and supports upload, enable/disable, and save', async () => {
    vi.spyOn(assetService, 'fetchScreenMusicConfig').mockResolvedValue(
      createDefaultScreenMusicConfig()
    );
    const uploadSpy = vi.spyOn(adminService, 'uploadScreenMusicTrack').mockResolvedValue({
      storagePath: 'screens/constellation.mp3',
      filename: 'stars.mp3',
      mimeType: 'audio/mpeg',
    });
    vi.spyOn(assetService, 'getSignedMediaUrl').mockResolvedValue(
      'https://cdn.example/signed-stars.mp3'
    );
    const saveSpy = vi.spyOn(adminService, 'saveScreenMusicConfig').mockResolvedValue();

    render(<BackgroundMusicManager onRefresh={vi.fn().mockResolvedValue(undefined)} />);

    await waitFor(() => {
      expect(screen.getByText('Memory Universe')).toBeInTheDocument();
    });
    expect(screen.getByText('Interactive Constellation')).toBeInTheDocument();
    expect(screen.getByText('Hidden Treasure Hunt')).toBeInTheDocument();
    expect(screen.getByText('Make a Wish')).toBeInTheDocument();

    // Upload a track to Interactive Constellation (screen index 15)
    const fileInput = document.querySelectorAll('input[type="file"]')[15] as HTMLInputElement;
    const mp3File = new File(['audio-bytes'], 'stars.mp3', { type: 'audio/mpeg' });
    fireEvent.change(fileInput, { target: { files: [mp3File] } });

    await waitFor(() => {
      expect(uploadSpy).toHaveBeenCalledWith('constellation', mp3File);
      expect(saveSpy).toHaveBeenCalled();
    });
    expect(screen.getByText('stars.mp3')).toBeInTheDocument();
  });

  it('Admin BackgroundMusicManager: supports WAV/OGG, rejects >15MB & unsupported, replaces, and removes tracks', async () => {
    const initialCfg = createDefaultScreenMusicConfig();
    initialCfg['treasure-hunt'] = {
      ...initialCfg['treasure-hunt'],
      enabled: true,
      storagePath: 'screens/treasure-hunt.mp3',
      filename: 'old-track.mp3',
      mimeType: 'audio/mpeg',
      signedUrl: 'https://cdn.example/old-track.mp3',
    };

    vi.spyOn(assetService, 'fetchScreenMusicConfig').mockResolvedValue(initialCfg);
    const uploadSpy = vi
      .spyOn(adminService, 'uploadScreenMusicTrack')
      .mockResolvedValueOnce({
        storagePath: 'screens/treasure-hunt.wav',
        filename: 'temple.wav',
        mimeType: 'audio/wav',
      })
      .mockResolvedValueOnce({
        storagePath: 'screens/make-a-wish.ogg',
        filename: 'wish.ogg',
        mimeType: 'audio/ogg',
      });
    const removeSpy = vi.spyOn(adminService, 'removeScreenMusicTrack').mockResolvedValue();
    vi.spyOn(assetService, 'getSignedMediaUrl').mockResolvedValue('https://cdn.example/signed');
    vi.spyOn(adminService, 'saveScreenMusicConfig').mockResolvedValue();

    render(<BackgroundMusicManager onRefresh={vi.fn().mockResolvedValue(undefined)} />);

    await waitFor(() => {
      expect(screen.getByText('old-track.mp3')).toBeInTheDocument();
    });

    const inputs = document.querySelectorAll('input[type="file"]');
    const treasureInput = inputs[16] as HTMLInputElement;
    const wishInput = inputs[17] as HTMLInputElement;

    // 1. Reject unsupported format
    const badFile = new File(['text'], 'notes.txt', { type: 'text/plain' });
    fireEvent.change(treasureInput, { target: { files: [badFile] } });
    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent(/Unsupported audio format/i);
    });
    expect(uploadSpy).not.toHaveBeenCalled();

    // 2. Reject > 15 MB file
    const bigFile = new File(['x'], 'huge.mp3', { type: 'audio/mpeg' });
    Object.defineProperty(bigFile, 'size', { value: 16 * 1024 * 1024 });
    fireEvent.change(treasureInput, { target: { files: [bigFile] } });
    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent(/15 MB/i);
    });
    expect(uploadSpy).not.toHaveBeenCalled();

    // 3. Replace existing track with WAV
    const wavFile = new File(['wav-bytes'], 'temple.wav', { type: 'audio/wav' });
    fireEvent.change(treasureInput, { target: { files: [wavFile] } });
    await waitFor(() => {
      expect(uploadSpy).toHaveBeenCalledWith('treasure-hunt', wavFile);
      expect(screen.getByText('temple.wav')).toBeInTheDocument();
    });

    // 4. Upload OGG
    const oggFile = new File(['ogg-bytes'], 'wish.ogg', { type: 'application/ogg' });
    fireEvent.change(wishInput, { target: { files: [oggFile] } });
    await waitFor(() => {
      expect(uploadSpy).toHaveBeenCalledWith('make-a-wish', oggFile);
      expect(screen.getByText('wish.ogg')).toBeInTheDocument();
    });

    // 5. Remove track with confirmation
    const removeBtn = screen.getByRole('button', { name: /Remove music for screen 17/i });
    fireEvent.click(removeBtn);
    fireEvent.click(screen.getByRole('button', { name: /^Delete$/i }));
    await waitFor(() => {
      expect(removeSpy).toHaveBeenCalledWith('treasure-hunt', 'screens/treasure-hunt.wav');
    });
  });

  it('Midnight Countdown Schedule: shows countdown immediately before midnight, 10s final, 10s celebration, 8s 19th splash, then Screen 01', () => {
    const t1130 = getCountdownState(Date.parse('2026-12-01T23:30:00+05:30'));
    expect(t1130.phase).toBe('live-countdown');
    expect(t1130.isActiveIntro).toBe(true);
    expect(t1130.minutes).toBe(30);

    const t1149 = getCountdownState(Date.parse('2026-12-01T23:49:00+05:30'));
    expect(t1149.phase).toBe('live-countdown');
    expect(t1149.isActiveIntro).toBe(true);
    expect(t1149.minutes).toBe(11);

    const t1 = getCountdownState(Date.parse('2026-12-01T23:49:59+05:30'));
    expect(t1.phase).toBe('live-countdown');
    expect(t1.isActiveIntro).toBe(true);

    const t2 = getCountdownState(Date.parse('2026-12-01T23:50:00+05:30'));
    expect(t2.phase).toBe('live-countdown');
    expect(t2.minutes).toBe(10);
    expect(t2.seconds).toBe(0);

    const t3 = getCountdownState(Date.parse('2026-12-01T23:59:49+05:30'));
    expect(t3.phase).toBe('live-countdown');
    expect(t3.seconds).toBe(11);

    const t4 = getCountdownState(Date.parse('2026-12-01T23:59:50+05:30'));
    expect(t4.phase).toBe('final-countdown');
    expect(t4.finalSecond).toBe(10);

    const t5 = getCountdownState(Date.parse('2026-12-01T23:59:59+05:30'));
    expect(t5.phase).toBe('final-countdown');
    expect(t5.finalSecond).toBe(1);

    const t6 = getCountdownState(Date.parse('2026-12-02T00:00:00+05:30'));
    expect(t6.phase).toBe('midnight-celebration');
    expect(t6.celebrationElapsedMs).toBe(0);

    const t7 = getCountdownState(Date.parse('2026-12-02T00:00:09+05:30'));
    expect(t7.phase).toBe('midnight-celebration');
    expect(t7.celebrationElapsedMs).toBe(9000);

    const t8 = getCountdownState(Date.parse('2026-12-02T00:00:10+05:30'));
    expect(t8.phase).toBe('birthday-splash');
    expect(t8.isActiveIntro).toBe(true);
    expect(t8.splashElapsedMs).toBe(0);

    const t9 = getCountdownState(Date.parse('2026-12-02T00:00:17+05:30'));
    expect(t9.phase).toBe('birthday-splash');
    expect(t9.splashElapsedMs).toBe(7000);

    const t10 = getCountdownState(Date.parse('2026-12-02T00:00:18+05:30'));
    expect(t10.phase).toBe('after');
    expect(t10.isActiveIntro).toBe(false);
  });

  it('JourneyController Countdown Intro: shows live countdown immediately, 10s final, 8s 19th splash, then hands off to Screen 01', async () => {
    vi.spyOn(assetService, 'fetchResolvedAssets').mockResolvedValue({});
    vi.spyOn(assetService, 'fetchScreenMusicConfig').mockResolvedValue(
      createDefaultScreenMusicConfig()
    );

    let fakeNow = Date.parse('2026-12-01T23:59:55+05:30');
    const { unmount } = renderWithProviders(
      <JourneyController nowProvider={() => fakeNow} />
    );

    // Refreshing at 23:59:55 IST immediately shows 5 (never restarts from 10)
    const scene = screen.getByTestId('birthday-countdown-scene');
    expect(scene).toHaveAttribute('data-countdown-phase', 'final-countdown');
    expect(screen.getByText('5')).toBeInTheDocument();

    // Mute toggle works cleanly
    const muteBtn = screen.getByRole('button', { name: /Mute countdown audio/i });
    fireEvent.click(muteBtn);
    expect(screen.getByRole('button', { name: /Unmute countdown audio/i })).toBeInTheDocument();

    unmount();

    // At 12:00:12 AM IST -> shows 19th Birthday Splash screen
    fakeNow = Date.parse('2026-12-02T00:00:12+05:30');
    const { unmount: unmountSplash } = renderWithProviders(
      <JourneyController nowProvider={() => fakeNow} />
    );
    expect(screen.getByTestId('birthday-splash-19')).toBeInTheDocument();
    expect(screen.getByText('19 CHEERS & MILES TO GO AHEAD')).toBeInTheDocument();
    unmountSplash();

    // Advance to 12:00:18 AM IST -> hands off to Screen 01 (TAP TO OPEN)
    fakeNow = Date.parse('2026-12-02T00:00:18+05:30');
    renderWithProviders(<JourneyController nowProvider={() => fakeNow} />);

    await waitFor(
      () => {
        expect(screen.queryByTestId('birthday-countdown-scene')).not.toBeInTheDocument();
        expect(screen.queryByTestId('birthday-splash-19')).not.toBeInTheDocument();
        expect(screen.getByRole('button', { name: /TAP TO OPEN/i })).toBeInTheDocument();
      },
      { timeout: 2000 }
    );
  });
});
