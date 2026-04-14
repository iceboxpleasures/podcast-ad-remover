import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import HomeScreen from './src/screens/HomeScreen';
import PodcastScreen from './src/screens/PodcastScreen';
import PlayerScreen from './src/screens/PlayerScreen';
import { RootStackParamList } from './src/types';

const Stack = createNativeStackNavigator<RootStackParamList>();
const DarkTheme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, background: '#0f0f0f', card: '#1c1c1e', text: '#ffffff', border: '#2c2c2e', primary: '#a855f7', notification: '#a855f7' },
};

export default function App() {
  return (
    <NavigationContainer theme={DarkTheme}>
      <StatusBar style="light" />
      <Stack.Navigator initialRouteName="Home" screenOptions={{ headerStyle: { backgroundColor: '#0f0f0f' }, headerTintColor: '#fff', headerTitleStyle: { fontWeight: '700' }, headerBackTitleVisible: false, contentStyle: { backgroundColor: '#0f0f0f' } }}>
        <Stack.Screen name="Home" component={HomeScreen} options={{ headerShown: false }} />
        <Stack.Screen name="Podcast" component={PodcastScreen} options={({ route }) => ({ title: route.params.podcast.title })} />
        <Stack.Screen name="Player" component={PlayerScreen} options={{ headerShown: false }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
