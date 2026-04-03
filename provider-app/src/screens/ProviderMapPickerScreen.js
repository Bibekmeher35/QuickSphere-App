import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Platform,
} from "react-native";
import * as Location from "expo-location";
import Mapbox from "@rnmapbox/maps";
import { useNavigation, useRoute } from "@react-navigation/native";

const MAPBOX_TOKEN =
  "pk.eyJ1IjoiYmliZWszNSIsImEiOiJjbW5kYXE3OG4xN2pwMm9yNmRxYTQ5bXFyIn0.KKLzyHx3hrAJRPtfo5dqsw";
Mapbox.setAccessToken(MAPBOX_TOKEN);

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
  
  // Passed from profile if the user already set a location
  const initialCoords = route.params?.initialCoords;
  const initialText = route.params?.initialText;

  // Web fallback - map not supported
  if (Platform.OS === 'web') {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()} activeOpacity={0.7}>
            <Text style={styles.backBtnText}>‹</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Set Service Area</Text>
        </View>
        <View style={[styles.center, { padding: 24 }]}>
          <Text style={{ fontSize: 48, marginBottom: 16 }}>🗺️</Text>
          <Text style={{ fontSize: 18, fontWeight: '700', color: '#0F172A', marginBottom: 8, textAlign: 'center' }}>
            Map not available on web
          </Text>
          <Text style={{ fontSize: 14, color: '#64748b', textAlign: 'center', marginBottom: 24 }}>
            Please use the mobile app to set your service area with map selection.
          </Text>
          <TouchableOpacity style={styles.confirmBtn} onPress={() => navigation.goBack()}>
            <Text style={styles.confirmBtnText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const [loading, setLoading] = useState(true);
  const [userLocation, setUserLocation] = useState(null); // [lng, lat]
  const [selectedLocation, setSelectedLocation] = useState(initialCoords || null); // [lng, lat]
  const [addressPreview, setAddressPreview] = useState(initialText || "Fetching location...");
  const [geocoding, setGeocoding] = useState(false);

  const cameraRef = useRef(null);
  const mapRef = useRef(null);
  const geocodeTimeout = useRef(null);

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "Permission Denied",
          "We need your location permission to set your service area."
        );
        setLoading(false);
        return;
      }

      try {
        const location = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
        const coords = [location.coords.longitude, location.coords.latitude];
        setUserLocation(coords);

        // If no initial coords passed, use current location
        if (!initialCoords) {
          setSelectedLocation(coords);
          const address = await reverseGeocode(coords[1], coords[0]);
          setAddressPreview(address);
        }
      } catch (e) {
        console.warn("Error fetching location", e);
        const fallback = [85.8245, 20.2961]; // Bhubaneswar fallback
        setUserLocation(fallback);
        if (!initialCoords) {
          setSelectedLocation(fallback);
          setAddressPreview("Bhubaneswar, Odisha");
        }
      } finally {
        setLoading(false);
      }
    })();
  }, [initialCoords]);

  const onRegionDidChange = useCallback(async (event) => {
    const { geometry } = event;
    const centerCoords = geometry.coordinates; // [lon, lat]
    setSelectedLocation(centerCoords);

    setGeocoding(true);
    setAddressPreview("Identifying location...");

    if (geocodeTimeout.current) clearTimeout(geocodeTimeout.current);
    geocodeTimeout.current = setTimeout(async () => {
      const address = await reverseGeocode(centerCoords[1], centerCoords[0]);
      setAddressPreview(address);
      setGeocoding(false);
    }, 400);
  }, []);

  const handleConfirm = () => {
    if (!selectedLocation) return;
    navigation.navigate("Profile", {
      selectedCoords: selectedLocation,
      selectedAddress: addressPreview,
    });
  };

  const centerOnUser = () => {
    if (userLocation && cameraRef.current) {
      cameraRef.current.setCamera({
        centerCoordinate: userLocation,
        zoomLevel: 14,
        animationDuration: 1000,
      });
    }
  };

  if (loading || !userLocation) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#0d9488" />
        <Text style={styles.loadingText}>Locating you...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* ── Header ── */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()} activeOpacity={0.7}>
          <Text style={styles.backBtnText}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Set Service Area</Text>
      </View>

      <Mapbox.MapView
        ref={mapRef}
        style={styles.map}
        onRegionDidChange={onRegionDidChange}
        logoEnabled={false}
        attributionEnabled={false}
      >
        <Mapbox.Camera
          ref={cameraRef}
          defaultSettings={{
            centerCoordinate: initialCoords || userLocation,
            zoomLevel: 14,
          }}
        />

        {/* User location dot */}
        <Mapbox.PointAnnotation id="user-location" coordinate={userLocation}>
          <View style={styles.userDot}>
            <View style={styles.userDotInner} />
          </View>
        </Mapbox.PointAnnotation>
      </Mapbox.MapView>

      {/* Fixed Center Pin UI Overlay */}
      <View style={styles.fixedPinOverlay} pointerEvents="none">
        <View style={styles.fixedPin}>
          <Text style={styles.pinIcon}>📍</Text>
        </View>
      </View>

      {/* My Location FAB */}
      <TouchableOpacity style={styles.myLocationBtn} onPress={centerOnUser}>
        <Text style={styles.myLocationIcon}>🎯</Text>
      </TouchableOpacity>

      {/* Bottom Confirmation Sheet */}
      <View style={styles.bottomSheet}>
        <View style={styles.addressRow}>
          <Text style={styles.addressIcon}>📍</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.addressText} numberOfLines={2}>
              {addressPreview}
            </Text>
            {geocoding && <Text style={styles.geocodingHint}>Identifying place...</Text>}
          </View>
        </View>

        <TouchableOpacity
          style={[styles.confirmBtn, geocoding && styles.confirmBtnDisabled]}
          onPress={handleConfirm}
          activeOpacity={0.8}
          disabled={geocoding}
        >
          <Text style={styles.confirmBtnText}>
            {geocoding ? "Identifying..." : "Set as Service Area"}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFFFFF" },
  center: { justifyContent: "center", alignItems: "center" },
  loadingText: { marginTop: 16, fontSize: 16, color: "#64748b", fontWeight: "600" },
  
  header: {
    paddingTop: Platform.OS === 'ios' ? 50 : 20,
    paddingBottom: 16,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    zIndex: 10,
  },
  backBtn: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: '#F1F5F9',
    alignItems: 'center', justifyContent: 'center', marginRight: 12,
  },
  backBtnText: { fontSize: 26, color: '#0F172A', lineHeight: 30, marginTop: -2 },
  title: { fontSize: 20, fontWeight: '900', color: '#0F172A' },

  map: { flex: 1 },

  userDot: {
    width: 20, height: 20, borderRadius: 10, backgroundColor: "rgba(13, 148, 136, 0.2)",
    justifyContent: "center", alignItems: "center",
  },
  userDotInner: {
    width: 10, height: 10, borderRadius: 5, backgroundColor: "#0d9488",
    borderWidth: 2, borderColor: "#FFFFFF",
  },

  fixedPinOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "center",
    alignItems: "center",
  },
  fixedPin: { marginBottom: 34 },
  pinIcon: { fontSize: 42, textShadowColor: 'rgba(0,0,0,0.2)', textShadowOffset: {width: 0, height: 2}, textShadowRadius: 4 },

  myLocationBtn: {
    position: "absolute", bottom: 200, right: 24,
    backgroundColor: "#FFFFFF", width: 52, height: 52, borderRadius: 26,
    justifyContent: "center", alignItems: "center",
    shadowColor: "#000", shadowOpacity: 0.1, shadowRadius: 12, elevation: 8,
  },
  myLocationIcon: { fontSize: 22 },

  bottomSheet: {
    position: "absolute", bottom: 0, left: 0, right: 0,
    backgroundColor: "#FFFFFF", paddingTop: 24, paddingHorizontal: 24,
    paddingBottom: Platform.OS === "ios" ? 40 : 28,
    borderTopLeftRadius: 24, borderTopRightRadius: 24,
    shadowColor: "#000", shadowOpacity: 0.08, shadowRadius: 16, elevation: 16,
  },
  addressRow: {
    flexDirection: "row", alignItems: "center", backgroundColor: "#F8FAFC",
    paddingVertical: 16, paddingHorizontal: 20, borderRadius: 12, marginBottom: 20,
    borderWidth: 1, borderColor: '#F1F5F9',
  },
  addressIcon: { fontSize: 20, marginRight: 16 },
  addressText: { fontSize: 16, fontWeight: "800", color: "#0F172A" },
  geocodingHint: { fontSize: 13, color: "#64748b", fontWeight: "600", marginTop: 4 },
  
  confirmBtn: {
    backgroundColor: "#0d9488", borderRadius: 14, paddingVertical: 18, alignItems: "center",
    shadowColor: "#0d9488", shadowOpacity: 0.3, shadowRadius: 10, elevation: 6,
  },
  confirmBtnDisabled: { opacity: 0.7 },
  confirmBtnText: { color: "#FFFFFF", fontSize: 16, fontWeight: "900", letterSpacing: 0.5 },
});
