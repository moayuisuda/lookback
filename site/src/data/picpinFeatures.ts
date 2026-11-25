import type { I18nKey } from "../i18n/t";

export type PicPinFeatureItem = {
  id: string;
  titleKey: I18nKey;
  descKey: I18nKey;
};

// PicPin 功能点的单一数据源，页面只负责按顺序渲染。
export const PICPIN_FEATURE_LIST: PicPinFeatureItem[] = [
  {
    id: "daily-collection",
    titleKey: "picpin.feature.daily.title",
    descKey: "picpin.feature.daily.desc",
  },
  {
    id: "color-tone-search",
    titleKey: "picpin.feature.colorTone.title",
    descKey: "picpin.feature.colorTone.desc",
  },
  {
    id: "value-tone-search",
    titleKey: "picpin.feature.valueTone.title",
    descKey: "picpin.feature.valueTone.desc",
  },
  {
    id: "image-search",
    titleKey: "picpin.feature.imageSearch.title",
    descKey: "picpin.feature.imageSearch.desc",
  },
];
