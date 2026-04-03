import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View, StyleSheet as RNStyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const PURPLE = '#4A1D96';

export default function PremiumLoader({ visible, text = "Please wait..." }) {
  // Dot wave animations
  const dot1 = useRef(new Animated.Value(0)).current;
  const dot2 = useRef(new Animated.Value(0)).current;
  const dot3 = useRef(new Animated.Value(0)).current;

  // Pulse ring animation
  const ring = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!visible) return;

    // Dot wave loop
    const animateDot = (dot, delay) => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(dot, { toValue: -10, duration: 300, delay, useNativeDriver: true }),
          Animated.timing(dot, { toValue: 0, duration: 300, useNativeDriver: true }),
          Animated.delay(600), // wait for other dots
        ])
      ).start();
    };

    animateDot(dot1, 0);
    animateDot(dot2, 150);
    animateDot(dot3, 300);

    // Continuous soft pulse ring
    Animated.loop(
      Animated.sequence([
        Animated.timing(ring, { toValue: 1, duration: 1500, useNativeDriver: true }),
        Animated.timing(ring, { toValue: 0, duration: 0, useNativeDriver: true })
      ])
    ).start();

  }, [visible, dot1, dot2, dot3, ring]);

  if (!visible) return null;

  return (
    <View style={s.overlay}>
      <View style={s.container}>
        {/* Pulsing background ring */}
        <Animated.View 
          style={[
            s.ring, 
            { 
              transform: [{ scale: ring.interpolate({ inputRange: [0, 1], outputRange: [0.8, 1.8] }) }],
              opacity: ring.interpolate({ inputRange: [0, 0.8, 1], outputRange: [0.8, 0.1, 0] }) 
            }
          ]} 
        />
        
        {/* Core Icon */}
        <View style={s.iconWrap}>
          <Ionicons name="sparkles" size={32} color="#FFFFFF" />
        </View>

        {/* Text */}
        <Text style={s.text}>{text}</Text>

        {/* Bouncing Dots */}
        <View style={s.dotsRow}>
          <Animated.View style={[s.dot, { transform: [{ translateY: dot1 }] }]} />
          <Animated.View style={[s.dot, { transform: [{ translateY: dot2 }] }]} />
          <Animated.View style={[s.dot, { transform: [{ translateY: dot3 }] }]} />
        </View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  overlay: {
    ...RNStyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
    zIndex: 9999,
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    width: 200,
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
  },
  ring: {
    position: 'absolute',
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#DDD6F0', // Light purple
  },
  iconWrap: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: PURPLE,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: PURPLE,
    shadowOpacity: 0.4,
    shadowRadius: 15,
    shadowOffset: { width: 0, height: 8 },
    elevation: 10,
    marginBottom: 20,
  },
  text: {
    fontSize: 16,
    fontWeight: '800',
    color: '#1E293B',
    letterSpacing: -0.3,
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    gap: 6,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: PURPLE,
  },
});
