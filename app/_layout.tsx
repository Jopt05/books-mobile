import 'react-native-gesture-handler';
import React, { useEffect } from 'react';
import { ActivityIndicator, View, Text, TextInput } from 'react-native';
import { Slot, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import { useFonts, RobotoCondensed_400Regular, RobotoCondensed_700Bold } from '@expo-google-fonts/roboto-condensed';
import { AuthProvider, useAuth } from '../src/context/AuthContext';
import { NotificationsProvider } from '../src/context/NotificationsContext';
import { LanguageProvider } from '../src/context/LanguageContext';
import { ThemeProvider, useThemeContext } from '../src/context/ThemeContext';
import { fonts } from '../src/theme/typography';
import { configureForegroundHandler } from '../src/services/pushNotifications';
import { usePushInitialPrompt } from '../src/hooks/usePushInitialPrompt';
import { usePushRegistration } from '../src/hooks/usePushRegistration';
import { useLanguageSync } from '../src/hooks/useLanguageSync';
import { usePushNavigation } from '../src/hooks/usePushNavigation';

// Show notifications while the app is in the foreground too.
configureForegroundHandler();

// Push lifecycle: mounted inside AuthProvider, LanguageProvider and the Router.
function PushLifecycle() {
  usePushInitialPrompt();
  usePushRegistration();
  useLanguageSync();
  usePushNavigation();
  return null;
}

// Apply Roboto Condensed globally to all Text and TextInput components
(Text as any).defaultProps = (Text as any).defaultProps || {};
(Text as any).defaultProps.style = { fontFamily: fonts.regular };
(TextInput as any).defaultProps = (TextInput as any).defaultProps || {};
(TextInput as any).defaultProps.style = { fontFamily: fonts.regular };

function AuthGuard({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, loading } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;

    const inAuthGroup = segments[0] === '(auth)';

    if (!isAuthenticated && !inAuthGroup) {
      router.replace('/(auth)');
    } else if (isAuthenticated && inAuthGroup) {
      router.replace('/(main)/(home)');
    }
  }, [isAuthenticated, loading, segments]);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return <>{children}</>;
}

function AppContent() {
  const { isDark } = useThemeContext();

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <LanguageProvider>
        <AuthProvider>
          <NotificationsProvider>
            <AuthGuard>
              <PushLifecycle />
              <Slot />
            </AuthGuard>
          </NotificationsProvider>
        </AuthProvider>
      </LanguageProvider>
    </>
  );
}

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    RobotoCondensed_400Regular,
    RobotoCondensed_700Bold,
  });

  if (!fontsLoaded) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider>
        <BottomSheetModalProvider>
          <AppContent />
        </BottomSheetModalProvider>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
