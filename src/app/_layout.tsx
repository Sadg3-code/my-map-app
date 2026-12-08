import { DarkTheme, DefaultTheme, ThemeProvider, useTheme } from 'expo-router';
import { useEffect, useState } from "react";
import { ActivityIndicator, Text, useColorScheme, View } from 'react-native';
import { initDatabase } from "../../data/database";


import AppTabs from '@/components/app-tabs';



export default function TabLayout() {
 const colorScheme = useColorScheme();
 return (
  <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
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