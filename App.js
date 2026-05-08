import React, {useState} from 'react';
import {StatusBar} from 'react-native';
import {NavigationContainer} from '@react-navigation/native';
import AppNavigator from './src/navigation/AppNavigator';

export default function App() {
  const [timeMode, setTimeMode] = useState('hd2d');

  return (
    <NavigationContainer>
      <StatusBar hidden />
      <AppNavigator timeMode={timeMode} setTimeMode={setTimeMode} />
    </NavigationContainer>
  );
}