import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import type React from "react";

import { appColors } from "../theme/colors";

export default function RootLayout(): React.ReactElement {
  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          animation: "fade",
          contentStyle: { backgroundColor: appColors.background },
          headerBackTitle: "Back",
          headerShadowVisible: false,
          headerStyle: { backgroundColor: appColors.background },
          headerTitleStyle: { color: appColors.text, fontWeight: "700" },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="settings"
          options={{
            title: "Settings",
            presentation: "card",
          }}
        />
      </Stack>
    </>
  );
}
