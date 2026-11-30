import { Stack } from 'expo-router';
import { Platform, StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ProfileProvider } from '../src/store/ProfileContext';
import { ResponsiveShell } from '../src/components/ResponsiveShell';
import { colors } from '../src/theme';

if (Platform.OS === 'web' && typeof document !== 'undefined' && !document.getElementById('matmi-fonts')) {
  const link = document.createElement('link');
  link.id = 'matmi-fonts';
  link.rel = 'stylesheet';
  link.href = 'https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;800&display=swap';
  document.head.appendChild(link);
  const style = document.createElement('style');
  style.textContent = `html,body{background:${colors.lavender};overscroll-behavior:none}body,input,textarea,button,div[dir="auto"],span[dir="auto"]{font-family:Poppins,system-ui,-apple-system,"Segoe UI",sans-serif}`;
  document.head.appendChild(style);
}

export default function RootLayout() {
  return <SafeAreaProvider><ProfileProvider><StatusBar hidden={Platform.OS === 'web'} barStyle="dark-content" />
    <ResponsiveShell><Stack screenOptions={{ headerShown: false, animation: 'fade', contentStyle: { backgroundColor: colors.cream } }} /></ResponsiveShell>
  </ProfileProvider></SafeAreaProvider>;
}
