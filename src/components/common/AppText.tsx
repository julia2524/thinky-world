import React from "react";
import { Text as RNText, type TextProps } from "react-native";

import { useLanguage, type LanguageCode } from "../../i18n";
import { fontFamilyFor } from "../../i18n/fonts";

type Props = TextProps & {
  /** 이 글자만 다른 언어 글꼴로 (언어 고르기 목록에서 각 언어 이름) */
  fontLang?: LanguageCode;
};

/**
 * 앱 전체에서 쓰는 글자 — 지금 언어에 맞는 귀여운 글꼴을 자동으로 입힌다.
 * (react-native 의 Text 대신 이 Text 를 import 한다)
 *
 * 직접 만든 글꼴은 굵기(fontWeight)를 함께 주면 안드로이드에서 기본 글꼴로 돌아가 버려서,
 * 글꼴을 입힐 때는 굵기를 "normal" 로 맞춘다 (글꼴 자체가 이미 굵다).
 */
export function Text({ style, fontLang, ...rest }: Props) {
  const lang = useLanguage();
  const family = fontFamilyFor(fontLang ?? lang);
  if (!family) return <RNText style={style} {...rest} />;
  return <RNText style={[style, { fontFamily: family, fontWeight: "normal" }]} {...rest} />;
}
