import { TextStyle } from "react-native";

const t = <T extends Record<string, TextStyle>>(x: T) => x;

// 폰트 패밀리는 Nunito/Jua 등을 확정한 뒤 fontFamily만 추가하면 됩니다.
export const typography = t({
  hero: { fontSize: 42, lineHeight: 50, fontWeight: "800" },
  display: { fontSize: 36, lineHeight: 44, fontWeight: "800" },
  heading1: { fontSize: 30, lineHeight: 38, fontWeight: "700" },
  heading2: { fontSize: 26, lineHeight: 34, fontWeight: "700" },
  heading3: { fontSize: 22, lineHeight: 30, fontWeight: "700" },
  subtitle: { fontSize: 20, lineHeight: 28, fontWeight: "600" },
  bodyLarge: { fontSize: 18, lineHeight: 27, fontWeight: "500" },
  body: { fontSize: 16, lineHeight: 24, fontWeight: "400" },
  caption: { fontSize: 14, lineHeight: 20, fontWeight: "500" },
  small: { fontSize: 12, lineHeight: 17, fontWeight: "500" },
});
