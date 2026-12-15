import React, { memo, useEffect, useMemo, useRef, useState } from "react";
import { Animated, Easing, PanResponder, StyleSheet, View } from "react-native";

import { pmTheme } from "../theme/patternMachineTheme";

/** 조각을 놓았을 때 Round 가 알려 주는 결과 */
export type DropResult =
  /** 맞는 칸: (x, y) 가운데로 날아가 scale 크기로 맞춰 앉음 */
  | { kind: "snap"; x: number; y: number; scale: number }
  | { kind: "back"; wrong: boolean };

type Props = {
  id: string;
  children: React.ReactNode;
  left: number;
  top: number;
  size: number;
  enabled: boolean;
  /** 판에 놓여서 트레이에서 사라짐 */
  placed: boolean;
  /** 힌트 2 로 치워짐 */
  eliminated: boolean;
  /** 힌트 3: 이 조각을 써 봐 (금빛 테) */
  suggested: boolean;
  onGrab: (id: string) => void;
  onRelease: (id: string, cx: number, cy: number) => DropResult;
  onSnapped: (id: string) => void;
};

/**
 * 트레이의 조각. 끌어서 판의 칸에 놓는다.
 * 틀리면 살짝 흔들리고 제자리로 (벌점 없음), 맞으면 칸에 착 들어간다.
 */
export const TrayPiece = memo(function TrayPiece({
  id,
  children,
  left,
  top,
  size,
  enabled,
  placed,
  eliminated,
  suggested,
  onGrab,
  onRelease,
  onSnapped,
}: Props) {
  const offset = useRef(new Animated.ValueXY({ x: 0, y: 0 })).current;
  const scale = useRef(new Animated.Value(1)).current;
  const shake = useRef(new Animated.Value(0)).current;
  const fade = useRef(new Animated.Value(1)).current;
  const [dragging, setDragging] = useState(false);
  const [hidden, setHidden] = useState(false);

  const live = useRef({ enabled, eliminated, placed, left, top, size, onGrab, onRelease, onSnapped });
  live.current = { enabled, eliminated, placed, left, top, size, onGrab, onRelease, onSnapped };

  useEffect(() => {
    Animated.timing(fade, { toValue: eliminated ? 0.25 : 1, duration: 280, useNativeDriver: true }).start();
  }, [eliminated, fade]);

  // 다시 트레이로 돌아오는 경우(라운드가 바뀌지 않는 한 없음)를 위해
  useEffect(() => {
    if (!placed) {
      setHidden(false);
      offset.setValue({ x: 0, y: 0 });
      scale.setValue(1);
    }
  }, [placed, offset, scale]);

  const responder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => live.current.enabled && !live.current.eliminated && !live.current.placed,
        onMoveShouldSetPanResponder: () => live.current.enabled && !live.current.eliminated && !live.current.placed,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: () => {
          setDragging(true);
          live.current.onGrab(id);
          Animated.spring(scale, { toValue: 1.15, friction: 6, useNativeDriver: true }).start();
        },
        onPanResponderMove: (_, g) => offset.setValue({ x: g.dx, y: g.dy }),
        onPanResponderRelease: (_, g) => {
          const L = live.current;
          const cx = L.left + L.size / 2 + g.dx;
          const cy = L.top + L.size / 2 + g.dy;
          const result = L.onRelease(id, cx, cy);
          if (result.kind === "snap") {
            Animated.parallel([
              Animated.spring(offset, {
                toValue: { x: result.x - (L.left + L.size / 2), y: result.y - (L.top + L.size / 2) },
                friction: 7,
                tension: 70,
                useNativeDriver: true,
              }),
              Animated.spring(scale, { toValue: result.scale, friction: 7, useNativeDriver: true }),
            ]).start(() => {
              setHidden(true); // 판의 칸이 이 조각을 그린다
              setDragging(false);
              live.current.onSnapped(id);
            });
            return;
          }
          const back = () =>
            Animated.parallel([
              Animated.spring(offset, { toValue: { x: 0, y: 0 }, friction: 7, tension: 50, useNativeDriver: true }),
              Animated.spring(scale, { toValue: 1, friction: 6, useNativeDriver: true }),
            ]).start(() => setDragging(false));
          if (result.wrong) {
            Animated.sequence([
              Animated.timing(shake, { toValue: 1, duration: 70, easing: Easing.linear, useNativeDriver: true }),
              Animated.timing(shake, { toValue: -1, duration: 110, easing: Easing.linear, useNativeDriver: true }),
              Animated.timing(shake, { toValue: 0, duration: 70, easing: Easing.linear, useNativeDriver: true }),
            ]).start(back);
          } else back();
        },
        onPanResponderTerminate: () => {
          Animated.parallel([
            Animated.spring(offset, { toValue: { x: 0, y: 0 }, useNativeDriver: true }),
            Animated.spring(scale, { toValue: 1, useNativeDriver: true }),
          ]).start(() => setDragging(false));
        },
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [id],
  );

  const hit = size * 0.12;
  const ring = size * 0.06;

  return (
    <View
      collapsable={false}
      hitSlop={{ top: hit, bottom: hit, left: hit, right: hit }}
      accessibilityRole="button"
      accessibilityLabel={`조각 ${id}`}
      style={{ position: "absolute", left, top, width: size, height: size, zIndex: dragging ? 50 : 2, elevation: dragging ? 12 : 0 }}
      {...responder.panHandlers}
    >
      {/* 트레이 자리 (움직이지 않음) */}
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.socket, { borderRadius: size * 0.2 }]} />
      {suggested && !placed && (
        <View
          pointerEvents="none"
          style={{
            position: "absolute",
            left: -ring,
            top: -ring,
            width: size + ring * 2,
            height: size + ring * 2,
            borderRadius: size * 0.24,
            borderWidth: ring,
            borderColor: pmTheme.gold,
            backgroundColor: "rgba(255, 224, 138, 0.3)",
          }}
        />
      )}
      {!hidden && (
        <Animated.View
          pointerEvents="none"
          style={[
            StyleSheet.absoluteFill,
            {
              opacity: fade,
              transform: [
                { translateX: Animated.add(offset.x, shake.interpolate({ inputRange: [-1, 1], outputRange: [-size * 0.07, size * 0.07] })) },
                { translateY: offset.y },
                { scale },
              ],
            },
          ]}
        >
          {children}
        </Animated.View>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  socket: {
    backgroundColor: "rgba(60, 35, 15, 0.28)",
    borderWidth: 1.5,
    borderColor: "rgba(255, 230, 190, 0.25)",
  },
});
