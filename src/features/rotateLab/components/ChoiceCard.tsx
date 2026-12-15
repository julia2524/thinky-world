import { t } from "../../../i18n";
import React, { memo, useEffect, useMemo, useRef, useState } from "react";
import { Animated, Easing, Image, PanResponder, StyleSheet, View } from "react-native";

import { rlTheme, rotateLabAssets } from "../theme/rotateLabTheme";

/** 카드를 놓았을 때 Round 가 알려 주는 결과 */
export type DropResult =
  /** 정답: (x, y) 로 날아가 scale 로 줄어든 뒤, absorb 면 장치 안으로 쏙 사라짐 */
  | { kind: "snap"; x: number; y: number; scale: number; absorb?: boolean }
  | { kind: "back"; wrong: boolean };

type Props = {
  choiceId: string;
  /** 카드 안에 보여 줄 도형·그림 (끌면 이것만 움직임) */
  children: React.ReactNode;
  /** 카드 판에 붙어 있어 끌어도 움직이지 않는 것 (예: 모눈) */
  background?: React.ReactNode;
  left: number;
  top: number;
  size: number;
  /** 지금 끌 수 있는가 (첫 바퀴 회전 이후 · 정답 전) */
  enabled: boolean;
  /** 첫 바퀴 회전이 끝나기 전: 블록을 흐리게 (풀리는 순간 통 튀며 선명해짐) */
  locked: boolean;
  /** 힌트로 치워진 카드 */
  eliminated: boolean;
  onGrab: (choiceId: string) => void;
  /** 끄는 중 카드 가운데 위치 (장치 강조용) */
  onMove: (cx: number, cy: number) => void;
  onRelease: (choiceId: string, cx: number, cy: number) => DropResult;
  onSnapped: (choiceId: string) => void;
};

/**
 * 끌어서 놓는 선택지 카드. 카드 판은 제자리에 있고 블록 도형만 끌려 나간다.
 * - 터치 영역은 카드보다 넓게 (hitSlop)
 * - 끄는 동안 다른 카드·UI 위로 올라옴
 * - 오답이면 살짝 흔들린 뒤 제자리로, 정답이면 장치에 열쇠처럼 꽂혀 안으로 쏙 들어감
 */
