import { Tabs } from "expo-router"
import { Text } from "react-native"

function TabBarIcon({ focused, label }: { focused: boolean; label: string }) {
  return (
    <Text style={{ fontSize: 24 }}>
      {label === "Home" && "🏠"}
      {label === "Notes" && "📝"}
      {label === "Quiz" && "🎯"}
      {label === "Flashcards" && "🎴"}
      {label === "Profile" && "👤"}
    </Text>
  )
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: "#6366f1",
        tabBarInactiveTintColor: "#64748b",
        tabBarStyle: {
          backgroundColor: "#1e293b",
          borderTopColor: "#334155",
        },
        headerStyle: {
          backgroundColor: "#1e293b",
        },
        headerTintColor: "#ffffff",
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          tabBarIcon: ({ focused }) => <TabBarIcon focused={focused} label="Home" />,
        }}
      />
      <Tabs.Screen
        name="notes"
        options={{
          title: "Notes",
          tabBarIcon: ({ focused }) => <TabBarIcon focused={focused} label="Notes" />,
        }}
      />
      <Tabs.Screen
        name="quiz"
        options={{
          title: "Quiz",
          tabBarIcon: ({ focused }) => <TabBarIcon focused={focused} label="Quiz" />,
        }}
      />
      <Tabs.Screen
        name="flashcards"
        options={{
          title: "Flashcards",
          tabBarIcon: ({ focused }) => <TabBarIcon focused={focused} label="Flashcards" />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: ({ focused }) => <TabBarIcon focused={focused} label="Profile" />,
        }}
      />
    </Tabs>
  )
}
