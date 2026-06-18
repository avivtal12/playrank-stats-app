import {
  Exo2_400Regular,
  Exo2_500Medium,
  Exo2_600SemiBold,
  Exo2_700Bold,
  Exo2_800ExtraBold,
  useFonts,
} from "@expo-google-fonts/exo-2";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import React, { useEffect } from "react";
import { Text, TextInput } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { ErrorBoundary } from "@/components/ErrorBoundary";
import { AuthProvider } from "@/context/AuthContext";
import { GameProvider } from "@/context/GameContext";

SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient();

function RootLayoutNav() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="(auth)" />
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="scan" options={{ animation: "fade" }} />
      <Stack.Screen name="verify" options={{ animation: "slide_from_right" }} />
      <Stack.Screen name="result" options={{ animation: "fade" }} />
    </Stack>
  );
}

// Apply Exo 2 as the global default font for every Text / TextInput in the app.
// This runs once at module load — before any component renders — so the default
// is in place even for library-rendered text that never gets an explicit fontFamily.
if (!(Text as any)._exo2DefaultApplied) {
  (Text as any)._exo2DefaultApplied = true;
  const existingTextStyle = (Text as any).defaultProps?.style;
  (Text as any).defaultProps = {
    ...(Text as any).defaultProps,
    style: [{ fontFamily: "Exo2_400Regular" }, existingTextStyle].filter(Boolean),
  };
  const existingInputStyle = (TextInput as any).defaultProps?.style;
  (TextInput as any).defaultProps = {
    ...(TextInput as any).defaultProps,
    style: [{ fontFamily: "Exo2_400Regular" }, existingInputStyle].filter(Boolean),
  };
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Exo2_400Regular,
    Exo2_500Medium,
    Exo2_600SemiBold,
    Exo2_700Bold,
    Exo2_800ExtraBold,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) return null;

  return (
    <SafeAreaProvider>
      <ErrorBoundary>
        <QueryClientProvider client={queryClient}>
          <GestureHandlerRootView style={{ flex: 1 }}>
            <KeyboardProvider>
              <AuthProvider>
                <GameProvider>
                  <RootLayoutNav />
                </GameProvider>
              </AuthProvider>
            </KeyboardProvider>
          </GestureHandlerRootView>
        </QueryClientProvider>
      </ErrorBoundary>
    </SafeAreaProvider>
  );
}
