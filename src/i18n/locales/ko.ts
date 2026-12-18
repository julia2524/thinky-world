/**
 * 기준 사전 (한국어). 다른 언어 사전은 이 키를 모두 가져야 한다.
 * {name} 자리에는 t(key, { name }) 로 값이 들어간다. \n 은 줄바꿈.
 */
export const ko = {
  // 공통
  "common.back": "뒤로 가기",
  "common.close": "닫기",
  "common.help": "도움말",
  "common.stars": "별 {n}개",
  "common.cancel": "취소",
  "common.confirm": "확인",
  "common.gotIt": "알겠어!",
  "common.foxSays": "여우: {text}",

  // 홈
  "home.achievements": "업적",
  "home.encyclopedia": "도감",
  "home.collection": "컬렉션",
  "home.shop": "상점",
  "home.settings": "설정",
  "home.gift": "선물",
  "home.next": "다음 모험",
  "home.nextA11y": "다음 모험: {game} 레벨 {level}",
  "home.nextLevel": "{game} · 레벨 {level}",
  "home.levelOnly": "레벨 {level}",
  "home.complete": "완성!",
  "home.islandA11y": "{game}, 별 {stars} / {max}",

  // 스테이지 맵
  "stageMap.notFound": "게임 정보를 찾을 수 없어요.",
  "stageMap.gift": "스테이지 선물",
  "stageMap.node": "스테이지 {label}, {state}",
  "stageMap.locked": "잠김",
  "stageMap.cleared": "클리어",
  "stageMap.open": "도전 가능",
  "stage.label": "스테이지 {label}",

  // 게임 화면 버튼
  "action.restart": "다시 시작",
  "action.undo": "실행 취소",
  "action.hint": "힌트",

  // 팝업
  "overlay.pauseTitle": "잠깐 쉬어갈까?",
  "overlay.pauseDesc": "준비되면 다시 모험을 시작하자!",
  "overlay.helpTitle": "이렇게 해봐!",
  "overlay.restartTitle": "처음부터 다시 할까?",
  "overlay.restartDesc": "지금까지 한 것이 모두 사라져.",
  "overlay.exitTitle": "스테이지 맵으로 나갈까?",
  "overlay.exitDesc": "지금 풀던 퍼즐은 저장되지 않아.",
  "overlay.continue": "계속하기",
  "overlay.keepSolving": "계속 풀기",
  "overlay.exit": "나가기",

  // 성공 화면
  "success.title": "멋지게 해냈어!",
  "success.fox3": "힌트 없이 풀다니, 최고야!",
  "success.fox2": "잘했어! 다음엔 별 3개도 도전해 보자!",
  "success.fox1": "끝까지 해냈어! 정말 대단해!",
  "success.next": "다음 스테이지",
  "success.toMap": "스테이지 맵으로",
  "success.retry": "다시 하기",
  "success.map": "스테이지 맵",

  // 게임 안내 (여우)
  "guide.blockBuilder.area": "푸른 숲",
  "guide.blockBuilder.intro": "블록을 조합해서\n빈 공간을 채워보자!",
  "guide.blockBuilder.hint1": "가장 큰 조각부터 놓아 보면 어떨까?",
  "guide.blockBuilder.hint2": "모서리 빈칸에 딱 맞는 조각이 있을 거야!",
  "guide.blockBuilder.hint3": "조각을 돌려 보면 모양이 맞을지도 몰라!",
  "guide.blockBuilder.howTo": "조각을 끌어서 보드 위에 놓고, 돌려서 빈 공간을 빈틈없이 채워 보세요. 모든 조각을 알맞게 넣으면 성공!",

  "guide.rotateLab.area": "하늘 정원",
  "guide.rotateLab.intro": "도형이 어떻게 도는지 잘 보고\n같은 모양을 찾아봐!",
  "guide.rotateLab.hint1": "도형이 어떻게 돌았는지 다시 보여 줄게!",
  "guide.rotateLab.hint2": "닮지 않은 카드 하나를 치웠어. 남은 카드를 비교해 봐!",
  "guide.rotateLab.hint3": "카드를 하나 더 치웠어! 비스듬한 변이나 오목한 곳이 어디로 갔는지 따라가 봐!",
  "guide.rotateLab.howTo": "가운데 도형이 빙글 도는 모습을 잘 보세요. 아래 카드 중에서 돌리기만 하면 똑같아지는 도형을 찾아, 열쇠를 꽂듯 가운데 장치로 끌어다 놓으면 성공! 뒤집힌(거울에 비친) 모양은 같은 모양이 아니에요.",

  "guide.secretArchitect.area": "바람 언덕",
  "guide.secretArchitect.intro": "그림을 잘 기억해 두고\nSTART 레버를 당겨 봐!",
  "guide.secretArchitect.hint1": "반짝이는 조각을 빈칸 쪽으로 밀어 봐!",
  "guide.secretArchitect.hint2": "화살표 방향으로 조각을 밀어 보자!",
  "guide.secretArchitect.hint3": "처음 봤던 그림을 떠올리며 한 칸씩 옮겨 봐!",
  "guide.secretArchitect.howTo": "먼저 완성된 그림을 잘 살펴보세요. START 레버를 당기면 조각이 섞여요. 빈칸 옆 조각을 누르거나 밀어서 옮기고, 처음 그림과 똑같이 맞추면 성공!",

  "guide.patternMachine.area": "별빛 연구소",
  "guide.patternMachine.intro": "보석 문양에 숨은 규칙을 찾아\n빈자리를 채워 보자!",
  "guide.patternMachine.hint1": "반짝이는 칸을 봐! 무엇이 똑같고 무엇이 바뀌었을까?",
  "guide.patternMachine.hint2": "아닌 조각 하나를 치웠어. 색, 모양, 무늬를 하나씩 비교해 봐!",
  "guide.patternMachine.hint3": "반짝이는 조각을 반짝이는 자리에 넣어 볼까?",
  "guide.patternMachine.howTo": "징검다리, 벽, 꽃, 창문에 박힌 보석 문양을 잘 보세요. 색·모양·무늬·방향·개수가 어떤 규칙으로 바뀌는지 찾아, 아래 조각을 빈자리(보석 홈)에 끌어다 넣으면 성공! 틀린 조각을 찾아 바꾸거나, 위에 있는 돌판과 똑같은 규칙으로 새 다리를 만드는 문제도 있어요.",

  "guide.balanceLab.area": "무지개 계곡",
  "guide.balanceLab.intro": "보석 콩을 올려서\n시소를 평평하게 만들어 보자!",
  "guide.balanceLab.hint1": "반짝이는 콩을 봐! 어느 쪽이 더 무거울까?",
  "guide.balanceLab.hint2": "홈 아래 점을 세어 봐! 점이 많을수록 가운데에서 멀어!",
  "guide.balanceLab.hint3": "반짝이는 콩을 반짝이는 홈에 놓아 볼까?",
  "guide.balanceLab.howTo": "보석 콩이 많을수록 무거워요. 아래 콩을 시소의 홈에 끌어다 놓으면 시소가 기울어요. 무게와 가운데에서의 거리를 함께 생각해서 시소를 평평하게 만들면 성공! 자물쇠가 달린 콩은 움직일 수 없고, 비밀 상자는 무게를 직접 알아내야 해요.",

  // 게임 안
  "bb.fit": "딱 맞았어요!",
  "bb.fitRound": "딱 맞았어요! ({round}/{total})",
  "bb.rotateA11y": "선택한 조각 돌리기",
  "bb.tapRotate": "톡 누르면 빙글!",
  "rl.choiceA11y": "선택지 {id}",
  "sa.leverA11y": "START 레버",

  "pm.row": "숨은 규칙을 찾아\n빈 돌에 알맞은 타일을 올려 줘!",
  "pm.grid": "숨은 규칙을 찾아\n빈칸에 알맞은 타일을 넣어 줘!",
  "pm.ring": "숨은 규칙을 찾아\n빈 꽃잎을 채워 줘!",
  "pm.turn": "숨은 규칙을 찾아\n빈 창문을 채워 줘!",
  "pm.pairs": "짝들을 잘 비교해 보고\n마지막 짝을 완성해 줘!",
  "pm.shift": "숨은 규칙을 찾아\n성벽의 빈칸을 채워 줘!",
  "pm.combine": "숨은 규칙을 찾아\n고대 문의 빈칸을 채워 줘!",
  "pm.garden": "화단이 어떻게 바뀌는지 보고\n다음 화단을 골라 줘!",
  "pm.fix": "규칙에 안 맞는 타일이 하나 숨어 있어!\n찾아서 바른 타일로 바꿔 줘!",
  "pm.build": "위에 있는 돌판을 잘 보고\n똑같은 규칙으로 새 다리를 만들어 줘!",
  "pm.buildGrid": "왼쪽의 작은 문을 잘 보고\n똑같은 규칙으로 큰 문을 채워 줘!",

  "bl.predict": "받침을 빼면\n어느 쪽이 내려갈까?",
  "bl.match": "반짝이는 홈에 알맞은 콩을 올려서\n시소를 평평하게 만들어 줘!",
  "bl.spot": "콩을 어느 홈에 놓아야\n시소가 평평해질까?",
  "bl.move": "콩 하나만 옮겨서\n시소를 평평하게 만들어 줘!",
  "bl.all": "아래 콩을 모두 올려서\n시소를 평평하게 만들어 줘!",
  "bl.box": "비밀 상자는 얼마나 무거울까?\n콩을 올려 시소를 평평하게 만들어 줘!",

  // 설정
  "settings.title": "설정",
  "settings.music": "배경음악",
  "settings.sound": "효과음",
  "settings.haptics": "진동",
  "settings.language": "언어",
  "settings.chooseLanguage": "언어를 골라 줘!",
  "settings.parents": "부모님 영역",
  "settings.playTime": "놀이 시간 알림",
  "settings.report": "놀이 기록",
  "settings.reset": "진행도 초기화",
  "settings.soon": "준비 중",
  "settings.on": "켜짐",
  "settings.off": "꺼짐",
  "settings.resetTitle": "모든 진행도를 지울까요?",
  "settings.resetDesc": "모은 별과 깬 레벨이 모두 처음으로 돌아가요.",
  "settings.resetDone": "진행도를 지웠어요.",
  "settings.resetPick": "어떤 게임의 진행도를 지울까요?",
  "settings.resetAll": "모든 게임 지우기",
  "settings.resetOne": "지우기",
  "settings.resetGameTitle": "{game} 진행도를 지울까요?",
  "settings.resetGameDesc": "이 게임에서 모은 별과 깬 레벨이 처음으로 돌아가요.",
  "settings.resetGameDone": "{game} 진행도를 지웠어요.",
  "settings.noRecord": "기록 없음",

  // 부모 확인
  "gate.title": "어른만 풀 수 있어요",
  "gate.desc": "아래 문제의 답을 눌러 주세요.",
  "gate.wrong": "다시 해 볼까요?",
} as const;

export type TranslationKey = keyof typeof ko;
export type Dictionary = Record<TranslationKey, string>;
