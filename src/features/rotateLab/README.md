# Rotate Lab (features/rotateLab)

> **사물 이미지 퍼즐 (새 지침서)**: 레벨마다 사물 그림 1장(기준·정답) + 오답 3장.
> `assets/rotateLab/objects/<사물>/target.png · wrong-1.png · wrong-2.png · wrong-3.png` 를 넣고
> `npm run rotate-lab:check` 를 실행하면 검수 후 게임에 자동으로 들어갑니다. 그림이 없는 레벨은 아래 블록 도형 퍼즐로 대신합니다.
> 거울 반사 오답은 쓰지 않습니다 (블록 도형에서도 제외).

회전하는 기준 도형을 보고, 아래 카드 4장 중 **회전만으로 같은 모양**을 찾아 가운데 장치에 끌어다 꽂는 게임 (열쇠를 꽂아 장치를 작동시키는 느낌).
`features/gameRegistry.ts` 에 `rotateLab: RotateLabBoard` 로 등록되어 공통 GameScreen 안에서 동작합니다.

## 진행

- 25 Level × 3 Round. Round 마다 새 기준 도형 (같은 Level 안에서 겹치지 않음)
- 기준 도형은 "돌고 → 쉬고"를 정답이 들어갈 때까지 같은 박자로 계속 반복 (카드는 처음부터 바로 잡을 수 있음, 정답이 들어가면 가까운 90° 방향에 멈춤)
- Round 흐름 (상태 머신): ready(처음 방향 보여 주기) → rotating(90° 단위 회전) → observing(카드 활성화)
  → dragging → 오답이면 살짝 흔들리고 제자리 / 정답이면 장치 한가운데로 날아가 안으로 쏙 들어감 → 장치가 빛남 → 다음 Round
- 카드를 꽂을 수 있는 동안 장치 원판 둘레에 금빛 점선이 숨 쉬고, 카드가 장치 위에 올라오면 밝아짐
- 3 Round 를 모두 맞히면 `onSolved()` → 공통 성공 화면 · 별 저장 · 다음 Level 해금
- 시간 제한 · 오답 횟수 제한 없음. 회전 속도로 난이도를 올리지 않음
- 힌트: 1회째 회전 다시 보기 → 2회째부터 가장 덜 닮은 오답 카드부터 한 장씩 흐리게 (오답 1장은 끝까지 남김)
- 되돌리기 없음 (gameGuides.supportsUndo = false)

## 정답 판정 (engine/shape.ts · engine/validate.ts)

- 두 도형의 네 방향 정규형 중 가장 작은 키(canonicalKey)가 같으면 같은 도형
- 위치 · 좌표 시작점 · 블록 순서 · 색은 무시, **거울 반전은 허용하지 않음** (L 과 J 는 다른 도형)
- 카드의 kind 값이 아니라 엔진이 직접 판정 (`isCorrectChoice`)
- `validatePuzzle` 이 선택지 4개 · 정답 정확히 1개 · 오답이 정답의 회전형이 아님 · 거울 오답이 정답으로 판정되지 않음 ·
  오답끼리 같은 모양 없음 등을 검사하고, 실패하면 `[Rotate Lab L3-R2] …` 형식의 메시지를 돌려줌

## 레벨 (stages/levelConfigs.ts)

난이도 표만 고치면 엔진 수정 없이 조정됩니다. 블록 수만이 아니라 아래 요소를 함께 올립니다.

모든 레벨의 오답은 기준 도형에서 **블록 하나만 옮긴 닮은 도형**입니다 (한눈에 걸러지는 오답 없음).

| 구간 | 기준 도형 | 오답 | 회전 | 색 |
|---|---|---|---|---|
| 1~5 | 4~5블록 | 블록 하나 옮김 → 외곽 크기까지 같음 | 1~2번 | 블록마다 색 (따라가기 쉬움) |
| 6~10 | 5~6블록 비대칭 | 쌍둥이(끝·홈 수까지 같음) 등장 | 2~3번, 반대 방향 | 블록마다 색 |
| 11~15 | 6~7블록 | 쌍둥이 2~3장 | 2~3번 | 카드마다 한 색 |
| 16~20 | 6~7블록 | 거울상 + 쌍둥이 | 2~3번 | 카드마다 한 색 |
| 21~25 | 7블록 | 거울상 + 거울상의 쌍둥이 | 3~4번 | 카드마다 한 색 |

