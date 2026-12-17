import React, { useEffect, useMemo, useRef, useState } from "react";
import { Animated, Easing, Modal, StyleSheet, View } from "react-native";

import { Text } from "../../components/common/AppText";
import { HapticPressable as Pressable } from "../../components/common/HapticPressable";
import { t } from "../../i18n";
import { haptic } from "../../utils/haptics";
import { playSfx } from "../../services/sfx";
import { ASPECT, INSET, UI } from "./menuAssets";
import { Img, PARCHMENT, styles as K, useMenuScale, WoodTitle } from "./MenuKit";

/**
 * 보호자 확인 (부모 게이트)
 *
 * 설정 · 결제처럼 어른만 들어가야 하는 곳 앞에 띄운다.
 * 초등 저학년은 아직 못 푸는 곱셈 (두 자리 × 한 자리)을 내고, 답 4개 중에 고르게 한다.
 * 문제는 열 때마다 바뀐다. 틀리면 새 문제 (몇 번이고 다시 가능, 벌점 없음).
 */

type Quiz = { a: number; b: number; answer: number; choices: number[] };

function makeQuiz(): Quiz {
  const a = 12 + Math.floor(Math.random() * 8); // 12 ~ 19
  const b = 3 + Math.floor(Math.random() * 6); // 3 ~ 8
  const answer = a * b;
  // 헷갈리는 오답: 곱하는 수를 하나 바꾼 값, 더한 값 근처
  const pool = new Set<number>([a * (b + 1), a * (b - 1), (a + 1) * b, (a - 1) * b, answer + 10, answer - 10]);
  pool.delete(answer);
  const wrong = [...pool].filter((n) => n > 0).sort(() => Math.random() - 0.5).slice(0, 3);
  const choices = [answer, ...wrong].sort(() => Math.random() - 0.5);
  return { a, b, answer, choices };
}

export function ParentGate({ visible, onPass, onClose }: { visible: boolean; onPass: () => void; onClose: () => void }) {
  const { W, H, s } = useMenuScale();
  const [quiz, setQuiz] = useState<Quiz>(makeQuiz);
  const [missed, setMissed] = useState(false);
  const shake = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!visible) return;
    setQuiz(makeQuiz());
    setMissed(false);
    playSfx("popup");
  }, [visible]);

  const w = Math.min(W * 0.52, H * 0.8 * ASPECT.popupSmall);
  const h = w / ASPECT.popupSmall;
  const r = INSET.popupSmall;
  const inner = useMemo(() => ({ x: r.x0 * w, y: r.y0 * h, w: (r.x1 - r.x0) * w, h: (r.y1 - r.y0) * h }), [r, w, h]);
  const btn = Math.min((inner.w - 3 * 10 * s) / 4, 74 * s);

  const pick = (n: number) => {
    if (n === quiz.answer) {
      haptic.correct();
      onPass();
      return;
    }
    haptic.wrong();
    playSfx("wrong");
    setMissed(true);
    Animated.sequence([
      Animated.timing(shake, { toValue: 1, duration: 60, easing: Easing.linear, useNativeDriver: true }),
      Animated.timing(shake, { toValue: -1, duration: 100, easing: Easing.linear, useNativeDriver: true }),
      Animated.timing(shake, { toValue: 0, duration: 60, easing: Easing.linear, useNativeDriver: true }),
    ]).start(() => setQuiz(makeQuiz()));
  };

  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent navigationBarTranslucent supportedOrientations={["landscape", "landscape-left", "landscape-right"]} onRequestClose={onClose}>
      <View style={[StyleSheet.absoluteFill, K.center, { backgroundColor: "rgba(40,24,10,0.6)" }]}>
        {/* 바깥을 누르면 닫힘 */}
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} hapticStyle="none" accessibilityLabel={t("common.close")} />
        <Animated.View style={{ width: w, height: h, transform: [{ translateY: h * 0.06 }, { translateX: shake.interpolate({ inputRange: [-1, 1], outputRange: [-10 * s, 10 * s] }) }] }}>
          <Img src={UI.popupSmall} w={w} h={h} mode="stretch" />
          <View pointerEvents="none" style={{ position: "absolute", left: 0, right: 0, top: -h * 0.14, alignItems: "center" }}>
            <WoodTitle text={t("gate.title")} s={s * 0.8} />
          </View>
          <View style={{ position: "absolute", left: inner.x, top: inner.y, width: inner.w, height: inner.h, alignItems: "center", justifyContent: "space-evenly", paddingTop: 12 * s }}>
            <Text style={[K.body, { fontSize: 16 * s, color: "#8C735C", paddingHorizontal: 8 * s }]} numberOfLines={2} adjustsFontSizeToFit minimumFontScale={0.7}>
              {missed ? t("gate.again") : t("gate.ask")}
            </Text>
            <Text style={[K.title, { fontSize: 38 * s }]} fontLang="en" accessibilityLabel={`${quiz.a} × ${quiz.b}`}>
              {quiz.a} × {quiz.b} = ?
            </Text>
            <View style={{ flexDirection: "row", gap: 10 * s }}>
              {quiz.choices.map((n) => (
                <Pressable
                  key={`${quiz.a}-${quiz.b}-${n}`}
                  onPress={() => pick(n)}
                  accessibilityRole="button"
                  accessibilityLabel={String(n)}
                  style={({ pressed }) => ({
                    width: btn,
                    height: btn * 0.8,
                    borderRadius: 14 * s,
                    backgroundColor: PARCHMENT,
                    borderWidth: 3,
                    borderColor: "#C98B4A",
                    alignItems: "center",
                    justifyContent: "center",
                    transform: [{ scale: pressed ? 0.92 : 1 }],
                  })}
                >
                  <Text style={[K.title, { fontSize: 24 * s }]} fontLang="en">
                    {n}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}
