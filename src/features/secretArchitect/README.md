# Secret Architect (features/secretArchitect)

그림 슬라이딩 퍼즐. `features/gameRegistry.ts` 에 `secretArchitect: SecretArchitectBoard` 로 등록되어
공통 GameScreen 안에서 동작합니다. (헤더 · 여우 · 재시작/되돌리기/힌트 · 성공 화면은 공통 컴포넌트 그대로)

## 진행

- 25 Level × 3 Round. Level 마다 그림 1장, Round 1·2·3 = 2×2 · 3×3 · 4×4
- Round 흐름: 완성 그림 미리보기 → START 레버(누르거나 아래로 당기기) → 섞기 연출 → 플레이 → 완성 → 다음 Round
- 3 Round 를 모두 완성하면 `onSolved()` → 공통 성공 화면 · 별 저장 · 다음 Level 해금
- 조작: 빈칸 옆 조각을 톡 누르거나, 빈칸 쪽으로 밀기. 그 밖의 조각은 반응하지 않음
- 힌트: 1단계 밀어야 할 조각 반짝임 → 2단계부터 방향 화살표 추가. 미리보기 중에는 START 레버가 반짝임
- 되돌리기: 마지막 이동 1칸씩 취소 / 재시작: Round 1 부터 새로 섞기 (Block Builder 와 동일)

## 구조

```
secretArchitect/
  types/slidingPuzzle.types.ts   타입 (BoardState, RoundConfig, Scramble …)
  engine/                        순수 함수 (UI 의존 없음)
    board.ts                     이동 규칙 · 완성 판정 · 해결 가능성 검사
    solver.ts                    최소 이동 Solver (IDA* + 맨해튼 + 선형 충돌, 탐색량 제한)
    scramble.ts                  섞기: 실제 이동만 반복 → Solver 로 최소 이동 수 측정 → 범위 안이면 채택
    hint.ts                      힌트: 최단 풀이 첫 수 (4×4 한도 초과 시 지나온 길 되돌리기)
  stages/
    levelConfigs.ts              25 Level 난이도 (Round 별 최소 이동 수 범위) ← 플레이 테스트 후 조정
    levelPictures.ts             Level 별 그림 ← 실제 그림으로 교체
  theme/secretArchitectTheme.ts  색상 · 에셋 슬롯(틀/레버) · 틀 두께 비율 · 연출 시간
  hooks/useSlidingPuzzle.ts      Round 상태 (preview / shuffling / playing / solved)
  components/                    SlidingTile · PuzzleFrame · StartLever (렌더링 전용)
  screens/
    SecretArchitectBoard.tsx     GameBoard 진입점 (Level 안의 3 Round 진행)
    SecretArchitectRound.tsx     퍼즐 한 판 화면
scripts/secret-architect/verifyEngine.ts   엔진 전수 검증
```

## 검증

```bash
npx tsx scripts/secret-architect/verifyEngine.ts        # 또는 bun scripts/secret-architect/verifyEngine.ts
```

## 에셋 넣기

| 에셋 | 넣는 곳 | 권장 규격 |
|---|---|---|
| Level 그림 | `stages/levelPictures.ts` | 정사각형 1200×1200 WebP (품질 80~85), 테두리·글씨 없이 그림만 |
| 퍼즐판 틀 | `theme` 의 `boardFrame` | 정사각형 1200×1200 PNG/WebP(투명), 창은 가장자리에서 `FRAME_INNER_INSET`(6%) 안쪽 |
| 레버 레일 | `theme` 의 `leverTrack` | 세로형 200×960 PNG(투명) |
| 레버 손잡이 | `theme` 의 `leverKnob` | 정사각형 240×240 PNG(투명), START 글씨 포함 |
