// Runtime/core/ksj/ksj_codelist_rules/A30b.js

/**
 * KSJ A30b 竜巻等の突風データ
 * CodeList Resolver (v5)
 */

// ★ fields_index.js が必要としている関数（2 引数形式）
export function resolveA30bCodeList(datasetId, fieldCode) {
  if (datasetId !== "A30b") return null;
  if (!fieldCode) return null;

  const mapping = {
    A30b_002: "tornadoType",
    A30b_013: "fujitaScale",
    A30b_016: "direction",
    A30b_017: "direction",
    A30b_020: "rotation",
    A30b_021: "locationType",
    A30b_022: "synoptic",
    A30b_023: "synoptic",
    A30b_024: "synoptic"
  };

  return mapping[fieldCode] || null;
}

// ★ default export（rule_index.js が必要としている）
export default {
  identifier: "A30b",

  // ★ resolveA30bCodeList を default に含める（必須）
  resolveA30bCodeList,

  rules: {
    A30b_002: "tornadoType",
    A30b_013: "fujitaScale",
    A30b_016: "direction",
    A30b_017: "direction",
    A30b_020: "rotation",
    A30b_021: "locationType",
    A30b_022: "synoptic",
    A30b_023: "synoptic",
    A30b_024: "synoptic"
  },

  codeListFiles: {
    tornadoType: "A30b_codelists.json",
    fujitaScale: "A30b_codelists.json",
    direction: "A30b_codelists.json",
    rotation: "A30b_codelists.json",
    locationType: "A30b_codelists.json",
    synoptic: "A30b_codelists.json"
  },

  passthroughFields: [
    "A30b_001",
    "A30b_003", "A30b_004", "A30b_005", "A30b_006", "A30b_007",
    "A30b_008", "A30b_009", "A30b_010", "A30b_011", "A30b_012",
    "A30b_014", "A30b_015", "A30b_018", "A30b_019",
    "A30b_025", "A30b_026",
    "A30b_027", "A30b_028", "A30b_029", "A30b_030",
    "A30b_031", "A30b_032", "A30b_033", "A30b_034"
  ]
};
