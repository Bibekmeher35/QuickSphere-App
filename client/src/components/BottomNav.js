import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { Ionicons } from '@expo/vector-icons';

const AMBER = '#F97316';

const NAV_ITEMS = [
  { label: 'Home',     activeIcon: 'home',         inactiveIcon: 'home-outline',         route: 'Home'           },
  { label: 'Services', activeIcon: 'grid',         inactiveIcon: 'grid-outline',         route: 'Category'       },
  { label: 'Bookings', activeIcon: 'document-text',inactiveIcon: 'document-text-outline',route: 'BookingHistory' },
  { label: 'Account',  activeIcon: 'person',       inactiveIcon: 'person-outline',       route: 'Profile'        },
];

function NavBtn({ item, active, onPress }) {
  return (
    <Pressable
      style={styles.btn}
      onPress={onPress}
      android_ripple={{ color: '#FFF7ED', borderless: true }}
    >
      <View style={[styles.iconWrap, active && styles.iconWrapActive]}>
        <Ionicons 
          name={active ? item.activeIcon : item.inactiveIcon} 
          size={24} 
          color={active ? AMBER : '#9CA3AF'} 
        />
      </View>
      <Text style={[styles.label, active && styles.labelActive]}>{item.label}</Text>
    </Pressable>
  );
}

export default function BottomNav() {
  const navigation = useNavigation();
  const route = useRoute();

  function handlePress(item) {
    navigation.navigate(item.route);
  }

  return (
    <View style={styles.wrap}>
      {NAV_ITEMS.map((item) => {
        const active = route.name === item.route;
        return (
          <NavBtn
            key={item.route}
            item={item}
            active={active}
            onPress={() => handlePress(item)}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    paddingBottom: 24,
    paddingTop: 8,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 8,
  },
  btn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    gap: 4,
  },
  iconWrap: {
    width: 40,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
  },
  iconWrapActive: {
    backgroundColor: '#FFF7ED',
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    color: '#9CA3AF',
  },
  labelActive: {
    color: AMBER,
    fontWeight: '900',
  },
});
