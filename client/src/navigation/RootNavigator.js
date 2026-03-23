import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { useAuth } from '../context/AuthContext';

import AuthScreen from '../screens/AuthScreen';
import CategoryScreen from '../screens/CategoryScreen';
import ServiceListScreen from '../screens/ServiceListScreen';
import BookServiceScreen from '../screens/BookServiceScreen';
import ProviderListScreen from '../screens/ProviderListScreen';
import BookingDetailScreen from '../screens/BookingDetailScreen';
import BookingHistoryScreen from '../screens/BookingHistoryScreen';
import ReviewScreen from '../screens/ReviewScreen';

const Stack = createNativeStackNavigator();

export default function RootNavigator() {
  const { token, loading } = useAuth();

  if (loading) {
    // Prevent flicker while session loads.
    return null;
  }

  return (
    <Stack.Navigator>
      {token ? (
        <>
          <Stack.Screen name="Category" component={CategoryScreen} options={{ title: 'Services' }} />
          <Stack.Screen name="ServiceList" component={ServiceListScreen} options={{ title: 'Choose Service' }} />
          <Stack.Screen name="BookService" component={BookServiceScreen} options={{ title: 'Book Service' }} />
          <Stack.Screen name="ProviderList" component={ProviderListScreen} options={{ title: 'Available Providers' }} />
          <Stack.Screen name="BookingDetail" component={BookingDetailScreen} options={{ title: 'Booking' }} />
          <Stack.Screen name="BookingHistory" component={BookingHistoryScreen} options={{ title: 'Your Bookings' }} />
          <Stack.Screen name="Review" component={ReviewScreen} options={{ title: 'Leave a Review' }} />
        </>
      ) : (
        <Stack.Screen name="Auth" component={AuthScreen} options={{ title: 'Welcome' }} />
      )}
    </Stack.Navigator>
  );
}

