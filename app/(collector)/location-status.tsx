import React from "react";
import { View, Text, StyleSheet, Dimensions } from "react-native";
import MapView, { Marker } from "react-native-maps";
import { ScreenWrapper } from "../../src/components/layout/ScreenWrapper";
import { Header } from "../../src/components/layout/Header";
import { Button } from "../../src/components/ui/Button";
import { Card } from "../../src/components/ui/Card";
import { useLocationTracking } from "../../src/hooks/useCollectorLocation";
import { colors, typography, spacing } from "../../src/theme";

const { width } = Dimensions.get("window");

export default function LocationStatusScreen() {
  const { isTracking, error, startTracking, stopTracking } =
    useLocationTracking();

  return (
    <ScreenWrapper scroll>
      <Header title="Konum Paylaşımı" />

      <Card style={styles.statusCard}>
        <View style={styles.statusRow}>
          <View
            style={[
              styles.statusDot,
              {
                backgroundColor: isTracking
                  ? colors.success
                  : colors.neutral[400],
              },
            ]}
          />
          <Text style={styles.statusText}>
            {isTracking ? "Konum Paylaşılıyor" : "Konum Paylaşılmıyor"}
          </Text>
        </View>

        {error && <Text style={styles.errorText}>{error}</Text>}
      </Card>

      <MapView
        style={styles.map}
        showsUserLocation={isTracking}
        followsUserLocation={isTracking}
        initialRegion={{
          latitude: 39.9208,
          longitude: 32.8541,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        }}
      />

      <View style={styles.actions}>
        {isTracking ? (
          <Button
            title="Paylaşımı Durdur"
            onPress={stopTracking}
            variant="outline"
            fullWidth
            icon="pause-circle-outline"
          />
        ) : (
          <Button
            title="Konum Paylaşmaya Başla"
            onPress={startTracking}
            fullWidth
            icon="location"
          />
        )}
      </View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  statusCard: {
    marginBottom: spacing.lg,
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  statusDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
  },
  statusText: {
    ...typography.body,
    fontWeight: "600",
    color: colors.textPrimary,
  },
  errorText: {
    ...typography.bodySmall,
    color: colors.error,
    marginTop: spacing.sm,
  },
  map: {
    width: width - spacing.lg * 2,
    height: width * 0.6,
    borderRadius: 12,
    marginBottom: spacing.xl,
  },
  actions: {
    paddingBottom: spacing["3xl"],
  },
});
