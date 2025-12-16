# Publishing Guide

## Tech Stack
- **Frontend Framework**: Vite + React 18
- **Language**: TypeScript
- **Backend**: Supabase (Edge Functions + Database + Storage)
- **Mobile Wrapper**: Capacitor (Recommended)

## Prerequisites
- Node.js & npm
- Android Studio (for Android build)
- Xcode (for iOS build - macOS only)
- Supabase Project Credentials

## Setup Capacitor
To wrap the application for mobile stores:

1. **Install Capacitor:**
   ```bash
   npm install @capacitor/core @capacitor/cli @capacitor/android @capacitor/ios
   npx cap init
   ```

2. **Configure `capacitor.config.ts`:**
   Ensure `webDir` is set to `dist`.

3. **Add Platforms:**
   ```bash
   npx cap add android
   npx cap add ios
   ```

## Branding Assets
You will need the following assets for store submission:

### Android (Google Play Console)
- **App Icon**: 512x512 px (PNG)
- **Feature Graphic**: 1024x500 px (PNG/JPG)
- **Screenshots**: At least 2 screenshots (Phone, 7-inch tablet, 10-inch tablet)

### iOS (App Store Connect)
- **App Icon**: 1024x1024 px (PNG)
- **Screenshots**:
  - 6.5" Display (iPhone 11 Pro Max/XS Max)
  - 5.5" Display (iPhone 8 Plus)
  - 12.9" iPad Pro (2nd/3rd gen)

## Build & Bundle Commands

1. **Build the Web App:**
   ```bash
   npm run build
   ```

2. **Sync with Capacitor:**
   ```bash
   npx cap sync
   ```

3. **Open in Native IDE:**
   - Android: `npx cap open android`
   - iOS: `npx cap open ios`

## Signing & Submission Checklist

### Google Play Console (Android)
- [ ] Create Google Play Developer Account ($25 fee).
- [ ] Create new app in Console.
- [ ] Generate Upload Key Store in Android Studio (`Build > Generate Signed Bundle / APK`).
- [ ] Build **App Bundle (.aab)** for release.
- [ ] Fill out Main Store Listing (Description, Graphics).
- [ ] Complete Content Rating questionnaire.
- [ ] Set up Privacy Policy URL.
- [ ] Upload .aab to Internal Testing or Production track.
- [ ] Review and Release.

### Apple App Store (iOS)
- [ ] Enrol in Apple Developer Program ($99/year).
- [ ] Create App ID and Provisioning Profiles in Apple Developer Portal.
- [ ] Configure signing in Xcode (`Signing & Capabilities`).
- [ ] Set "Version" and "Build" numbers.
- [ ] Archive app in Xcode (`Product > Archive`).
- [ ] Upload to App Store Connect.
- [ ] Fill out App Information, Pricing, and Privacy details in App Store Connect.
- [ ] Submit for Review.
