import { Asset } from "expo-asset";
import type { ImageSourcePropType } from "react-native";

export async function preloadImageAssets(
  sources: readonly ImageSourcePropType[],
): Promise<void> {
  const uniqueSources = Array.from(new Set(sources)).filter(
    (src): src is number => typeof src === "number",
  );

  await Promise.all(
    uniqueSources.map(async (moduleId) => {
      try {
        const asset = Asset.fromModule(moduleId);
        await asset.downloadAsync();
      } catch {
        // 개별 에셋 실패 시 전체 화면 진입이 막히지 않도록 무시
      }
    }),
  );
}
