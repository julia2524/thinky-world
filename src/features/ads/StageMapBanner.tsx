import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { AD_CONFIG } from "./adConfig";

type Props = {
  /** 배너를 놓을 수 있는 가로 구간 (화면 좌표): 왼쪽 버튼 묶음 오른쪽 끝 ~ 별 표시 왼쪽 끝 */
  freeLeft: number;
  freeRight: number;
  /** 배너 세로 가운데를 맞출 y (위쪽 버튼 줄의 가운데) */
  centerY: number;
};

/**
 * 스테이지 맵 위쪽 가운데 배너 자리.
 *
 *   [←][게임 이름]      [ 광고 320×50 ]      [★ 12]
 *
 * - 레벨 노드는 화면 높이의 35% 아래에만 있어서 위쪽 띠는 비어 있다.
 *   아래쪽에는 1·2·24레벨 노드(높이 92%)가 있어서 배너를 두면 가린다.
 * - 빈 구간이 배너보다 좁으면 (작은 폰 · 긴 게임 이름) 버튼과 겹치지 않게 아예 보여 주지 않는다.
 */
export function StageMapBanner({ freeLeft, freeRight, centerY }: Props) {
  const { width, height, minGap } = AD_CONFIG.banner;
  const room = freeRight - freeLeft - minGap * 2;
  if (room < width) return null;

  const showPlaceholder = !AD_CONFIG.enabled && __DEV__ && AD_CONFIG.showPlaceholderInDev;
  if (!AD_CONFIG.enabled && !showPlaceholder) return null;

  const left = freeLeft + minGap + (room - width) / 2;
  const top = Math.max(0, centerY - height / 2);

  return (
    <View style={[styles.slot, { left, top, width, height }]}>
      {showPlaceholder ? (
        <View style={styles.placeholder}>
          <Text style={styles.placeholderText}>AD 320×50</Text>
        </View>
      ) : (
        // 광고 SDK 배너 컴포넌트를 여기에 넣는다 (못 받아오면 null 을 돌려 자리를 접기)
        null
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  slot: { position: "absolute", zIndex: 30, overflow: "hidden", borderRadius: 6 },
  placeholder: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderStyle: "dashed",
    borderColor: "rgba(89,64,47,0.6)",
    backgroundColor: "rgba(255,249,235,0.7)",
  },
  placeholderText: { color: "#59402F", fontWeight: "800", fontSize: 13 },
});
