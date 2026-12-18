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
 *
 * 기기 설정의 "글자 크기"는 따르지 않는다 (allowFontScaling=false).
 * 이 앱은 그림 틀(명패 · 버튼 · 말풍선) 안에 글자를 넣고 화면 크기에 맞춰 함께 키우기 때문에,
 * 시스템 글자 크기까지 곱해지면 틀 밖으로 넘친다.
 */
export function Text({ style, fontLang, children, allowFontScaling = false, ...rest }: Props) {
  const lang = useLanguage();
  const family = fontFamilyFor(fontLang ?? lang);
  // 한국어는 낱말 중간에서 줄이 바뀌지 않게 (띄어쓰기에서만 줄바꿈)
  const ko = (fontLang ?? lang) === "ko";
  const body = ko ? keepWords(children) : children;
  const extra = {
    allowFontScaling,
    maxFontSizeMultiplier: allowFontScaling ? undefined : 1,
    ...(ko ? ({ lineBreakStrategyIOS: "hangul-word" } as const) : null),
  };
  if (!family) return <RNText style={style} {...extra} {...rest}>{body}</RNText>;
  return (
    <RNText style={[style, { fontFamily: family, fontWeight: "normal" }]} {...extra} {...rest}>
      {body}
    </RNText>
  );
}

/**
 * 안드로이드는 한글을 글자 단위로 줄바꿈해서 "모양/을"처럼 낱말이 잘린다.
 * 띄어쓰기가 아닌 글자 사이마다 보이지 않는 "붙여 쓰기" 표시(U+2060 WORD JOINER)를 넣어
 * 띄어쓰기에서만 줄이 바뀌게 한다. (아이폰은 lineBreakStrategyIOS="hangul-word" 로 같은 효과)
 */
const JOIN = "\u2060";
function keepWords(node: React.ReactNode): React.ReactNode {
  if (typeof node === "string") return node.replace(/(\S)(?=\S)/gu, `$1${JOIN}`);
  if (Array.isArray(node)) return React.Children.map(node, (n) => (typeof n === "string" ? keepWords(n) : n));
  return node;
}
