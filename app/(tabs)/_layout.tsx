import React from 'react';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useFonts, Cairo_700Bold } from '@expo-google-fonts/cairo';
import { ActivityIndicator, View } from 'react-native';

export default function TabLayout() {
  const [fontsLoaded] = useFonts({
    Cairo_700Bold,
  });

  if (!fontsLoaded) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F2F1EE' }}>
        <ActivityIndicator size="large" color="#783719" />
      </View>
    );
  }

  return (
    <Tabs
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: '#783719', // primary active states
        tabBarInactiveTintColor: '#926E57', // decorative muted UI
        tabBarStyle: {
          backgroundColor: '#F2F1EE', // background
          borderTopWidth: 1,
          borderTopColor: 'rgba(146, 110, 87, 0.3)', // 1px decorative at 30% opacity
          height: 64,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontFamily: 'Cairo_700Bold', // nav typography Cairo_700Bold
          fontSize: 10,
          lineHeight: 14,
        },
        tabBarIcon: ({ focused, color }) => {
          let iconName: React.ComponentProps<typeof Ionicons>['name'] = 'home-outline';

          if (route.name === 'index') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'matches') {
            iconName = focused ? 'albums' : 'albums-outline';
          } else if (route.name === 'saved') {
            iconName = focused ? 'bookmark' : 'bookmark-outline';
          } else if (route.name === 'apply') {
            iconName = focused ? 'clipboard' : 'clipboard-outline';
          }

          return <Ionicons name={iconName} size={24} color={color} />;
        },
      })}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Discover',
          tabBarAccessibilityLabel: 'Discover Tab',
        }}
      />
      <Tabs.Screen
        name="matches"
        options={{
          title: 'Matches',
          tabBarAccessibilityLabel: 'Matches Tab',
        }}
      />
      <Tabs.Screen
        name="saved"
        options={{
          title: 'Saved',
          tabBarAccessibilityLabel: 'Saved Tab',
        }}
      />
      <Tabs.Screen
        name="apply"
        options={{
          title: 'Apply',
          tabBarAccessibilityLabel: 'Apply Tab',
        }}
      />
    </Tabs>
  );
}
