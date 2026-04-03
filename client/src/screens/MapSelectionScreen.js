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

import { api } from "../api/api";

const MAPBOX_TOKEN =
  "pk.eyJ1IjoiYmliZWszNSIsImEiOiJjbW5kYXE3OG4xN2pwMm9yNmRxYTQ5bXFyIn0.KKLzyHx3hrAJRPtfo5dqsw";
Mapbox.setAccessToken(MAPBOX_TOKEN);

// ─── Skill icon mapping ───────────────────────────────────────────────────────
const SKILL_ICONS = {
  electrician: "⚡",
  plumber: "🔧",
  cleaner: "🧹",
  tutor: "📚",
  carpenter: "🪚",
  painter: "🎨",
  "purifier fixer": "🚰",
  "toilet cleaner": "🚽",
};
const getSkillIcon = (skills = []) => {
  for (const s of skills) {
    const icon = SKILL_ICONS[s.toLowerCase()];
    if (icon) return icon;
  }
  return "✨";
};

// ─── Reverse geocode helper using expo-location ───────────────────────────────
async function reverseGeocode(latitude, longitude) {
  try {
    const results = await Location.reverseGeocodeAsync({ latitude, longitude });
    if (results && results.length > 0) {
      const r = results[0];
      // Build a human-readable address string
      const parts = [];
      if (r.name && r.name !== r.street) parts.push(r.name);
      if (r.street) parts.push(r.street);
      if (r.subregion || r.district) parts.push(r.subregion || r.district);
      if (r.city) parts.push(r.city);
      if (r.region) parts.push(r.region);

      // Deduplicate consecutive identical parts
      const deduped = parts.filter((p, i) => i === 0 || p !== parts[i - 1]);
      if (deduped.length > 0) return deduped.join(", ");
    }
  } catch (e) {
    console.warn("Reverse geocode failed:", e);
  }
  // Fallback
  return `${latitude.toFixed(4)}°N, ${longitude.toFixed(4)}°E`;
}

