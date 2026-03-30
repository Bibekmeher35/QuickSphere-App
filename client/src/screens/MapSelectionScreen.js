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

const DUMMY_PROVIDERS = [
  { id: "1", name: "John Doe", coordinates: [77.209, 28.6139], icon: "🔧" }, // Delhi bounds roughly
  { id: "2", name: "Elite Cleaners", coordinates: [77.215, 28.61], icon: "🧹" },
  {
    id: "3",
    name: "Quick Fix Electrics",
    coordinates: [77.2, 28.62],
    icon: "⚡",
  },
];

export default function MapSelectionScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const previousScreen = route.params?.returnTo || "BookService";

  const [loading, setLoading] = useState(true);
  const [userLocation, setUserLocation] = useState(null); // [longitude, latitude]
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [addressPreview, setAddressPreview] = useState("Fetching location...");

  const cameraRef = useRef(null);
  const mapRef = useRef(null);

  useEffect(() => {
    (async () => {
      // 1. Request location permissions
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "Permission Denied",
          "We need your location permission to show nearby providers and centers.",
        );
        setLoading(false);
        return;
      }

      try {
        // 2. Fetch current location
        const location = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });

        const coords = [location.coords.longitude, location.coords.latitude];
        setUserLocation(coords);
        setSelectedLocation(coords);

        // Let mapbox camera handle the initial flyTo, just clear loading
      } catch (e) {
        console.warn("Error fetching location", e);
        // Fallback to a default location (e.g., Delhi, India)
        const fallback = [77.209, 28.6139];
        setUserLocation(fallback);
        setSelectedLocation(fallback);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // Center-fixed pin approach: we listen to map region changes instead of clicks
  const onRegionDidChange = useCallback(async (event) => {
    const { geometry } = event;
    const centerCoords = geometry.coordinates; // [lon, lat]
    setSelectedLocation(centerCoords);

    // Optional: Reverse geocode here if you want an address string
    setAddressPreview(
      `Lat: ${centerCoords[1].toFixed(4)}, Lng: ${centerCoords[0].toFixed(4)}`,
    );
  }, []);

  const handleConfirm = () => {
    if (!selectedLocation) return;

    // Return selected coordinates back to previous screen
    // We use merge: true so we don't wipe out the existing form data on BookServiceScreen
    navigation.navigate({
      name: previousScreen,
      params: {
        selectedCoords: selectedLocation,
        selectedAddress: `Lat: ${selectedLocation[1].toFixed(4)}, Lng: ${selectedLocation[0].toFixed(4)}`, // Simplified address
      },
      merge: true,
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
        <ActivityIndicator size="large" color="#2563EB" />
        <Text style={styles.loadingText}>Locating you...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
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
            centerCoordinate: userLocation,
            zoomLevel: 14,
          }}
        />

        {/* Draw dummy providers */}
        {DUMMY_PROVIDERS.map((provider) => (
          <Mapbox.PointAnnotation
            key={provider.id}
            id={provider.id}
            coordinate={provider.coordinates}
          >
            <View style={styles.markerBadge}>
              <Text style={styles.markerIcon}>{provider.icon}</Text>
            </View>
          </Mapbox.PointAnnotation>
        ))}
      </Mapbox.MapView>

      {/* Fixed Center Pin UI Overlay */}
      <View style={styles.fixedPinOverlay} pointerEvents="none">
        <View style={styles.fixedPin}>
          <Text style={styles.pinIcon}>📍</Text>
        </View>
      </View>

      {/* Floating Action Buttons */}
      <TouchableOpacity style={styles.myLocationBtn} onPress={centerOnUser}>
        <Text style={styles.myLocationIcon}>🎯</Text>
      </TouchableOpacity>

      {/* Bottom Confirmation Sheet */}
      <View style={styles.bottomSheet}>
        <Text style={styles.sheetTitle}>Select Service Location</Text>
        <View style={styles.addressRow}>
          <Text style={styles.addressIcon}>📍</Text>
          <Text style={styles.addressText} numberOfLines={2}>
            {addressPreview}
          </Text>
        </View>

        <TouchableOpacity
          style={styles.confirmBtn}
          onPress={handleConfirm}
          activeOpacity={0.8}
        >
          <Text style={styles.confirmBtnText}>Confirm Location</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  center: {
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 12,
    fontSize: 15,
    color: "#64748B",
    fontWeight: "500",
  },
  map: {
    flex: 1,
  },

  // Center Pin Overlay
  fixedPinOverlay: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    justifyContent: "center",
    alignItems: "center",
  },
  fixedPin: {
    marginBottom: 34, // Offset so the tip of the pin points precisely to the center
  },
  pinIcon: {
    fontSize: 34,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 8,
  },

  // Mapbox Annotations
  markerBadge: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 6,
    borderWidth: 2,
    borderColor: "#2563EB",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 5,
  },
  markerIcon: {
    fontSize: 16,
  },

  // Floating Actions
  myLocationBtn: {
    position: "absolute",
    bottom: 180,
    right: 16,
    backgroundColor: "#fff",
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 5,
    elevation: 6,
  },
  myLocationIcon: {
    fontSize: 20,
  },

  // Bottom Sheet
  bottomSheet: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "#fff",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: Platform.OS === "ios" ? 34 : 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 10,
  },
  sheetTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#64748B",
    marginBottom: 12,
  },
  addressRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F1F5F9",
    padding: 14,
    borderRadius: 12,
    marginBottom: 16,
  },
  addressIcon: {
    fontSize: 18,
    marginRight: 10,
  },
  addressText: {
    flex: 1,
    fontSize: 15,
    fontWeight: "600",
    color: "#0F172A",
  },
  confirmBtn: {
    backgroundColor: "#F97316", // Orange theme matching BookService
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: "center",
  },
  confirmBtnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "800",
    letterSpacing: 0.3,
  },

  // Token Warning
  tokenWarning: {
    position: "absolute",
    top: Platform.OS === "ios" ? 50 : 30,
    left: 16,
    right: 16,
    backgroundColor: "#FEF2F2",
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#F87171",
  },
  tokenWarningText: {
    color: "#B91C1C",
    fontSize: 13,
    fontWeight: "600",
    textAlign: "center",
  },
});
