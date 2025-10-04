import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.monotoco.app',
  appName: 'Monotoco',
  webDir: 'dist',

  android: {
    minWebViewVersion: 60,
    allowMixedContent: true,
    webContentsDebuggingEnabled: true
  },
  plugins: {
    App: {
      hardwareBackButton: true
    },
    Camera: {
      permissions: [
        'camera',
        'photos'
      ]
    },
    Filesystem: {
      permissions: [
        'publicStorage'
      ]
    },
    SplashScreen: {
      launchShowDuration: 2000,
      backgroundColor: '#2563eb',
      androidSplashResourceName: 'splash',
      showSpinner: false
    },
    StatusBar: {
      style: 'light',
      backgroundColor: '#00000000',
      overlaysWebView: false
    }
  }
};

export default config;