export const ChoiceCard = memo(function ChoiceCard({
  choiceId,
  children,
  background,
  left,
  top,
  size,
  enabled,
  locked,
  eliminated,
  onGrab,
  onMove,
  onRelease,
  onSnapped,
}: Props) {
  const offset = useRef(new Animated.ValueXY({ x: 0, y: 0 })).current;
  const scale = useRef(new Animated.Value(1)).current;
  const shake = useRef(new Animated.Value(0)).current;
  const fade = useRef(new Animated.Value(1)).current;
  /** 블록 도형만의 투명도 (장치 안으로 쏙 들어갈 때 사라짐) */
  const shapeFade = useRef(new Animated.Value(1)).current;
  /** 잠김 0 → 풀림 1 */
  const ready = useRef(new Animated.Value(locked ? 0 : 1)).current;

  useEffect(() => {
    if (locked) {
      ready.setValue(0);
      return;
    }
    Animated.spring(ready, { toValue: 1, friction: 4, tension: 90, useNativeDriver: true }).start();
  }, [locked, ready]);
  const [dragging, setDragging] = useState(false);

  const live = useRef({ enabled, eliminated, left, top, size, onGrab, onMove, onRelease, onSnapped });
  live.current = { enabled, eliminated, left, top, size, onGrab, onMove, onRelease, onSnapped };

  useEffect(() => {
    Animated.timing(fade, {
      toValue: eliminated ? 0.28 : 1,
      duration: 280,
      useNativeDriver: true,
    }).start();
  }, [eliminated, fade]);

  const responder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => live.current.enabled && !live.current.eliminated,
        onMoveShouldSetPanResponder: () => live.current.enabled && !live.current.eliminated,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: () => {
          setDragging(true);
          live.current.onGrab(choiceId);
          // 블록을 집어 든 느낌으로 살짝 커짐 (카드 판은 제자리)
          Animated.spring(scale, { toValue: 1.15, friction: 6, useNativeDriver: true }).start();
        },
        onPanResponderMove: (_, g) => {
          offset.setValue({ x: g.dx, y: g.dy });
          const L = live.current;
          L.onMove(L.left + L.size / 2 + g.dx, L.top + L.size / 2 + g.dy);
        },
        onPanResponderRelease: (_, g) => {
          const L = live.current;
          const cx = L.left + L.size / 2 + g.dx;
          const cy = L.top + L.size / 2 + g.dy;
          const result = L.onRelease(choiceId, cx, cy);

          if (result.kind === "snap") {
            Animated.parallel([
              Animated.spring(offset, {
                toValue: { x: result.x - (L.left + L.size / 2), y: result.y - (L.top + L.size / 2) },
                friction: 7,
                tension: 60,
                useNativeDriver: true,
              }),
              Animated.spring(scale, { toValue: result.scale, friction: 6, useNativeDriver: true }),
            ]).start(() => {
              if (!result.absorb) {
                live.current.onSnapped(choiceId);
                return;
              }
              // 장치 안으로 빨려 들어가듯 작아지며 사라짐 → 그 순간 장치 작동
              Animated.parallel([
                Animated.timing(scale, { toValue: 0.15, duration: 260, easing: Easing.in(Easing.quad), useNativeDriver: true }),
                Animated.timing(shapeFade, { toValue: 0, duration: 260, easing: Easing.in(Easing.quad), useNativeDriver: true }),
              ]).start(() => live.current.onSnapped(choiceId));
            });
            return;
          }

          const back = () =>
            Animated.parallel([
              Animated.spring(offset, { toValue: { x: 0, y: 0 }, friction: 7, tension: 50, useNativeDriver: true }),
              Animated.spring(scale, { toValue: 1, friction: 6, useNativeDriver: true }),
            ]).start(() => setDragging(false));

          if (result.wrong) {
            // 짧고 부드럽게 "아니야" 하고 돌아감 (강한 경고 없음)
            Animated.sequence([
              Animated.timing(shake, { toValue: 1, duration: 70, easing: Easing.linear, useNativeDriver: true }),
              Animated.timing(shake, { toValue: -1, duration: 110, easing: Easing.linear, useNativeDriver: true }),
              Animated.timing(shake, { toValue: 0, duration: 70, easing: Easing.linear, useNativeDriver: true }),
            ]).start(back);
          } else {
            back();
          }
        },
        onPanResponderTerminate: () => {
          Animated.parallel([
            Animated.spring(offset, { toValue: { x: 0, y: 0 }, useNativeDriver: true }),
            Animated.spring(scale, { toValue: 1, useNativeDriver: true }),
          ]).start(() => setDragging(false));
        },
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [choiceId],
  );

  const asset = rotateLabAssets.choiceCard;
  const hit = size * 0.12;

  // 카드 판은 제자리에 있고, 블록 도형만 손가락을 따라 움직인다
  return (
    <View
      collapsable={false}
      hitSlop={{ top: hit, bottom: hit, left: hit, right: hit }}
      accessibilityRole="button"
      accessibilityLabel={t("rl.choiceA11y", { id: choiceId })}
      style={{
        position: "absolute",
        left,
        top,
        width: size,
        height: size,
        zIndex: dragging ? 50 : 1,
        elevation: dragging ? 12 : 0,
      }}
      {...responder.panHandlers}
    >
      {/* 카드 판 (움직이지 않음) */}
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { opacity: fade }]}>
        {asset ? (
          <Image
            source={asset}
            resizeMode="stretch"
            // absoluteFill 만으로는 이미지가 원본 크기로 그려져서, 크기를 직접 준다
            style={{ position: "absolute", left: 0, top: 0, width: size, height: size }}
          />
        ) : (
          <View style={[StyleSheet.absoluteFill, styles.card, { borderRadius: size * 0.12, borderWidth: Math.max(2, size * 0.045) }]}>
            <View style={[styles.cardInner, { borderRadius: size * 0.08, margin: size * 0.05 }]} />
          </View>
        )}
        {background && <View style={[StyleSheet.absoluteFill, styles.center]}>{background}</View>}
      </Animated.View>

      {/* 블록 도형 (끌면 이것만 움직임) */}
      <Animated.View
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFill,
          styles.center,
          {
            opacity: Animated.multiply(
              Animated.multiply(fade, shapeFade),
              ready.interpolate({ inputRange: [0, 1], outputRange: [0.45, 1] }),
            ),
            transform: [
              {
                translateX: Animated.add(
                  offset.x,
                  shake.interpolate({ inputRange: [-1, 1], outputRange: [-size * 0.06, size * 0.06] }),
                ),
              },
              { translateY: offset.y },
              { scale },
              // 풀리는 순간 살짝 커졌다가 제자리로
              { scale: ready.interpolate({ inputRange: [0, 0.6, 1], outputRange: [0.92, 1.08, 1], extrapolate: "clamp" }) },
            ],
          },
        ]}
      >
        {children}
      </Animated.View>
    </View>
  );
});

const styles = StyleSheet.create({
  card: {
    backgroundColor: rlTheme.woodLight,
    borderColor: rlTheme.wood,
    shadowColor: "#4A2C18",
    shadowOpacity: 0.28,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  cardInner: {
    flex: 1,
    backgroundColor: rlTheme.cream,
    borderWidth: 1,
    borderColor: "rgba(169, 104, 59, 0.35)",
  },
  center: {
    alignItems: "center",
    justifyContent: "center",
  },
});
