import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  TextInput,
  Alert,
  Platform,
} from "react-native";
import * as Location from "expo-location";
import { useNavigation, useRoute } from "@react-navigation/native";

async function reverseGeocode(latitude, longitude) {
  try {
    const results = await Location.reverseGeocodeAsync({ latitude, longitude });
    if (results && results.length > 0) {
      const r = results[0];
      const parts = [];
      if (r.name && r.name !== r.street) parts.push(r.name);
      if (r.street) parts.push(r.street);
      if (r.subregion || r.district) parts.push(r.subregion || r.district);
      if (r.city) parts.push(r.city);
      if (r.region) parts.push(r.region);

      const deduped = parts.filter((p, i) => i === 0 || p !== parts[i - 1]);
      if (deduped.length > 0) return deduped.join(", ");
    }
  } catch (e) {
    console.warn("Reverse geocode failed:", e);
  }
  return `${latitude.toFixed(4)}°N, ${longitude.toFixed(4)}°E`;
}

export default function ProviderMapPickerScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  
  const initialCoords = route.params?.initialCoords;
  const initialText = route.params?.initialText;

  const [locationText, setLocationText] = useState(initialText || "");
  const [coords, setCoords] = useState(initialCoords || null);
  const [loading, setLoading] = useState(false);

  const getCurrentLocation = async () => {
    setLoading(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission Denied", "Location permission is required.");
        setLoading(false);
        return;
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const newCoords = [location.coords.longitude, location.coords.latitude];
      setCoords(newCoords);

      const address = await reverseGeocode(newCoords[1], newCoords[0]);
      setLocationText(address);
    } catch (e) {
      Alert.alert("Error", "Could not get your location");
    } finally {
      setLoading(false);
    }
  };

  const handleConfirm = () => {
    if (!locationText.trim()) {
      Alert.alert("Error", "Please enter a location");
      return;
    }
    navigation.navigate("Profile", {
      selectedCoords: coords,
      selectedAddress: locationText,
    });
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()} activeOpacity={0.7}>
          <Text style={styles.backBtnText}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Set Service Area</Text>
      </View>

      <View style={styles.content}>
        <Text style={styles.icon}>📍</Text>
        <Text style={styles.subtitle}>Enter your service location</Text>

        <TextInput
          style={styles.input}
          placeholder="e.g. Bhubaneswar, Odisha"
          placeholderTextColor="#94a3b8"
          value={locationText}
          onChangeText={setLocationText}
          multiline
        />

        {coords && (
          <Text style={styles.coordsText}>
            Coordinates: {coords[0].toFixed(4)}, {coords[1].toFixed(4)}
          </Text>
        )}

        <TouchableOpacity
          style={styles.locationBtn}
          onPress={getCurrentLocation}
          disabled={loading}
        >
          <Text style={styles.locationBtnText}>
            {loading ? "Getting location..." : "🎯 Use Current Location"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.confirmBtn}
          onPress={handleConfirm}
          disabled={loading}
        >
          <Text style={styles.confirmBtnText}>Set as Service Area</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFFFFF" },
  
  header: {
    paddingTop: Platform.OS === 'ios' ? 50 : 20,
    paddingBottom: 16,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  backBtn: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: '#F1F5F9',
    alignItems: 'center', justifyContent: 'center', marginRight: 12,
  },
  backBtnText: { fontSize: 26, color: '#0F172A', lineHeight: 30, marginTop: -2 },
  title: { fontSize: 20, fontWeight: '900', color: '#0F172A' },

  content: {
    flex: 1,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: { fontSize: 64, marginBottom: 16 },
  subtitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 24,
    textAlign: 'center',
  },
  input: {
    width: '100%',
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#0F172A',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 16,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  coordsText: {
    fontSize: 12,
    color: '#94a3b8',
    marginBottom: 16,
    fontFamily: 'monospace',
  },
  locationBtn: {
    width: '100%',
    backgroundColor: '#F1F5F9',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  locationBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
  },
  confirmBtn: {
    width: '100%',
    backgroundColor: "#0d9488",
    borderRadius: 14,
    paddingVertical: 18,
    alignItems: "center",
    shadowColor: "#0d9488",
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 6,
  },
  confirmBtnText: { color: "#FFFFFF", fontSize: 16, fontWeight: "900", letterSpacing: 0.5 },
});