export default function MapSelectionScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const previousScreen = route.params?.returnTo || "BookService";
  const serviceId = route.params?.serviceId;

  const [loading, setLoading] = useState(true);
  const [userLocation, setUserLocation] = useState(null); // [longitude, latitude]
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [addressPreview, setAddressPreview] = useState("Fetching location...");
  const [geocoding, setGeocoding] = useState(false);
  const [providers, setProviders] = useState([]);

  const cameraRef = useRef(null);
  const mapRef = useRef(null);
  const geocodeTimeout = useRef(null);

  // ─── Load user location ───────────────────────────────────────────────────
  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "Permission Denied",
          "We need your location permission to show nearby providers.",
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
        setSelectedLocation(coords);

        // Reverse geocode user's initial location
        const address = await reverseGeocode(coords[1], coords[0]);
        setAddressPreview(address);
      } catch (e) {
        console.warn("Error fetching location", e);
        const fallback = [85.8245, 20.2961]; // Bhubaneswar fallback
        setUserLocation(fallback);
        setSelectedLocation(fallback);
        setAddressPreview("Bhubaneswar, Odisha");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // ─── Load real providers from backend ─────────────────────────────────────
  useEffect(() => {
    async function loadProviders() {
      try {
        // If we have a serviceId, fetch providers for that service; otherwise fetch all
        const params = serviceId ? { serviceId } : {};
        const resp = await api.get("/api/providers", { params });
        setProviders(resp.data.providers || []);
      } catch (e) {
        // Silently fail — map will just not show markers
        console.warn("Failed to load providers for map:", e);
      }
    }
    loadProviders();
  }, [serviceId]);

  // ─── Handle map pan — debounced reverse geocode ───────────────────────────
  const onRegionDidChange = useCallback(async (event) => {
    const { geometry } = event;
    const centerCoords = geometry.coordinates; // [lon, lat]
    setSelectedLocation(centerCoords);

    // Show loading state immediately
    setGeocoding(true);
    setAddressPreview("Identifying location...");

    // Debounce: cancel previous geocode, wait 300ms
    if (geocodeTimeout.current) clearTimeout(geocodeTimeout.current);
    geocodeTimeout.current = setTimeout(async () => {
      const address = await reverseGeocode(centerCoords[1], centerCoords[0]);
      setAddressPreview(address);
      setGeocoding(false);
    }, 400);
  }, []);

  // ─── Confirm location ─────────────────────────────────────────────────────
  const handleConfirm = () => {
    if (!selectedLocation) return;

    // Pass back ALL original params so BookServiceScreen doesn't lose them
    navigation.navigate({
      name: previousScreen,
      params: {
        // Original service params (carried through from BookServiceScreen)
        serviceId: route.params?.serviceId,
        category: route.params?.category,
        serviceName: route.params?.serviceName,
        // New location data
        selectedCoords: selectedLocation,
        selectedAddress: addressPreview,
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
        <ActivityIndicator size="large" color="#0F172A" />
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

        {/* User location blue dot */}
        <Mapbox.PointAnnotation
          id="user-location"
          coordinate={userLocation}
        >
          <View style={styles.userDot}>
            <View style={styles.userDotInner} />
          </View>
        </Mapbox.PointAnnotation>

        {/* Real provider markers from backend */}
        {providers.map((provider) => {
          // If provider has coordinates, use them; otherwise skip
          // For text-only locations, place them roughly near user location with offset
          // This is MVP — in production you'd store real coordinates
          if (!provider.locationText) return null;

          return (
            <Mapbox.PointAnnotation
              key={String(provider._id)}
              id={String(provider._id)}
              coordinate={getProviderCoord(provider, userLocation)}
            >
              <View style={styles.providerMarker}>
                <Text style={styles.providerMarkerIcon}>
                  {getSkillIcon(provider.skills)}
                </Text>
              </View>
              <Mapbox.Callout title={`${provider.name} • ${provider.skills?.join(", ") || ""}`} />
            </Mapbox.PointAnnotation>
          );
        })}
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

      {/* Provider count badge */}
      {providers.length > 0 && (
        <View style={styles.providerCountBadge}>
          <Text style={styles.providerCountText}>
            {providers.length} pro{providers.length !== 1 ? "s" : ""} nearby
          </Text>
        </View>
      )}

      {/* Bottom Confirmation Sheet */}
      <View style={styles.bottomSheet}>
        <Text style={styles.sheetTitle}>Select Service Location</Text>
        <View style={styles.addressRow}>
          <Text style={styles.addressIcon}>📍</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.addressText} numberOfLines={2}>
              {addressPreview}
            </Text>
            {geocoding && (
              <Text style={styles.geocodingHint}>Identifying place...</Text>
            )}
          </View>
        </View>

        <TouchableOpacity
          style={[styles.confirmBtn, geocoding && styles.confirmBtnDisabled]}
          onPress={handleConfirm}
          activeOpacity={0.8}
          disabled={geocoding}
        >
          <Text style={styles.confirmBtnText}>
            {geocoding ? "Identifying..." : "Confirm Location"}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

// ─── Helper: generate approximate coordinates for text-location providers ────
// In production, providers would store real lat/lng. For MVP, we place them
// near the user's location with small random offsets so they appear on the map.
const providerOffsets = {};
function getProviderCoord(provider, userLocation) {
  const id = String(provider._id);
  if (!providerOffsets[id]) {
    // Generate a deterministic but scattered offset based on provider name
    const hash = id.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0);
    const angle = (hash % 360) * (Math.PI / 180);
    const distance = 0.005 + (hash % 100) * 0.0001; // ~0.5–1.5km offset
    providerOffsets[id] = [
      Math.cos(angle) * distance,
      Math.sin(angle) * distance,
    ];
  }
  return [
    userLocation[0] + providerOffsets[id][0],
    userLocation[1] + providerOffsets[id][1],
  ];
}

// ─── Styles ─────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  center: {
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: "#6B7280",
    fontWeight: "600",
  },
  map: {
    flex: 1,
  },

  // User location dot
  userDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: "rgba(74, 29, 150, 0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  userDotInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#4A1D96",
    borderWidth: 2,
    borderColor: "#FFFFFF",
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
    marginBottom: 34,
  },
  pinIcon: {
    fontSize: 38,
  },

  // Provider markers
  providerMarker: {
    backgroundColor: "#FFFFFF",
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: "#E8E4EF",
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
  },
  providerMarkerIcon: {
    fontSize: 20,
  },

  // Provider count badge
  providerCountBadge: {
    position: "absolute",
    top: Platform.OS === "ios" ? 56 : 40,
    alignSelf: "center",
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 24,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
  },
  providerCountText: {
    color: "#4A1D96",
    fontSize: 14,
    fontWeight: "900",
  },

  // Floating Actions
  myLocationBtn: {
    position: "absolute",
    bottom: 240,
    right: 24,
    backgroundColor: "#FFFFFF",
    width: 52,
    height: 52,
    borderRadius: 26,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
  },
  myLocationIcon: {
    fontSize: 22,
  },

  // Bottom Sheet
  bottomSheet: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "#FFFFFF",
    paddingTop: 32,
    paddingHorizontal: 24,
    paddingBottom: Platform.OS === "ios" ? 40 : 28,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 16,
  },
  sheetTitle: {
    fontSize: 14,
    fontWeight: "900",
    color: "#1F2937",
    marginBottom: 20,
    letterSpacing: -0.2,
  },
  addressRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F3F4F6",
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 12,
    marginBottom: 24,
  },
  addressIcon: {
    fontSize: 20,
    marginRight: 16,
  },
  addressText: {
    flex: 1,
    fontSize: 16,
    fontWeight: "800",
    color: "#000000",
  },
  geocodingHint: {
    fontSize: 13,
    color: "#6B7280",
    fontWeight: "600",
    marginTop: 4,
  },
  confirmBtn: {
    backgroundColor: "#D4540F",
    borderRadius: 12,
    paddingVertical: 18,
    alignItems: "center",
    shadowColor: "#D4540F",
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 5,
  },
  confirmBtnDisabled: {
    opacity: 0.7,
  },
  confirmBtnText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "900",
    letterSpacing: 0.5,
  },
});
