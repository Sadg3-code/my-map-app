import { DarkTheme, DefaultTheme, ThemeProvider, Stack, useTheme} from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useColorScheme } from 'react-native';
import { useEffect, useState } from "react";
import { ActivityIndicator, Text, View } from "react-native";
import { initDatabase } from "../../data/database"

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import AppTabs from '@/components/app-tabs';

SplashScreen.preventAutoHideAsync();

export default function TabLayout() {
  const colorScheme = useColorScheme();
  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <AnimatedSplashOverlay />
      <DatabaseGate>
        <AppTabs />
      </DatabaseGate>
    </ThemeProvider>
  );
}

function DatabaseGate({ children }: { children: React.ReactNode }) {
  const { colors } = useTheme(); // works because it's inside ThemeProvider
  const [dbReady, setDbReady] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    initDatabase()
      .then(() => setDbReady(true))
      .catch((e) => {
        console.error("Tietokantavirhe:", e);
        setError(e);
      });
  }, []);

  if (error || !dbReady) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: colors.background,
        }}
      >
        {error ? (
          <Text style={{ color: colors.text }}>
            Tietokannan alustus epäonnistui
          </Text>
        ) : (
          <ActivityIndicator size="large" color={colors.primary} />
        )}
      </View>
    );
  }

  return <>{children}</>;
}