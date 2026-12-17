import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.littleexplorer.treasure',
  appName: '小小寻宝家',
  webDir: 'dist',
  android: {
    backgroundColor: '#FAF5EB',
    allowMixedContent: true,
    captureInput: true,
  },
  plugins: {
    Camera: {
      presentationStyle: 'fullscreen',
    },
  },
};

export default config;
