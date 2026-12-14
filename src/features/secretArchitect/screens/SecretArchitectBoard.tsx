import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import {
  StyleSheet,
  useWindowDimensions,
  View,
  type LayoutChangeEvent,
} from "react-native";

import type { GameBoardHandle, GameBoardProps } from "../../gameBoardTypes";
import { preloadImageAssets } from "../../../utils/preloadAssets";
import { getLevelConfig, ROUNDS_PER_LEVEL, TOTAL_LEVELS } from "../stages/levelConfigs";
import { getLevelPicture } from "../stages/levelPictures";
import { LEVER_GUIDE_ARROW } from "../theme/secretArchitectTheme";
import {
  SecretArchitectRound,
  type SecretArchitectRoundHandle,
} from "./SecretArchitectRound";

/**
 * Secret Architect GameBoard (GameScreen 이 알고 있는 유일한 진입점).
 *
 * - stageNumber(1~25) = Level. Level 마다 그림 1장, 3 Round(2×2 → 3×3 → 4×4)를 이 안에서 이어서 진행.
 *   3 Round 를 모두 완성했을 때만 onSolved 를 호출한다. (Block Builder 와 같은 방식)
 * - 각 Round: 완성 그림 미리보기 → START 레버 → 섞기 → 플레이 → 완성
 * - 재시작은 GameScreen 의 key 변경 → Board 재마운트 → Round 1 부터 새로 섞음
 */
export const SecretArchitectBoard = forwardRef<GameBoardHandle, GameBoardProps>(
  function SecretArchitectBoard(
    {
      stageNumber,
      onSolved,
      onUndoAvailableChange,
      onInteractionStart,
      onRoundChange,
      titleCenterX,
    },
    ref,
  ) {
    const [size, setSize] = useState<{ width: number; height: number } | null>(null);
    // 퍼즐판을 헤더 제목과 같은 세로선에 두기 위해 옮길 양.
    // (게임 영역은 오른쪽 여우·버튼 칸 때문에 화면 가운데보다 왼쪽에 있음)
    const [screenShift, setScreenShift] = useState(0);
    const rootRef = useRef<React.ComponentRef<typeof View>>(null);
    const { width: windowWidth } = useWindowDimensions();
    const [round, setRound] = useState(1);
    const [pictureReady, setPictureReady] = useState(false);
    const roundRef = useRef<SecretArchitectRoundHandle>(null);
    const solvedCalled = useRef(false);

    const levelConfig = getLevelConfig(stageNumber);
    const picture = getLevelPicture(stageNumber);
    const roundConfig = levelConfig.rounds[Math.min(round, levelConfig.rounds.length) - 1];

    // 이번 Level 그림을 먼저 불러오고, 다음 Level 그림은 뒤에서 미리 받아 둔다
    useEffect(() => {
      let alive = true;
      preloadImageAssets([picture]).finally(() => alive && setPictureReady(true));
      if (stageNumber < TOTAL_LEVELS) void preloadImageAssets([getLevelPicture(stageNumber + 1)]);
      return () => {
        alive = false;
      };
    }, [picture, stageNumber]);

    useImperativeHandle(
      ref,
      () => ({
        undo: () => roundRef.current?.undo(),
        // 아직 Round 화면이 없으면(그림 로딩 중) 힌트로 세지 않음
        showHint: (level) => roundRef.current?.showHint(level) ?? false,
        // 개발자 테스트: Round 바로 가기 (GameScreen 의 테스트 패널)
        setTestRound: (r: number) => {
          solvedCalled.current = false;
          setRound(r);
        },
      }),
      [],
    );

    const handleLayout = (e: LayoutChangeEvent) => {
      const { width, height } = e.nativeEvent.layout;
      setSize((prev) =>
        prev && Math.abs(prev.width - width) < 1 && Math.abs(prev.height - height) < 1
          ? prev
          : { width: Math.floor(width), height: Math.floor(height) },
      );
      measureShift();
    };

    const measureShift = useCallback(() => {
      rootRef.current?.measureInWindow((x, _y, w) => {
        if (!w) return;
        // 제목 위치를 알면 제목 기준, 아직 모르면 화면 가운데 기준
        const target = titleCenterX ?? windowWidth / 2;
        const shift = Math.round(target - (x + w / 2));
        setScreenShift((prev) => (Math.abs(prev - shift) < 1 ? prev : shift));
      });
    }, [windowWidth, titleCenterX]);

    // 화면 회전 · 크기 변경 시 다시 잰다
    useEffect(() => {
      measureShift();
    }, [measureShift]);

    const handleRoundCleared = useCallback(() => {
      if (round < ROUNDS_PER_LEVEL) {
        setRound((r) => r + 1);
        return;
      }
      if (solvedCalled.current) return;
      solvedCalled.current = true;
      onSolved();
    }, [round, onSolved]);

    useEffect(() => {
      onUndoAvailableChange?.(false);
      onRoundChange?.(round);
    }, [round, onUndoAvailableChange, onRoundChange]);

    return (
      <View ref={rootRef} style={styles.root} onLayout={handleLayout}>
        {size && size.width > 0 && size.height > 0 && pictureReady && (
          <SecretArchitectRound
            key={`${stageNumber}-${round}`}
            ref={roundRef}
            picture={picture}
            config={roundConfig}
            round={round}
            totalRounds={ROUNDS_PER_LEVEL}
            width={size.width}
            height={size.height}
            centerShift={screenShift}
            showPullGuide={stageNumber <= LEVER_GUIDE_ARROW.untilLevel}
            onRoundCleared={handleRoundCleared}
            onUndoAvailableChange={onUndoAvailableChange}
            onInteractionStart={onInteractionStart}
          />
        )}
      </View>
    );
  },
);

const styles = StyleSheet.create({
  root: { flex: 1, width: "100%", alignSelf: "stretch" },
});
