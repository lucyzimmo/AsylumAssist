import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { RootStackParamList } from '../types/navigation';
import { AuthNavigator } from './AuthNavigator';
import { MainNavigator } from './MainNavigator';

const Stack = createStackNavigator<RootStackParamList>();

export const RootNavigator: React.FC = () => {
  // Start with main app - users can access all tabs before completing onboarding
  return (
    <Stack.Navigator
      screenOptions={{ headerShown: false }}
      initialRouteName="MainStack"
    >
      <Stack.Screen
        name="AuthStack"
        component={AuthNavigator}
      />
      <Stack.Screen
        name="MainStack"
        component={MainNavigator}
        listeners={{
          focus: () => console.log('MainStack focused - should show dashboard'),
        }}
      />
    </Stack.Navigator>
  );
};