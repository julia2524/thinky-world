import React, { memo } from "react";
import { Image, type ImageSourcePropType } from "react-native";

type Props = {
  source: ImageSourcePropType;
  /** 정사각형 한 변 */
  size: number;
  /** 시계 방향 회전(도) */
  rotation?: number;
  /** 실루엣 한 가지 색으로 보여 주고 싶을 때 (지침서: 색보다 외곽선 관찰) */
  tint?: string;
};

/**
 * 사물 그림 한 장. 정사각형 캔버스 가운데를 중심으로 돌린다.
 * (그래서 사물 이미지는 캔버스 가운데에 놓고 여백을 고르게 — checkImages.mjs 가 확인)
 */
export const ObjectImage = memo(function ObjectImage({ source, size, rotation = 0, tint }: Props) {
  return (
    <Image
      source={source}
      resizeMode="contain"
      fadeDuration={0}
      style={{
        width: size,
        height: size,
        tintColor: tint,
        transform: rotation ? [{ rotate: `${rotation}deg` }] : undefined,
      }}
    />
  );
});
