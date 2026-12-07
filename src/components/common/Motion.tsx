import React, { useEffect, useRef } from "react";
import { Animated, Easing, StyleProp, ViewStyle } from "react-native";

type Base = {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  delay?: number;
};

const ease = Easing.inOut(Easing.sin);

/** 위아래로 둥실 */
export function Float({
  children,
  style,
  amplitude = 4,
  duration = 2200,
  delay = 0,
}: Base & { amplitude?: number; duration?: number }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const a = Animated.sequence([
      Animated.delay(delay),
      Animated.loop(
        Animated.sequence([
          Animated.timing(v, {
            toValue: 1,
            duration,
            easing: ease,
            useNativeDriver: true,
          }),
          Animated.timing(v, {
            toValue: 0,
            duration,
            easing: ease,
            useNativeDriver: true,
          }),
        ]),
      ),
    ]);
    a.start();
    return () => a.stop();
  }, [v, delay, duration]);
  const translateY = v.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -amplitude],
  });
  return (
    <Animated.View style={[style, { transform: [{ translateY }] }]}>
      {children}
    </Animated.View>
  );
}

/** 좌우로 천천히 (구름) */
export function Drift({
  children,
  style,
  distance = 24,
  duration = 9000,
  delay = 0,
}: Base & { distance?: number; duration?: number }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const a = Animated.sequence([
      Animated.delay(delay),
      Animated.loop(
        Animated.sequence([
          Animated.timing(v, {
            toValue: 1,
            duration,
            easing: ease,
            useNativeDriver: true,
          }),
          Animated.timing(v, {
            toValue: 0,
            duration,
            easing: ease,
            useNativeDriver: true,
          }),
        ]),
      ),
    ]);
    a.start();
    return () => a.stop();
  }, [v, delay, duration]);
  const translateX = v.interpolate({
    inputRange: [0, 1],
    outputRange: [0, distance],
  });
  return (
    <Animated.View style={[style, { transform: [{ translateX }] }]}>
      {children}
    </Animated.View>
  );
}

/** 화면을 가로질러 날아가기 (새) */
export function Fly({
  children,
  style,
  from,
  to,
  duration = 14000,
  pause = 6000,
  delay = 0,
}: Base & { from: number; to: number; duration?: number; pause?: number }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const a = Animated.sequence([
      Animated.delay(delay),
      Animated.loop(
        Animated.sequence([
          Animated.timing(v, {
            toValue: 1,
            duration,
            easing: Easing.linear,
            useNativeDriver: true,
          }),
          Animated.delay(pause),
        ]),
      ),
    ]);
    a.start();
    return () => a.stop();
  }, [v, delay, duration, pause]);
  const translateX = v.interpolate({
    inputRange: [0, 1],
    outputRange: [from, to],
  });
  return (
    <Animated.View style={[style, { transform: [{ translateX }] }]}>
      {children}
    </Animated.View>
  );
}

/** 반짝반짝 */
export function Twinkle({
  children,
  style,
  duration = 1200,
  delay = 0,
}: Base & { duration?: number }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const a = Animated.sequence([
      Animated.delay(delay),
      Animated.loop(
        Animated.sequence([
          Animated.timing(v, {
            toValue: 1,
            duration,
            easing: ease,
            useNativeDriver: true,
          }),
          Animated.timing(v, {
            toValue: 0,
            duration,
            easing: ease,
            useNativeDriver: true,
          }),
        ]),
      ),
    ]);
    a.start();
    return () => a.stop();
  }, [v, delay, duration]);
  const opacity = v.interpolate({ inputRange: [0, 1], outputRange: [0.25, 1] });
  const scale = v.interpolate({
    inputRange: [0, 1],
    outputRange: [0.75, 1.15],
  });
  return (
    <Animated.View style={[style, { opacity, transform: [{ scale }] }]}>
      {children}
    </Animated.View>
  );
}
