import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { useAuth } from '../context/AuthContext';
import ProviderLayout from '../components/ProviderLayout';

import ProviderAuthScreen from '../screens/ProviderAuthScreen';
import WrongRoleScreen from '../screens/WrongRoleScreen';
import ProviderBookingsScreen from '../screens/ProviderBookingsScreen';
import ProviderBookingDetailScreen from '../screens/ProviderBookingDetailScreen';
import EarningsScreen from '../screens/EarningsScreen';
import ProfileScreen from '../screens/ProfileScreen';
import ProviderMapPickerScreen from '../screens/ProviderMapPickerScreen';
import ProviderOTPScreen from '../screens/ProviderOTPScreen';
import ProviderResetPasswordScreen from '../screens/ProviderResetPasswordScreen';

const Stack = createNativeStackNavigator();

function wrap(Component, subtitle) {
  return function W(props) {
    return (
      <ProviderLayout subtitle={subtitle}>
        <Component {...props} />
      </ProviderLayout>
    );
  };
}

export default function RootNavigator() {
  const { token, user, loading } = useAuth();

  if (loading) return null;

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {!token ? (
        <>
          <Stack.Screen name="Auth" component={ProviderAuthScreen} />
          <Stack.Screen name="OTP" component={ProviderOTPScreen} />
          <Stack.Screen name="ResetPassword" component={ProviderResetPasswordScreen} />
        </>
      ) : user?.role !== 'provider' ? (
        <Stack.Screen name="WrongRole" component={WrongRoleScreen} />
      ) : (
        <>
          <Stack.Screen name="ProviderBookings" component={wrap(ProviderBookingsScreen, 'Your jobs')} />
          <Stack.Screen name="ProviderBookingDetail" component={wrap(ProviderBookingDetailScreen, 'Job details')} />
          <Stack.Screen name="Earnings" component={wrap(EarningsScreen, 'Earnings overview')} />
          <Stack.Screen name="Profile" component={wrap(ProfileScreen, 'My profile')} />
          <Stack.Screen name="ProviderMapPicker" component={ProviderMapPickerScreen} />
        </>
      )}
    </Stack.Navigator>
  );
}
