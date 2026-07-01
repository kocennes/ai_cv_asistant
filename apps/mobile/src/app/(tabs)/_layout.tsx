import { Ionicons } from "@expo/vector-icons";
import { Link, Tabs } from "expo-router";
import type React from "react";
import type { ColorValue } from "react-native";
import { Pressable } from "react-native";

import { appColors } from "../../theme/colors";

type TabIconName = keyof typeof Ionicons.glyphMap;

type TabIconProps = {
  color: ColorValue;
  focused: boolean;
  name: TabIconName;
  size: number;
};

function TabIcon({ color, focused, name, size }: TabIconProps): React.ReactElement {
  return <Ionicons color={color} name={focused ? name : (`${name}-outline` as TabIconName)} size={size} />;
}

function SettingsButton(): React.ReactElement {
  return (
    <Link asChild href="/settings">
      <Pressable
        accessibilityLabel="Open settings"
        accessibilityRole="button"
        hitSlop={12}
        style={({ pressed }) => [{ opacity: pressed ? 0.64 : 1, paddingHorizontal: 16 }]}
      >
        <Ionicons color={appColors.mutedText} name="settings-outline" size={22} />
      </Pressable>
    </Link>
  );
}

export default function TabsLayout(): React.ReactElement {
  return (
    <Tabs
      screenOptions={{
        headerRight: SettingsButton,
        headerShadowVisible: false,
        headerStyle: { backgroundColor: appColors.background },
        headerTitleStyle: { color: appColors.text, fontWeight: "700" },
        tabBarActiveTintColor: appColors.primary,
        tabBarInactiveTintColor: appColors.mutedText,
        tabBarLabelStyle: { fontSize: 11, fontWeight: "600" },
        tabBarStyle: {
          backgroundColor: appColors.surface,
          borderTopColor: appColors.border,
          minHeight: 64,
          paddingBottom: 8,
          paddingTop: 6,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Dashboard",
          tabBarIcon: (props) => <TabIcon {...props} name="home" />,
        }}
      />
      <Tabs.Screen
        name="cv"
        options={{
          title: "CV",
          tabBarIcon: (props) => <TabIcon {...props} name="document-text" />,
        }}
      />
      <Tabs.Screen
        name="jobs"
        options={{
          title: "Jobs",
          tabBarIcon: (props) => <TabIcon {...props} name="briefcase" />,
        }}
      />
      <Tabs.Screen
        name="roadmap"
        options={{
          title: "Roadmap",
          tabBarIcon: (props) => <TabIcon {...props} name="map" />,
        }}
      />
      <Tabs.Screen
        name="interview"
        options={{
          title: "Interview",
          tabBarIcon: (props) => <TabIcon {...props} name="chatbubbles" />,
        }}
      />
    </Tabs>
  );
}
