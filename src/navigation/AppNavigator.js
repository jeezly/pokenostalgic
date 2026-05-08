import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';

import HomeScreen from '../screens/HomeScreen';
import DetailScreen from '../screens/DetailScreen';
import MegasScreen from '../screens/MegasScreen';

const Stack = createNativeStackNavigator();

export default function AppNavigator({timeMode, setTimeMode}) {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        animation: 'fade_from_bottom',
        contentStyle: {backgroundColor: '#090914'},
      }}>
      <Stack.Screen name="Home">
        {props => (
          <HomeScreen
            {...props}
            timeMode={timeMode}
            setTimeMode={setTimeMode}
          />
        )}
      </Stack.Screen>

      <Stack.Screen name="Megas">
        {props => (
          <MegasScreen
            {...props}
            timeMode={timeMode}
            setTimeMode={setTimeMode}
          />
        )}
      </Stack.Screen>

      <Stack.Screen name="Detail">
        {props => (
          <DetailScreen
            {...props}
            timeMode={timeMode}
            setTimeMode={setTimeMode}
          />
        )}
      </Stack.Screen>
    </Stack.Navigator>
  );
}