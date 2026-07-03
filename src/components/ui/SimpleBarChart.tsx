import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { colors, typography, spacing } from "../../theme";

interface BarData {
  label: string;
  value: number;
}

interface SimpleBarChartProps {
  data: BarData[];
  unit?: string;
  barColor?: string;
  height?: number;
}

export function SimpleBarChart({
  data,
  unit = "",
  barColor = colors.primary[500],
  height = 160,
}: SimpleBarChartProps) {
  const maxValue = Math.max(...data.map((d) => d.value), 1);

  return (
    <View style={[styles.container, { height }]}>
      <View style={styles.barsRow}>
        {data.map((item, index) => {
          const barHeight = (item.value / maxValue) * (height - 40);
          return (
            <View key={index} style={styles.barCol}>
              <Text style={styles.barValue}>
                {item.value > 0 ? item.value.toFixed(0) : ""}
              </Text>
              <View
                style={[
                  styles.bar,
                  {
                    height: Math.max(barHeight, 2),
                    backgroundColor: barColor,
                    opacity: item.value > 0 ? 1 : 0.2,
                  },
                ]}
              />
              <Text style={styles.barLabel} numberOfLines={1}>
                {item.label}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: spacing.sm,
  },
  barsRow: {
    flex: 1,
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 4,
  },
  barCol: {
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-end",
  },
  barValue: {
    ...typography.caption,
    color: colors.textSecondary,
    fontSize: 9,
    marginBottom: 2,
  },
  bar: {
    width: "70%",
    borderRadius: 4,
    minWidth: 8,
  },
  barLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    fontSize: 9,
    marginTop: 4,
    textAlign: "center",
  },
});
