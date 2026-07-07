import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedProps,
  useSharedValue,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';
import { useColors } from '@/hooks/useColors';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

interface StepRingProps {
  steps: number;
  goal: number;
  size?: number;
  strokeWidth?: number;
  showLabels?: boolean;
}

export default function StepRing({
  steps,
  goal,
  size = 200,
  strokeWidth = 16,
  showLabels = true,
}: StepRingProps) {
  const colors = useColors();
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.min(1, steps / Math.max(1, goal));

  const animatedProgress = useSharedValue(0);

  useEffect(() => {
    animatedProgress.value = withTiming(progress, {
      duration: 1200,
      easing: Easing.out(Easing.cubic),
    });
  }, [progress]);

  const animatedProps = useAnimatedProps(() => ({
    strokeDashoffset: circumference * (1 - animatedProgress.value),
  }));

  const percent = Math.round(progress * 100);
  const cx = size / 2;
  const cy = size / 2;

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <Svg width={size} height={size}>
        <Defs>
          <LinearGradient id="stepGradient" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={colors.primary} stopOpacity="1" />
            <Stop offset="1" stopColor={colors.accent} stopOpacity="1" />
          </LinearGradient>
        </Defs>
        {/* Track */}
        <Circle
          cx={cx}
          cy={cy}
          r={radius}
          stroke={colors.muted}
          strokeWidth={strokeWidth}
          fill="none"
        />
        {/* Progress arc */}
        <AnimatedCircle
          cx={cx}
          cy={cy}
          r={radius}
          stroke="url(#stepGradient)"
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={circumference}
          animatedProps={animatedProps}
          strokeLinecap="round"
          rotation="-90"
          origin={`${cx},${cy}`}
        />
      </Svg>
      {showLabels && (
        <View style={styles.center} pointerEvents="none">
          <Text
            style={[
              styles.stepsText,
              { color: colors.foreground, fontFamily: 'Inter_700Bold' },
            ]}
          >
            {steps.toLocaleString()}
          </Text>
          <Text
            style={[
              styles.stepsLabel,
              { color: colors.mutedForeground, fontFamily: 'Inter_400Regular' },
            ]}
          >
            steps
          </Text>
          <View style={[styles.percentBadge, { backgroundColor: colors.primary + '22' }]}>
            <Text
              style={[
                styles.percentText,
                { color: colors.primary, fontFamily: 'Inter_600SemiBold' },
              ]}
            >
              {percent}%
            </Text>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepsText: {
    fontSize: 38,
    lineHeight: 44,
  },
  stepsLabel: {
    fontSize: 13,
    marginTop: 2,
    textTransform: 'uppercase',
    letterSpacing: 1.5,
  },
  percentBadge: {
    marginTop: 8,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 20,
  },
  percentText: {
    fontSize: 12,
    fontWeight: '600' as const,
  },
});
