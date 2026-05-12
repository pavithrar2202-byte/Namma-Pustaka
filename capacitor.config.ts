import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'io.namma.pustaka',
  appName: 'Namma-Pustaka',
  webDir: 'dist',
  server: {
    androidScheme: 'https'
  }
};

export default config;
