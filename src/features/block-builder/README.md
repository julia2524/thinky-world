# Block Builder (features/block-builder)

설계서(`BLOCK_BUILDER_LEVEL_DESIGN.md`, `Block Builder — Game Design`)를 구현한 폴리오미노 퍼즐.
`features/gameRegistry.ts` 에 `blockBuilder: BlockBuilderBoard` 로 등록되어 기존 GameScreen 안에서 바로 동작합니다.

## 구조

```
block-builder/
  types/blockBuilder.types.ts      타입 (Puzzle, LevelConfig, Metrics …)
  data/
    pieceLibrary.ts                조각 라이브러리 (ASCII 도안 → 셀 좌표, 29종 사용 + 헥소미노 후보 4종 비활성)
    levelConfigs.ts                25개 레벨 난이도 설정 (수치 기반)
    puzzles.generated.ts           자동 생성된 75개 퍼즐 (직접 수정 X)
    puzzles.ts                     getPuzzle(level, round)
  logic/                           순수 함수 (UI/애니메이션 의존 없음)
    cells.ts                       정규화 · 회전 · 중복 회전 제거
    placement.ts                   점유 맵 · 배치 유효성 · 성공 판정
    solver.ts                      정확 덮기 Solver (오답 조각 선택적, 복수 정답 탐색)
    metrics.ts                     난이도 지표 (외곽 복잡도, 맞물림 …)
    layout.ts                      격자 ↔ 화면 좌표 (한 곳에서 관리)
    interaction.ts                 터치 hit-test · 스냅 · 회전 각도 계산
    hint.ts                        힌트 대상 선택
    validateStageDefinition.ts     설계서 §9 필수 검증
  hooks/
    useBlockBuilderGame.ts         게임 상태(배치/되돌리기/성공)
    useBlockBuilderGestures.ts     제스처(1손가락 드래그 / 2손가락 회전 / 놓기)
  components/                      BlockBuilderPiece / BoardPlate / Tray (렌더링 전용)
  theme/blockBuilderTheme.ts       색상 + 이미지 에셋 슬롯
  screens/
    BlockBuilderBoard.tsx          GameBoard 진입점 (Level 안의 3 Round 진행)
    BlockBuilderRound.tsx          퍼즐 한 판 화면
scripts/block-builder/
  generatePuzzles.ts               퍼즐 생성기 (재현 가능, Solver 검증)
  verifyPuzzles.ts                 전수 검증 + 엔진 단위 테스트
  calibrate.ts                     난이도 윈도 보정용 통계
```

## 명령

```bash
bun scripts/block-builder/verifyPuzzles.ts           # 검증 (또는 npx tsx …)
bun scripts/block-builder/verifyPuzzles.ts --print   # 모든 퍼즐 ASCII 출력
bun scripts/block-builder/generatePuzzles.ts         # 퍼즐 재생성 (levelConfigs 수정 후, 수 분 소요)
```

## 동작 요약

- `stageNumber(1~25)` = Level. 한 Level 은 3 Round 이며 보드 안에서 이어서 진행, 3라운드를 모두 풀면 `onSolved()`.
- 조작: 한 손가락 드래그로 이동, 두 손가락 비틀기로 90° 회전, 손가락을 떼면 격자 스냅 + 유효성 검사.
  잘못된 자리는 부드럽게 원위치. 보조 회전 버튼 제공(`SHOW_ROTATE_ASSIST_BUTTON` 으로 끄기 가능).
- 성공 = "목표 영역을 정확히 한 번씩 덮었는가" (오답 조각이 남아 있어도, 정답이 여러 개여도 정상 판정).
- 힌트(여우 힌트 버튼): 1단계 놓을 조각 강조 → 2단계 들어갈 칸 → 3단계 정답 방향 외곽선.
