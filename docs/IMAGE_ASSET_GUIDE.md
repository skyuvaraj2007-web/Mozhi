# LUSU – Image & Audio Asset Handoff Guide

This document lists every personal photograph and audio slot in the **LUSU** 16-screen website.
All personal slots use designed cosmic placeholders until real media is uploaded through `/admin`.

---

## Asset Slot Table

| Asset Key | Screen | Filename | Ratio / Format | Supabase Bucket | Exact Storage Path |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `MEMORY_GALLERY_01` | 06 – Our Memories | `memory-01.jpg` | 4:5 (JPG/PNG/WebP) | `lusu-assets` | `gallery/memory-01.jpg` |
| `MEMORY_GALLERY_02` | 06 – Our Memories | `memory-02.jpg` | 4:5 (JPG/PNG/WebP) | `lusu-assets` | `gallery/memory-02.jpg` |
| `MEMORY_GALLERY_03` | 06 – Our Memories | `memory-03.jpg` | 4:5 (JPG/PNG/WebP) | `lusu-assets` | `gallery/memory-03.jpg` |
| `MEMORY_GALLERY_04` | 06 – Our Memories | `memory-04.jpg` | 4:5 (JPG/PNG/WebP) | `lusu-assets` | `gallery/memory-04.jpg` |
| `MEMORY_GALLERY_05` | 06 – Our Memories | `memory-05.jpg` | 4:5 (JPG/PNG/WebP) | `lusu-assets` | `gallery/memory-05.jpg` |
| `SPECIAL_GIFT_PHOTO` | 07 – Personal Surprise Gift | `mozhi-special-gift.jpg` | 4:5 Portrait | `lusu-assets` | `gifts/mozhi-special-gift.jpg` |
| `FINAL_SPECIAL_PHOTO` | 15 – Special Photo Gift Reveal | `final-special-photo.jpg` | Natural (preserved) | `lusu-assets` | `gifts/final-special-photo.jpg` |
| `MOZHI_VOICE_NOTE` | 07 – Personal Surprise Gift | `mozhi-voice.mp3` | MP3 (max 25 MB) | `lusu-audio` | `voice/mozhi-voice.mp3` |
| `SCREEN_MUSIC_<STAGE>` | Screens 01–16 (Per-Screen) | `<stageId>.{mp3,wav,ogg}` | MP3 / WAV / OGG (max 15 MB) | `lusu-audio` | `screens/<stageId>.{mp3,wav,ogg}` |

---

## How to Replace a Placeholder (Admin Panel)

1. Sign in at `/admin` using your authorized Supabase Admin account.
2. For Screen 15's photo and message, open **Special Gift Manager** (supports local preview before saving and full Screen 15 preview).
3. For per-screen background music, open **Background Music Manager** to upload MP3/WAV/OGG tracks, toggle enable/disable, adjust volume, and preview per screen.
4. For Gallery & Screen 07 assets, open **Asset Manager** / **Gallery Manager** / **Personal Gift (Screen 07)** / **Voice Note (Screen 07)**.
5. Click **Preview Site** in the top bar to verify the live visitor experience.
