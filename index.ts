import { I18nManager } from 'react-native';
import { registerRootComponent } from 'expo';

import App from './App';

// 퍼즐 판은 좌표로 그려서 화면이 좌우로 뒤집히면 깨진다.
// 아랍어·페르시아어·우르두어 기기에서도 화면 배치는 왼→오 그대로 두고, 글자 방향만 바꾼다 (src/i18n).
I18nManager.allowRTL(false);
I18nManager.forceRTL(false);
I18nManager.swapLeftAndRightInRTL(false);

// registerRootComponent calls AppRegistry.registerComponent('main', () => App);
// It also ensures that whether you load the app in Expo Go or in a native build,
// the environment is set up appropriately
registerRootComponent(App);
