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
    backgroundColor: "rgba(37, 99, 235, 0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  userDotInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#2563EB",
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
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 8,
  },

  // Provider markers
  providerMarker: {
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    padding: 7,
    borderWidth: 2,
    borderColor: "#0F172A",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 5,
  },
  providerMarkerIcon: {
    fontSize: 16,
  },

  // Provider count badge
  providerCountBadge: {
    position: "absolute",
    top: Platform.OS === "ios" ? 56 : 40,
    alignSelf: "center",
    backgroundColor: "#0F172A",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
  },
  providerCountText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "800",
  },

  // Floating Actions
  myLocationBtn: {
    position: "absolute",
    bottom: 200,
    right: 16,
    backgroundColor: "#FFFFFF",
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
    borderWidth: 1,
    borderColor: "#F1F5F9",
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
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 20,
    paddingBottom: Platform.OS === "ios" ? 34 : 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 10,
    borderWidth: 1,
    borderColor: "#F1F5F9",
    borderBottomWidth: 0,
  },
  sheetTitle: {
    fontSize: 12,
    fontWeight: "800",
    color: "#94A3B8",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 14,
  },
  addressRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    padding: 14,
    borderRadius: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#F1F5F9",
  },
  addressIcon: {
    fontSize: 18,
    marginRight: 10,
  },
  addressText: {
    flex: 1,
    fontSize: 15,
    fontWeight: "700",
    color: "#0F172A",
  },
  geocodingHint: {
    fontSize: 11,
    color: "#94A3B8",
    fontWeight: "500",
    marginTop: 2,
  },
  confirmBtn: {
    backgroundColor: "#0F172A",
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: "center",
    shadowColor: "#0F172A",
    shadowOpacity: 0.2,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
  },
  confirmBtnDisabled: {
    opacity: 0.6,
  },
  confirmBtnText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
});
