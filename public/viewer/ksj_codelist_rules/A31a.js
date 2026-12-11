// Runtime/core/ksj/ksj_codelist_rules/A31a.js

/**
 * KSJ A31a 洪水浸水想定区域（河川単位）
 * CodeList Resolver (v5)
 * 2025年度（令和7年度）版
 */

// ★ fields_index.js が必要としている関数（2 引数形式）
export function resolveA31aCodeList(datasetId, fieldCode) {
  if (datasetId !== "A31a") return null;
  if (!fieldCode) return null;

  const mapping = {
    // 計画規模
    A31a_103: "administratorType",
    A31a_105: "depthRank",

    // 想定最大規模
    A31a_203: "administratorType",
    A31a_205: "depthRank",

    // 浸水継続時間
    A31a_303: "administratorType",
    A31a_305: "durationRank",

    // 家屋倒壊等氾濫（氾濫流）
    A31a_403: "administratorType",
    A31a_405: "hazardZone",

    // 家屋倒壊等氾濫（河岸浸食）
    A31a_503: "administratorType",
    A31a_505: "hazardZone"
  };

  return mapping[fieldCode] || null;
}

// ★ default export（rule_index.js が必要としている）
export default {
  identifier: "A31a",

  // ★ resolveA31aCodeList を default に含める（必須）
  resolveA31aCodeList,

  rules: {
    // 計画規模
    A31a_103: "administratorType",
    A31a_105: "depthRank",

    // 想定最大規模
    A31a_203: "administratorType",
    A31a_205: "depthRank",

    // 浸水継続時間
    A31a_303: "administratorType",
    A31a_305: "durationRank",

    // 家屋倒壊等氾濫（氾濫流）
    A31a_403: "administratorType",
    A31a_405: "hazardZone",

    // 家屋倒壊等氾濫（河岸浸食）
    A31a_503: "administratorType",
    A31a_505: "hazardZone"
  },

  codeListFiles: {
    administratorType: "CreatingTypeCd.json",
    depthRank: "WaterDepthRank6Levels.json",
    durationRank: "DurationRank.json",
    hazardZone: "HazardousAreaClassificationCode.json"
  },

  passthroughFields: [
    // 計画規模
    "A31a_101", "A31a_102", "A31a_104",

    // 想定最大規模
    "A31a_201", "A31a_202", "A31a_204",

    // 浸水継続時間
    "A31a_301", "A31a_302", "A31a_304",

    // 家屋倒壊等氾濫（氾濫流）
    "A31a_401", "A31a_402", "A31a_404",

    // 家屋倒壊等氾濫（河岸浸食）
    "A31a_501", "A31a_502", "A31a_504"
  ]
};
