import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { Platform, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { HapticTab } from "@/components/haptic-tab";
import { COLORS } from "@/constants/navayi";

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  const bottomPadding = Platform.OS === "web" ? 10 : Math.max(insets.bottom, 10);
  return (
    <Tabs
      backBehavior="initialRoute"
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.dim,
        tabBarButton: HapticTab,
        tabBarLabelStyle: { fontSize: 10, fontWeight: "700", marginBottom: 1 },
        tabBarStyle: {
          position: "absolute",
          left: 12,
          right: 12,
          bottom: Platform.OS === "web" ? 10 : Math.max(insets.bottom, 8),
          height: 66 + bottomPadding,
          paddingTop: 8,
          paddingBottom: bottomPadding,
          borderRadius: 24,
          backgroundColor: "#071326F5",
          borderTopWidth: 1,
          borderTopColor: COLORS.border,
          elevation: 0,
        },
        sceneStyle: { backgroundColor: COLORS.ink },
      }}
    >
      <Tabs.Screen name="index" options={{ title: "Home", tabBarIcon: ({ color, focused }) => <Ionicons name={focused ? "home" : "home-outline"} size={22} color={String(color)} /> }} />
      <Tabs.Screen name="explore" options={{ title: "Explore", tabBarIcon: ({ color, focused }) => <Ionicons name={focused ? "compass" : "compass-outline"} size={23} color={String(color)} /> }} />
      <Tabs.Screen
        name="create"
        options={{
          title: "Create",
          tabBarIcon: ({ focused }) => (
            <View style={[tabStyles.createOrb, focused && tabStyles.createOrbActive]}><Ionicons name="add" size={27} color={COLORS.ink} /></View>
          ),
        }}
      />
      <Tabs.Screen name="library" options={{ title: "Library", tabBarIcon: ({ color, focused }) => <Ionicons name={focused ? "library" : "library-outline"} size={22} color={String(color)} /> }} />
      <Tabs.Screen name="profile" options={{ title: "Profile", tabBarIcon: ({ color, focused }) => <Ionicons name={focused ? "person" : "person-outline"} size={22} color={String(color)} /> }} />
    </Tabs>
  );
}

const tabStyles = StyleSheet.create({
  createOrb: { width: 47, height: 47, borderRadius: 24, backgroundColor: COLORS.primary, alignItems: "center", justifyContent: "center", marginTop: -16, borderWidth: 4, borderColor: COLORS.ink },
  createOrbActive: { backgroundColor: COLORS.gold },
});
