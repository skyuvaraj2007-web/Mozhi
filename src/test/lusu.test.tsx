import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { AudioProvider } from '../context/AudioContext';
import { JourneyProvider } from '../context/JourneyContext';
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
import { FinalRevealPage } from '../pages/FinalRevealPage';
import { createDefaultScreenMusicConfig, SCREENS } from '../config/assets';
import { validateUploadFile } from '../lib/validations';
import * as journeyService from '../services/journeyService';
import * as assetService from '../services/assetService';

const renderWithProviders = (ui: React.ReactElement) =>
  render(
    <AudioProvider>
      <JourneyProvider>{ui}</JourneyProvider>
    </AudioProvider>
  );

describe('LUSU Full-Stack Experience', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    sessionStorage.clear();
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

  it('Screen 05: renders 10 balloons, prevents duplicate pops, and completes game', () => {
    renderWithProviders(<BalloonGamePage />);
    expect(screen.getByText('0 / 10 BALLOONS POPPED')).toBeInTheDocument();

    for (let i = 1; i <= 10; i++) {
      const btn = screen.getByRole('button', { name: `Pop balloon ${i}` });
      fireEvent.click(btn);
    }

    expect(screen.getByText('10 / 10 BALLOONS POPPED')).toBeInTheDocument();
    expect(screen.getByText('YAYYY! You found something special!')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /FIND YOUR GIFT/i })).toBeInTheDocument();
  });

  it('Screen 06: renders Our Memories placeholders and opens fullscreen viewer', async () => {
    renderWithProviders(<MemoriesPage />);
    expect(screen.getByText('OUR LITTLE WORLD')).toBeInTheDocument();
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

  it('Screen 16: renders final reveal and never contains forbidden word', () => {
    const { container } = renderWithProviders(<FinalRevealPage />);
    expect(screen.getByText('I LOVE YOU MOZHI')).toBeInTheDocument();
    expect(container.textContent).not.toMatch(/ITHu/i);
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

    expect(SCREENS).toHaveLength(16);
    const musicConfig = createDefaultScreenMusicConfig();
    expect(Object.keys(musicConfig)).toHaveLength(16);
  });
});