- 오답 종류: `similar`(블록 하나 옮김) → `nearOutline`(외곽 크기도 같음) → `twin`(끝·홈 수까지 같음, 6블록부터 가능)
  → `mirror`(거울상) → `mirrorTwin`(거울상에서 블록 하나 옮김). `different`(확연히 다름)는 엔진에만 남아 있음
- 기준 도형은 항상 회전 대칭이 없는 도형 (돌리면 모양이 확실히 바뀜), 회전 후 처음 방향으로 돌아오지 않음
- 정답 카드는 기준 도형의 마지막 방향과 다른 방향으로 놓임 (Level 1 만 예외: 같은 방향 허용)
- 한 색 모드에서는 기준 도형과 카드 4장이 모두 다른 색 → 색으로 답을 고를 수 없음

## 구조

```
rotateLab/
  types/rotateLab.types.ts     타입 (Shape, LevelConfig, RotatePuzzle, Choice …)
  engine/                      순수 TypeScript (UI 의존 없음)
    shape.ts                   회전 · 정규화 · 동일 판정 · 거울 판정 · 특징 수 · 닮음 정도
    library.ts                 n 블록 도형 전체 목록 (4:7, 5:18, 6:60, 7:196) · 블록 하나 옮긴 변형
    generator.ts               Level 설정 → Round 퍼즐 생성 (+ 힌트용 오답 순서)
    validate.ts                정답 판정 · 레벨 데이터 검증
    palette.ts                 블록 색
  stages/levelConfigs.ts       25 Level 난이도 표
  theme/rotateLabTheme.ts      색 · 에셋 자리(장치/카드) · 연출 시간
  hooks/useRotateLabRound.ts   Round 상태 머신
  components/                  TargetDevice(카드를 꽂는 곳) · ChoiceCard · ShapeView  (DropSlot 은 지금 쓰지 않음)
  screens/                     RotateLabBoard (진입점) · RotateLabRound (한 판)
scripts/rotate-lab/verifyEngine.ts   엔진 테스트 (PHASE 2) + 25 Level 전수 생성·검증
```

```bash
npx tsx scripts/rotate-lab/verifyEngine.ts
npx tsx scripts/rotate-lab/verifyEngine.ts --samples=rotate-lab-samples.json   # 레벨별 예시 퍼즐 저장 (시각 검토용)
```

## 에셋 넣기 (theme/rotateLabTheme.ts)

| 에셋 | 권장 규격 |
|---|---|
| `deviceFrame` 원형 장치 | 정사각형 1024×1024 PNG(투명). 가운데 크림색 원판은 비워 두고, 원판 지름 비율을 `DEVICE_DISC_RATIO` 에 |
| `choiceCard` 선택지 카드 | 정사각형 512×512 PNG(투명), 가운데는 무늬 없는 크림색 |

## 사물 이미지 퍼즐

- 레벨 ↔ 사물 이름: `stages/levelConfigs.ts` 의 `OBJECTS` (지침서 후보 순서, 21~25 미정)
- 정답 = 기준 그림 파일을 코드로 돌린 것 → 정답이 틀릴 수 없음
- 오답 검사 = `scripts/rotate-lab/checkImages.mjs` (투명 배경을 뺀 실루엣을 4방향으로 겹쳐 봄)
  - 실패: 오답이 기준의 회전형과 거의 같음 · 거울상 · 기준 그림이 회전 대칭 · 오답끼리 같음 · 배경이 투명하지 않음
  - 경고: 오답이 너무 달라 한눈에 걸러짐 · 사물이 가운데에서 벗어남 · 사물이 너무 작거나 꽉 참 · 이미지 크기가 서로 다름
  - 결과: `stages/objectAssets.generated.ts`(통과한 사물만) · `scripts/rotate-lab/report/index.html`(검수 시트, 차이 그림)
  - 기준 숫자는 스크립트 맨 위 `T` 에서 조정
- 3 Round 는 같은 그림 4장, 회전 순서 · 카드 방향 · 카드 위치만 바뀜 (Round 난이도 동일)
- 카드 방향: Level 1~5 는 0°·90°, 6~10 은 0°·90°·180°, 11~ 는 네 방향 (`cardRotationsFor`)
- 그림 규격: 정사각형 투명 PNG, 사물은 캔버스 가운데 · 긴 변이 캔버스의 60~90% · 모든 그림 같은 크기
