import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import SwipeScreen from '../screens/home/SwipeScreen';
import MatchesScreen from '../screens/matches/MatchesScreen';
import ChatListScreen from '../screens/chat/ChatListScreen';
import ProfileScreen from '../screens/profile/ProfileScreen';
import { colors } from '../theme/colors';

const Tab = createBottomTabNavigator();

// Efecto de posición serial: acción principal primero, perfil al final.
// Reconocer > recordar: íconos claros por cada sección.
const icons = {
  Descubrir: 'flame',
  Amigos: 'people',
  Chats: 'chatbubbles',
  Perfil: 'person'
};

export default function AppTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          borderTopColor: colors.border,
          paddingTop: 4,
          height: 60,
          backgroundColor: colors.surface
        },
        tabBarIcon: ({ color, size }) => (
          <Ionicons name={icons[route.name]} size={size} color={color} />
        )
      })}
    >
      <Tab.Screen name="Descubrir" component={SwipeScreen} />
      <Tab.Screen name="Amigos" component={MatchesScreen} />
      <Tab.Screen name="Chats" component={ChatListScreen} />
      <Tab.Screen name="Perfil" component={ProfileScreen} />
    </Tab.Navigator>
  );
}