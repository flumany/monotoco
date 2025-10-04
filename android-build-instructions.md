# Android App Build Instructions

## Prerequisites

### 1. Install Android Studio
1. Download from: https://developer.android.com/studio
2. Install with default settings
3. Make sure to install:
   - Android SDK
   - Android SDK Platform-Tools
   - Android Virtual Device (AVD)

### 2. Set Environment Variables (Windows)

#### System Environment Variables:
```
ANDROID_HOME = C:\Users\%USERNAME%\AppData\Local\Android\Sdk
JAVA_HOME = C:\Program Files\Android\Android Studio\jbr
```

#### Add to PATH:
```
%ANDROID_HOME%\platform-tools
%ANDROID_HOME%\tools
%JAVA_HOME%\bin
```

### 3. Install Node.js Dependencies
```bash
# If not already installed
npm install
```

## Build Process

### Step 1: Build Web Application
```bash
npm run build
```

### Step 2: Initialize Capacitor (First time only)
```bash
npx cap init
```

### Step 3: Add Android Platform (First time only)
```bash
npx cap add android
```

### Step 4: Sync and Copy Web Assets
```bash
npx cap sync
```

### Step 5: Open in Android Studio
```bash
npx cap open android
```

## Development Workflow

### For Development with Live Reload:
```bash
# Start development server
npm run dev

# In another terminal, run on device with live reload
npm run cap:serve
```

### For Production Build:
```bash
# Build and prepare for Android Studio
npm run android:build
```

## Android Studio Steps

### 1. Configure Project
- Open the project in Android Studio
- Wait for Gradle sync to complete
- Make sure Android SDK is properly configured

### 2. Create Signing Key (For Release)
```bash
keytool -genkey -v -keystore tidyup-release-key.keystore -alias tidyup -keyalg RSA -keysize 2048 -validity 10000
```

### 3. Build APK/AAB
- For Debug: Build > Build Bundle(s) / APK(s) > Build APK(s)
- For Release: Build > Generate Signed Bundle / APK

### 4. Test on Device/Emulator
- Connect Android device or start emulator
- Click "Run" button in Android Studio

## Google Play Store Preparation

### 1. Generate Release Bundle
- Build > Generate Signed Bundle / APK
- Choose "Android App Bundle"
- Select your signing key
- Build release bundle

### 2. App Information Required
- **App Name**: TidyUp - 整理整頓アプリ
- **Package Name**: com.tidyup.app
- **Version Code**: 1
- **Version Name**: 1.0.0

### 3. Required Assets
- App Icon (512x512 px)
- Feature Graphic (1024x500 px)
- Screenshots (Phone, 7-inch, 10-inch tablet)
- App Description (Short & Full)

### 4. Permissions in AndroidManifest.xml
The app will request:
- Camera permission (for photo capture)
- Storage permission (for file access)
- Internet permission (for potential future features)

## Troubleshooting

### Common Issues:

1. **Gradle Build Failed**
   ```bash
   cd android
   ./gradlew clean
   ./gradlew build
   ```

2. **JAVA_HOME not set**
   - Verify JAVA_HOME points to JDK directory
   - Restart Android Studio

3. **Android SDK not found**
   - Open Android Studio > SDK Manager
   - Install required SDK versions

4. **Device not detected**
   - Enable Developer Options on device
   - Enable USB Debugging
   - Install device drivers

### Performance Tips:
- Enable hardware acceleration in Android Studio
- Use physical device for better performance
- Allocate more memory to Android Studio if needed

## Scripts Reference

```bash
# Development
npm run dev                 # Start web dev server
npm run android:build      # Build and open in Android Studio
npm run cap:serve          # Run on device with live reload

# Production
npm run build              # Build web app
npx cap sync              # Sync with native project
npx cap run android       # Run on Android device
```

## File Structure After Build

```
android/
├── app/
│   ├── src/main/
│   │   ├── AndroidManifest.xml
│   │   ├── assets/
│   │   └── res/
│   └── build.gradle
├── capacitor.settings.gradle
└── build.gradle
```

The built web application will be copied to `android/app/src/main/assets/public/`.