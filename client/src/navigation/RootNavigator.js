import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { useAuth } from '../context/AuthContext';

import LoggedInLayout from '../components/LoggedInLayout';

import AuthScreen from '../screens/AuthScreen';
import HomeScreen from '../screens/HomeScreen';
import CategoryScreen from '../screens/CategoryScreen';
import ServiceListScreen from '../screens/ServiceListScreen';
import BookServiceScreen from '../screens/BookServiceScreen';
import ProviderListScreen from '../screens/ProviderListScreen';
import BookingDetailScreen from '../screens/BookingDetailScreen';
import BookingHistoryScreen from '../screens/BookingHistoryScreen';
import ReviewScreen from '../screens/ReviewScreen';
import WrongRoleScreen from '../screens/WrongRoleScreen';
import MapSelectionScreen from '../screens/MapSelectionScreen';
import ProfileScreen from '../screens/ProfileScreen';
import OTPScreen from '../screens/OTPScreen';
import ResetPasswordScreen from '../screens/ResetPasswordScreen';

const Stack = createNativeStackNavigator();

function wrapWithLayout(ScreenComponent) {
  return function Wrapped(props) {
    return (
      <LoggedInLayout>
        <ScreenComponent {...props} />
      </LoggedInLayout>
    );
  };
}

export default function RootNavigator() {
  const { token, user, loading } = useAuth();

  if (loading) {
    return null;
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      {token ? (
        user?.role !== 'customer' ? (
          <Stack.Screen name="WrongRole" component={WrongRoleScreen} />
        ) : (
        <>
          {/* Home is the new default landing screen */}
          <Stack.Screen name="Home"           component={wrapWithLayout(HomeScreen)}          />
          <Stack.Screen name="Category"       component={wrapWithLayout(CategoryScreen)}      />
          <Stack.Screen name="ServiceList"    component={wrapWithLayout(ServiceListScreen)}   />
          <Stack.Screen name="BookService"    component={wrapWithLayout(BookServiceScreen)}   />
          <Stack.Screen name="ProviderList"   component={wrapWithLayout(ProviderListScreen)}  />
          <Stack.Screen name="BookingDetail"  component={wrapWithLayout(BookingDetailScreen)} />
          <Stack.Screen name="BookingHistory" component={wrapWithLayout(BookingHistoryScreen)}/>
          <Stack.Screen name="Review"         component={wrapWithLayout(ReviewScreen)}        options={{ animation: 'fade' }} />
          <Stack.Screen name="MapSelectionScreen" component={wrapWithLayout(MapSelectionScreen)} options={{ animation: 'slide_from_bottom' }} />
          <Stack.Screen name="Profile"        component={wrapWithLayout(ProfileScreen)}       />
        </>
        )
      ) : (
        <>
          <Stack.Screen name="Auth" component={AuthScreen} options={{ animation: 'fade' }} />
          <Stack.Screen name="OTP" component={OTPScreen} />
          <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} />
        </>
      )}
    </Stack.Navigator>
  );
}

