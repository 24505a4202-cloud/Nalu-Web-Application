import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';
import { useColors } from '@/hooks/useColors';

interface DataPoint {
  level: number;
  label: string;
}

interface MiniChartProps {
  data: DataPoint[];
  height?: number;
  showLabels?: boolean;
}

export function MiniChart({ data, height = 120, showLabels = true }: MiniChartProps) {
  const colors = useColors();

  if (!data || data.length === 0) {
    return <View style={[styles.empty, { height }]} />;
  }

  const W = 320;
  const H = height - (showLabels ? 24 : 0);
  const PAD = 8;

  const minVal = 0;
  const maxVal = 100;

  const points = data.map((d, i) => {
    const x = PAD + (i / Math.max(data.length - 1, 1)) * (W - PAD * 2);
    const y = PAD + (1 - (d.level - minVal) / (maxVal - minVal)) * (H - PAD * 2);
    return { x, y, label: d.label };
  });

  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  const areaPath = `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${H} L ${points[0].x.toFixed(1)} ${H} Z`;

  // Show every Nth label
  const labelStep = Math.max(1, Math.floor(data.length / 5));
  const labelPoints = points.filter((_, i) => i % labelStep === 0 || i === points.length - 1);

  return (
    <View style={{ height }}>
      <Svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
        <Defs>
          <LinearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={colors.primary} stopOpacity="0.25" />
            <Stop offset="1" stopColor={colors.primary} stopOpacity="0" />
          </LinearGradient>
        </Defs>
        <Path d={areaPath} fill="url(#grad)" />
        <Path d={linePath} stroke={colors.primary} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
      {showLabels ? (
        <View style={styles.labels}>
          {labelPoints.map((p, i) => (
            <Text
              key={i}
              style={[styles.label, { color: colors.mutedForeground, left: (p.x / W) * 100 + '%' as any }]}
            >
              {p.label}
            </Text>
          ))}
        </View>
      ) : null}
    </View>
  );
}

export function BarChart({ data, height = 80 }: { data: DataPoint[]; height?: number }) {
  const colors = useColors();
  if (!data || data.length === 0) return <View style={[styles.empty, { height }]} />;

  const maxVal = Math.max(...data.map((d) => d.level), 1);
  const barW = 100 / data.length;

  return (
    <View style={{ height }}>
      <View style={styles.barContainer}>
        {data.map((d, i) => (
          <View key={i} style={[styles.barWrap, { width: `${barW}%` as any }]}>
            <View
              style={[
                styles.bar,
                {
                  height: `${(d.level / maxVal) * 100}%` as any,
                  backgroundColor: colors.primary,
                  borderRadius: 3,
                  opacity: 0.8,
                },
              ]}
            />
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  empty: {
    backgroundColor: 'transparent',
  },
  labels: {
    position: 'relative',
    height: 20,
  },
  label: {
    position: 'absolute',
    fontSize: 10,
    fontFamily: 'Inter_400Regular',
    transform: [{ translateX: -16 }],
  },
  barContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 2,
    paddingHorizontal: 4,
  },
  barWrap: {
    height: '100%',
    justifyContent: 'flex-end',
  },
  bar: {
    minHeight: 4,
  },
});
