// Runtime/core/ksj/ksj_codelist_rules/A22.js

/**
 * KSJ A22 豪雪地帯
 * CodeList Resolver (v5)
 * 2016年度（平成28年度）版
 */

// ★ fields_index.js が必要としている関数（2 引数形式）
export function resolveA22CodeList(datasetId, fieldCode) {
  if (datasetId !== "A22") return null;
  if (!fieldCode) return null;

  const mapping = {
    A22_002: "municipalityCode",
    A22_009: "heavySnowCategory"
  };

  return mapping[fieldCode] || null;
}

// ★ default export（rule_index.js が必要としている）
export default {
  identifier: "A22",

  // ★ resolveA22CodeList を default に含める（必須）
  resolveA22CodeList,

  rules: {
    A22_002: "municipalityCode",
    A22_009: "heavySnowCategory"
  },

  codeListFiles: {
    municipalityCode: "AdministrativeAreaCode.json",
    heavySnowCategory: "A22_codelists.json"
  },

  passthroughFields: [
    "A22_001", // 豪雪地帯ID
    "A22_003", // 都道府県名
    "A22_004", // 支庁・振興局名
    "A22_005", // 郡・政令都市名
    "A22_006", // 市区町村名
    "A22_007", // 原典市区町村名
    "A22_008"  // 旧市町村名
  ]
};
