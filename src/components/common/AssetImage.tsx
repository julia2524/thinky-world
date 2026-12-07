// import React from 'react';
// import { Image, ImageSourcePropType, ImageStyle, StyleProp } from 'react-native';

// export function ratioOf(source: ImageSourcePropType): number {
//   const m = Image.resolveAssetSource(source);
//   return m && m.height ? m.width / m.height : 1; // width / height
// }

// type Props = {
//   source: ImageSourcePropType;
//   width?: number;
//   height?: number;
//   style?: StyleProp<ImageStyle>;
// };

// export function AssetImage({ source, width, height, style }: Props) {
//   const r = ratioOf(source);
//   let w = width;
//   let h = height;
//   if (w !== undefined && h === undefined) h = w / r;
//   if (h !== undefined && w === undefined) w = h * r;
//   return <Image source={source} style={[{ width: w, height: h }, style]} resizeMode="contain" />;
// }

import React from "react";
import {
  Image,
  ImageSourcePropType,
  ImageStyle,
  StyleProp,
} from "react-native";

export function ratioOf(source: ImageSourcePropType): number {
  const m = Image.resolveAssetSource(source);
  return m?.width && m?.height ? m.width / m.height : 1; // width / height
}

type Props = {
  source: ImageSourcePropType;
  width?: number;
  height?: number;
  style?: StyleProp<ImageStyle>;
};

export function AssetImage({ source, width, height, style }: Props) {
  const r = ratioOf(source);
  let w = width;
  let h = height;
  if (w !== undefined && h === undefined) h = w / r;
  if (h !== undefined && w === undefined) w = h * r;
  return (
    <Image
      source={source}
      style={[{ width: w, height: h }, style]}
      resizeMode="contain"
    />
  );
}
