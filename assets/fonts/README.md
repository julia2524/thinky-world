# 글꼴 (모두 SIL Open Font License 1.1 — 앱에 넣어 무료로 배포 가능)

| 파일 | 글꼴 | 쓰는 언어 |
|---|---|---|
| (패키지) @expo-google-fonts/jua | Jua | 한국어 |
| Baloo2-Bold.ttf | Baloo 2 Bold | 영어 · 유럽어 · 베트남어 · 인도네시아어 등 라틴 문자, 힌디어 · 마라티어 · 네팔어 |
| ZCOOLKuaiLe-Regular.ttf | ZCOOL KuaiLe (站酷快乐体) | 简体中文 · 吴语 |
| ChironGoRoundTC-Bold-subset.ttf | Chiron GoRound TC Bold | 繁體中文 · 粵語 |
| BalooBhaijaan2-Bold.ttf | Baloo Bhaijaan 2 Bold | 아랍어 · 이집트 아랍어 · 페르시아어 · 우르두어 · 서부 펀자브어 |

- Chiron GoRound TC 는 원본이 27MB 라서, 앱 문장에 쓰는 글자만 남긴 부분 글꼴(약 0.3MB)이다.
  번체 · 광둥어 문장을 바꾸면 `python3 scripts/fonts/subset_tc.py <원본 ChironGoRoundTC-Bold.ttf>` 로 다시 만든다
  (원본: npm 패키지 @expo-google-fonts/chiron-goround-tc 의 700Bold). 빠진 글자는 휴대폰 기본 글꼴로 대신 보인다.
- 그 밖의 언어(일본어 · 그리스어 · 러시아어 · 벵골어 · 타밀어 · 텔루구어 · 태국어 · 하우사어)는 휴대폰 기본 글꼴.
- 라이선스 전문: https://openfontlicense.org (Chiron 은 OFL-ChironGoRoundTC.txt)
