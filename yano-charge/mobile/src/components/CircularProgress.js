/**
 * CircularProgress — SVG-free, works in Expo Go.
 *
 * Uses the two-half-circle rotation technique, but with correct
 * absolute positioning so both halves align perfectly.
 *
 * Visual breakdown:
 *   - A grey full-circle track sits at position (0,0).
 *   - Two coloured half-circles (left-half and right-half) are each
 *     clipped to exactly half the container, then rotated to sweep out
 *     the arc incrementally.
 *   - For 0–50 %: only the right half is visible and rotates 0 → 180°.
 *   - For 50–100 %: left half appears and rotates 0 → 180° while the
 *     right half stays at 180° (fully filled).
 */
import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet } from 'react-native';

const SIZE      = 200;
const THICKNESS = 16;

export default function CircularProgress({
  percent  = 0,
  color    = '#004AAD',
  trackColor = '#E5E7EB',
  children,
}) {
  const anim = useRef(new Animated.Value(percent)).current;

  useEffect(() => {
    Animated.timing(anim, {
      toValue        : Math.min(Math.max(percent, 0), 100),
      duration       : 500,
      useNativeDriver: false,
    }).start();
  }, [percent]);

  // Right half: sweeps from 0 → 180 during 0–50%
  const rightRot = anim.interpolate({
    inputRange : [0, 50, 100],
    outputRange: ['0deg', '180deg', '180deg'],
    extrapolate: 'clamp',
  });

  // Left half: sweeps from 0 → 180 during 50–100%
  const leftRot = anim.interpolate({
    inputRange : [0, 50, 100],
    outputRange: ['0deg', '0deg', '180deg'],
    extrapolate: 'clamp',
  });

  // Left half only appears once we're past 50 %
  const leftOpacity = anim.interpolate({
    inputRange : [49.9, 50],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });

  return (
    <View style={styles.container}>
      {/* ── Track ── */}
      <View
        style={[
          styles.ring,
          { borderColor: trackColor, width: SIZE, height: SIZE, borderRadius: SIZE / 2 },
        ]}
      />

      {/* ── Right half (0–50 %) ── */}
      <View style={[styles.halfClip, styles.rightClip]}>
        <Animated.View
          style={[
            styles.ring,
            styles.rightArc,
            { borderColor: color },
            { transform: [{ rotate: rightRot }] },
          ]}
        />
      </View>

      {/* ── Left half (50–100 %) ── */}
      <View style={[styles.halfClip, styles.leftClip]}>
        <Animated.View
          style={[
            styles.ring,
            styles.leftArc,
            { borderColor: color, opacity: leftOpacity },
            { transform: [{ rotate: leftRot }] },
          ]}
        />
      </View>

      {/* ── Centre content ── */}
      <View style={styles.centre}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width         : SIZE,
    height        : SIZE,
    alignItems    : 'center',
    justifyContent: 'center',
  },

  // The coloured ring (shared by track, left arc, right arc)
  ring: {
    position    : 'absolute',
    width       : SIZE,
    height      : SIZE,
    borderRadius: SIZE / 2,
    borderWidth : THICKNESS,
  },

  // ── Right clip (reveals the right half of the circle) ──
  // Covers only the right 50 % of the container
  rightClip: {
    left    : SIZE / 2,   // start at centre
    right   : 0,
    overflow: 'hidden',
  },

  // ── Left clip (reveals the left half of the circle) ──
  leftClip: {
    left    : 0,
    right   : SIZE / 2,   // end at centre
    overflow: 'hidden',
  },

  halfClip: {
    position: 'absolute',
    top     : 0,
    bottom  : 0,
    width   : SIZE / 2,
    height  : SIZE,
  },

  // Right arc: positioned so it fills the full ring area but only the
  // right half is visible through rightClip. Transparent borders on the
  // left side so only the right arc shows.
  rightArc: {
    left           : -SIZE / 2,  // shift left so the full ring is centred
    borderTopColor : 'transparent',
    borderLeftColor: 'transparent',
    // rotate origin is centre of the full ring
  },

  // Left arc: visible through leftClip. Transparent on right side.
  leftArc: {
    left            : 0,
    borderBottomColor: 'transparent',
    borderRightColor : 'transparent',
  },

  // Centred inner content slot
  centre: {
    position      : 'absolute',
    top           : THICKNESS + 8,
    bottom        : THICKNESS + 8,
    left          : THICKNESS + 8,
    right         : THICKNESS + 8,
    borderRadius  : SIZE,
    alignItems    : 'center',
    justifyContent: 'center',
  },
});
