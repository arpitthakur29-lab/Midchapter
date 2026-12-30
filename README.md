# Midchapter

A calm, private, mobile-first pen-and-paper writing app built with **React**, **Vite**, **Tailwind CSS**, and **Capacitor** for Android.

Everything stays locally on your device (`localStorage`) — no accounts, no cloud servers, no API keys, and no writing targets or progress bars.

## Features

- **Warm Paper & Ink Design:** Cream paper canvas (`#FAF7F2`), soft white cards, charcoal ink (`#2C2925`), muted taupe accents, and tactile 3D buttons.
- **Dynamic Top Genre Bar:** Shows `All` plus only the genres that currently have at least one book assigned. Automatically updates when books are added, edited, or deleted.
- **Book Shelf Cards:** Title, genre tags, preview excerpt, last-edited timestamp, and current word count only.
- **Tactile `+` Floating Button:** Opens an Add New Book sheet with all 20 preset genres and an inline **Add Custom Genre** input.
- **Pen & Paper Writing Canvas:**
  - **7 Google Fonts:** Kalam, Caveat, Indie Flower, Dancing Script, Patrick Hand, Lora, Merriweather (tuned sizes and line heights).
  - **5 Fountain Pen Inks:** Fountain Blue (`#1B3B6F`), Classic Black (`#1F1E1C`), Sepia Ink (`#5C3A21`), Forest Green (`#234B38`), Burgundy (`#6B1F2E`).
  - **3 Paper Styles:** Plain Cream, Ruled Lines (aligned to text line height), and Dotted Journal.
  - Auto-save on every change, live word count, editable title/genres, and an in-app delete confirmation modal.

## Local Development

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

## Android Studio & APK Build (Capacitor)

Midchapter is pre-configured with Capacitor (`appId: com.midchapter.writersapp`, `appName: Midchapter`, `webDir: dist`) and Vite `base: './'`.

1. Build and sync web assets into the Android project:
   ```bash
   npm run mobile
   ```
2. Open the Android project in Android Studio:
   ```bash
   npx cap open android
   ```
3. In Android Studio, wait for Gradle sync to finish, then go to **Build → Build Bundle(s) / APK(s) → Build APK(s)** to generate an installable APK for your phone.

## GitHub Sync

```bash
git remote set-url origin https://github.com/YOUR_USERNAME/midchapter.git
git push -u origin main
```
