import React from "react";
import { View, type ImageSourcePropType } from "react-native";

import { A } from "../../constants/assets";
import { ratioOf } from "../../components/common/AssetImage";
import { stImages } from "../settings/settingsAssets";
import { usePlayer } from "../player/playerStore";
import { DressedFox } from "./CollectionScreen";
import { ASPECT, UI } from "./menuAssets";
import { Img } from "./MenuKit";
import { POSE_WEAR } from "./mascotWearArt";

/**
 * 마스코트 여우: 어디에 나오든 아이가 컬렉션에서 고른 옷을 입는다.
 *
 * - base   : 서 있는 기본 여우. 모자 · 목 · 가방 · 안경 전부 (컬렉션과 같은 그림)
 * - 그 밖의 자세: 원래 그림 위에 모자 · 안경 · 목 층을 겹친다 (가방은 그림에 있는 그대로)
 */
export type MascotPose = "base" | "explorer" | "avatar" | "cheer" | "wrench" | "medal" | "gift" | "codex";

const POSE_SRC: Record<Exclude<MascotPose, "base">, ImageSourcePropType> = {
  explorer: A.fox,
  avatar: A.foxAvatar,
  cheer: A.foxSuccess,
  wrench: stImages.foxWrench,
  medal: UI.foxMedal,
  gift: UI.foxGift,
  codex: UI.foxCodex,
};

/** 높이만 주면 그림 비율대로 폭을 정한다. flip: 좌우 뒤집기 (옷도 같이) */
export function Mascot({ pose, height, flip }: { pose: MascotPose; height: number; flip?: boolean }) {
  const { equipped } = usePlayer();
  const flipStyle = flip ? { transform: [{ scaleX: -1 }] } : undefined;

  if (pose === "base") {
    const w = height * ASPECT.foxBase;
    return (
      <View style={[{ width: w, height }, flipStyle]}>
        <DressedFox w={w} h={height} equipped={equipped} />
      </View>
    );
  }

  const src = POSE_SRC[pose];
  const w = height * ratioOf(src);
  const layers = POSE_WEAR[pose] ?? {};
  // 겹치는 순서: 목 → 안경 → 모자
  // (빨간 스카프는 자세 그림에 이미 그려져 있어서 겹치지 않는다)
  const neck = equipped.neck === "redScarf" ? undefined : equipped.neck;
  const on = [neck, equipped.glasses, equipped.hat].filter((id): id is NonNullable<typeof id> => !!id && !!layers[id]);
  return (
    <View style={[{ width: w, height }, flipStyle]}>
      <Img src={src} w={w} h={height} />
      {on.map((id) => (
        <Img key={id} src={layers[id]!} w={w} h={height} mode="stretch" />
      ))}
    </View>
  );
}
