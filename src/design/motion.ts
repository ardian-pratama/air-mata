import { Easing, interpolate } from 'remotion';

export const EASE_EXPO_OUT = Easing.bezier(0.16, 1, 0.3, 1);
export const EASE_WHIP = Easing.bezier(0.7, 0, 0.2, 1);
export const SPRING_SNAPPY = { damping: 16, stiffness: 180, mass: 0.7 } as const;

/** Wrapper interpolate Remotion v4 yang selalu ter-clamp di kedua ujung (GEMINI.md #2). */
export function clampInterpolate(
  input: number,
  inputRange: readonly number[],
  outputRange: readonly number[],
  easing?: (t: number) => number
): number {
  return interpolate(input, inputRange, outputRange, {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    ...(easing ? { easing } : {}),
  });
}
