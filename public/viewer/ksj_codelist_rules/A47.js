// Runtime/core/ksj/ksj_codelist_rules/A47.js

/**
 * KSJ A47 – 急傾斜地崩壊危険区域
 * CodeList Resolver (2021年度版)
 */

// ★ fields_index.js が必要としている関数（2 引数形式）
export function resolveA47CodeList(datasetId, fieldCode) {
  if (datasetId !== "A47") return null;
  if (!fieldCode) return null;

  const mapping = {
    A47_001: "prefectureCode",
    A47_002: "municipalityCode"
  };

  return mapping[fieldCode] || null;
}

// ★ default export（rule_index.js が必要としている）
export default {
  identifier: "A47",
  description: "急傾斜地崩壊危険区域（A47）コードリスト参照定義",
  source: "MLIT KSJ",
  version: "2021",

  // ★ resolveA47CodeList を default に含める（必須）
  resolveA47CodeList,

  // ★ fields_index.js が参照する辞書ルール
  rules: {
    A47_001: "prefectureCode",
    A47_002: "municipalityCode"
  },

  // ★ コードリストファイル（あなたの構造を維持）
  codeListFiles: {
    prefectureCode: "PrefectureCode.json",
    municipalityCode: "AdministrativeAreaCode.json"
  },

  // ★ パススルーフィールド（辞書参照しないフィールド）
  passthroughFields: [
    // A47 の残りのフィールド（あなたの構造に合わせて）
    "A47_003", "A47_004", "A47_005",
    "A47_006", "A47_007", "A47_008",
    "A47_009", "A47_010"
  ]
};
