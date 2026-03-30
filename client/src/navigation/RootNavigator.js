import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { useAuth } from '../context/AuthContext';

import LoggedInLayout from '../components/LoggedInLayout';

import AuthScreen from '../screens/AuthScreen';
import CategoryScreen from '../screens/CategoryScreen';
import ServiceListScreen from '../screens/ServiceListScreen';
import BookServiceScreen from '../screens/BookServiceScreen';
import ProviderListScreen from '../screens/ProviderListScreen';
import BookingDetailScreen from '../screens/BookingDetailScreen';
import BookingHistoryScreen from '../screens/BookingHistoryScreen';
import ReviewScreen from '../screens/ReviewScreen';
import WrongRoleScreen from '../screens/WrongRoleScreen';
import MapSelectionScreen from '../screens/MapSelectionScreen';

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
    // Prevent flicker while session loads.
    return null;
  }

  return (
    <Stack.Navigator>
      {token ? (
        user?.role !== 'customer' ? (
          <Stack.Screen name="WrongRole" component={WrongRoleScreen} options={{ title: 'Account', headerShown: true }} />
        ) : (
        <>
          <Stack.Screen name="Category" component={wrapWithLayout(CategoryScreen)} options={{ title: 'Services' }} />
          <Stack.Screen
            name="ServiceList"
            component={wrapWithLayout(ServiceListScreen)}
            options={{ title: 'Choose Service' }}
          />
          <Stack.Screen name="BookService" component={wrapWithLayout(BookServiceScreen)} options={{ title: 'Book Service' }} />
          <Stack.Screen
            name="ProviderList"
            component={wrapWithLayout(ProviderListScreen)}
            options={{ title: 'Available Providers' }}
          />
          <Stack.Screen name="BookingDetail" component={wrapWithLayout(BookingDetailScreen)} options={{ title: 'Booking' }} />
          <Stack.Screen
            name="BookingHistory"
            component={wrapWithLayout(BookingHistoryScreen)}
            options={{ title: 'Your Bookings' }}
          />
          <Stack.Screen name="Review" component={wrapWithLayout(ReviewScreen)} options={{ title: 'Leave a Review' }} />
          <Stack.Screen 
            name="MapSelectionScreen" 
            component={wrapWithLayout(MapSelectionScreen)} 
            options={{ title: 'Select Location' }} 
          />
        </>
        )
      ) : (
        <Stack.Screen name="Auth" component={AuthScreen} options={{ title: 'Welcome' }} />
      )}
    </Stack.Navigator>
  );
}

