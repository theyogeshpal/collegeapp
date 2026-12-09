# VCSG UUHF Alumni App - iOS & App Store Deployment Guide

## Overview
This is a cross-platform React Native / Expo application pre-configured for both iOS and Android.

- **App Name:** VCSG Alumni
- **iOS Bundle Identifier:** `com.vcsg.alumni`
- **Android Package:** `com.vcsg.alumni`
- **Version:** `1.0.0`
- **Framework:** Expo SDK 52 / React Native (Continuous Native Generation - CNG)

---

## Prerequisites (on macOS)
- macOS with **Xcode 15+** installed
- **Node.js** (v18 or v20+)
- **CocoaPods** (`sudo gem install cocoapods`)
- Active **Apple Developer Account** (Team ID & Certificates)

---

## Deployment Option 1: Via Xcode (Standard Mac Workflow)

1. **Install Dependencies:**
   ```bash
   npm install
   ```

2. **Generate Native iOS Project:**
   ```bash
   npx expo prebuild --platform ios
   ```
   *This will generate the `ios/` directory and install all CocoaPods dependencies automatically.*

3. **Open Project in Xcode:**
   ```bash
   open ios/vcsgalumni.xcworkspace
   ```

4. **Signing & Archive:**
   - In Xcode, select the root project target `vcsgalumni`.
   - Go to the **Signing & Capabilities** tab.
   - Select your registered **Apple Developer Team**.
   - Select destination: **Any iOS Device (arm64)**.
   - Go to menu bar: **Product -> Archive**.
   - Once archived, click **Distribute App -> App Store Connect -> Upload**.

---

## Deployment Option 2: Via Expo Application Services (EAS Cloud Build)

If you prefer building in the cloud without local Xcode CocoaPods setup:

1. **Install EAS CLI & Log In:**
   ```bash
   npm install -g eas-cli
   eas login
   ```

2. **Run Production Build:**
   ```bash
   eas build -p ios --profile production
   ```
   *EAS will automatically prompt you for your Apple ID, generate certificates/provisioning profiles on Apple Developer Portal, and output an App Store-ready `.ipa` file or upload directly to TestFlight.*

3. **Direct Submit to App Store:**
   ```bash
   eas submit -p ios
   ```

---

## Backend & API Configuration
The app is connected to the official backend endpoints at:
- **Base API URL:** `https://alumni.nccfdemo.com/api/v1`
- Configured in: `src/services/api/config.js`
