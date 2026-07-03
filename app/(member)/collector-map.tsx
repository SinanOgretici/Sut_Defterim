import React, { useRef, useEffect, useState } from "react";
import { View, Text, StyleSheet, Dimensions, Alert, Pressable } from "react-native";
import MapView, { Marker } from "react-native-maps";
import * as Location from "expo-location";
import { Ionicons } from "@expo/vector-icons";
import { ScreenWrapper } from "../../src/components/layout/ScreenWrapper";
import { Header } from "../../src/components/layout/Header";
import { Loading } from "../../src/components/ui/Loading";
import { Card } from "../../src/components/ui/Card";
import { EmptyState } from "../../src/components/ui/EmptyState";
import { useCollectorLocations } from "../../src/hooks/useCollectorLocation";
import { colors, typography, spacing, borderRadius } from "../../src/theme";
import { formatTimeAgo } from "../../src/utils/formatting";

const { width } = Dimensions.get("window");

export default function CollectorMapScreen() {
  const { data: locations, isLoading, refetch } = useCollectorLocations();
  const mapRef = useRef<MapView>(null);
  const [permissionGranted, setPermissionGranted] = useState(false);

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      setPermissionGranted(status === "granted");
    })();
  }, []);

  useEffect(() => {
    if (locations && locations.length > 0 && mapRef.current) {
      const coords = locations.map((l) => ({
        latitude: l.latitude,
        longitude: l.longitude,
      }));
      if (coords.length === 1) {
        mapRef.current.animateToRegion({
          latitude: coords[0].latitude,
          longitude: coords[0].longitude,
          latitudeDelta: 0.03,
          longitudeDelta: 0.03,
        });
      } else {
        mapRef.current.fitToCoordinates(coords, {
          edgePadding: { top: 60, right: 60, bottom: 60, left: 60 },
          animated: true,
        });
      }
    }
  }, [locations]);

  if (isLoading) return <Loading />;

  const defaultRegion = {
    latitude: 39.9208,
    longitude: 32.8541,
    latitudeDelta: 0.1,
    longitudeDelta: 0.1,
  };

  return (
    <ScreenWrapper padding={false}>
      <Header title="Toplayıcı Konumu" />

      <View style={styles.mapContainer}>
        <MapView
          ref={mapRef}
          style={styles.map}
          initialRegion={defaultRegion}
          showsUserLocation={permissionGranted}
        >
          {locations?.map((loc) => (
            <Marker
              key={loc.collector_id}
              coordinate={{
                latitude: loc.latitude,
                longitude: loc.longitude,
              }}
              title={loc.collector_name}
              description={loc.vehicle_plate ?? ""}
            />
          ))}
        </MapView>

        <Pressable
          style={styles.refreshBtn}
          onPress={() => refetch()}
        >
          <Ionicons name="refresh" size={20} color={colors.primary[600]} />
        </Pressable>
      </View>

      {!locations || locations.length === 0 ? (
        <View style={styles.emptyWrap}>
          <EmptyState
            icon="location-outline"
            title="Konum Bilgisi Yok"
            description="Henüz aktif toplayıcı konumu bulunmuyor."
          />
        </View>
      ) : (
        <View style={styles.infoContainer}>
          {locations.map((loc) => (
            <Card key={loc.collector_id} style={styles.infoCard}>
              <View style={styles.collectorRow}>
                <View style={styles.collectorAvatar}>
                  <Ionicons name="car" size={18} color={colors.primary[600]} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.collectorName}>{loc.collector_name}</Text>
                  {loc.vehicle_plate && (
                    <Text style={styles.plate}>{loc.vehicle_plate}</Text>
                  )}
                </View>
                <View style={styles.timeBadge}>
                  <Ionicons name="time-outline" size={12} color={colors.primary[600]} />
                  <Text style={styles.lastUpdate}>
                    {formatTimeAgo(loc.recorded_at)}
                  </Text>
                </View>
              </View>
            </Card>
          ))}
        </View>
      )}
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  mapContainer: {
    position: "relative",
  },
  map: {
    width,
    height: width * 0.65,
  },
  refreshBtn: {
    position: "absolute",
    top: spacing.md,
    right: spacing.md,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.92)",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  emptyWrap: {
    flex: 1,
  },
  infoContainer: {
    padding: spacing.lg,
    gap: spacing.sm,
  },
  infoCard: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  collectorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  collectorAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primary[50],
    alignItems: "center",
    justifyContent: "center",
  },
  collectorName: {
    ...typography.body,
    fontWeight: "600",
    color: colors.textPrimary,
  },
  plate: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 1,
  },
  timeBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: colors.primary[50],
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: borderRadius.full,
  },
  lastUpdate: {
    ...typography.caption,
    color: colors.primary[700],
  },
});
