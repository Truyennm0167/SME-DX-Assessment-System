import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { BENCHMARK_100_TEST_CASES as PART1 } from "./generate_100_conflict_dataset.js";
import { PART2_TEST_CASES as PART2 } from "./generate_100_conflict_dataset_part2.js";
import { PART3_TEST_CASES as PART3 } from "./generate_100_conflict_dataset_part3.js";
import { PART4_TEST_CASES as PART4 } from "./generate_100_conflict_dataset_part4.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function buildMasterBenchmark() {
  console.log("=".repeat(90));
  console.log("   HỆ THỐNG XÂY DỰNG TẬP BENCHMARK 100 TEST CASES ĐÁNH GIÁ MÔ-ĐUN CONFLICT");
  console.log("=".repeat(90));

  const allTestCases = [...PART1, ...PART2, ...PART3, ...PART4];

  console.log(`\n📦 Đã hợp nhất các phân hệ:`);
  console.log(`   - Part 1 (Bán lẻ & Cơ khí): ${PART1.length} TCs (TC001 - TC035)`);
  console.log(`   - Part 2 (Du lịch & Khách sạn): ${PART2.length} TCs (TC036 - TC047)`);
  console.log(`   - Part 3 (Ô tô & Spa Làm đẹp): ${PART3.length} TCs (TC048 - TC069)`);
  console.log(`   - Part 4 (Môi trường, Vận tải, Giáo dục): ${PART4.length} TCs (TC070 - TC100)`);
  console.log(`👉 TỔNG CỘNG: ${allTestCases.length} Test Cases.\n`);

  if (allTestCases.length !== 100) {
    throw new Error(`Số lượng test case không khớp 100! Hiện tại có: ${allTestCases.length}`);
  }

  // Thống kê phân bổ
  const difficultyStats: Record<string, number> = {};
  const industryStats: Record<number, number> = {};
  const conflictStats = { positive: 0, negative: 0 };
  const mechanismStats: Record<string, number> = {};

  const idSet = new Set<string>();

  for (const tc of allTestCases) {
    if (idSet.has(tc.id)) {
      throw new Error(`Trùng lặp ID test case: ${tc.id}`);
    }
    idSet.add(tc.id);

    difficultyStats[tc.difficulty] = (difficultyStats[tc.difficulty] || 0) + 1;
    industryStats[tc.industry_id] = (industryStats[tc.industry_id] || 0) + 1;
    mechanismStats[tc.expected.detection_mechanism] = (mechanismStats[tc.expected.detection_mechanism] || 0) + 1;

    if (tc.expected.has_conflicts) {
      conflictStats.positive++;
    } else {
      conflictStats.negative++;
    }
  }

  console.log("📊 THỐNG KÊ PHÂN BỔ TẬP DỮ LIỆU:");
  console.log("1. Theo Độ Khó:");
  for (const [diff, count] of Object.entries(difficultyStats)) {
    console.log(`   - ${diff.padEnd(12)}: ${count} TCs (${count}%)`);
  }

  console.log("\n2. Theo Ngành Nghề (8 Ngành SME):");
  const industryNames: Record<number, string> = {
    1: "Bán lẻ / TMĐT",
    2: "Cơ khí / Chế tạo",
    3: "Du lịch / F&B",
    4: "Dịch vụ ô tô / Gara",
    5: "Spa / Làm đẹp",
    6: "Vệ sinh Môi trường",
    7: "Vận tải / Logistics",
    8: "Giáo dục / Đào tạo"
  };
  for (const [ind, count] of Object.entries(industryStats)) {
    console.log(`   - Ngành ${ind} (${industryNames[Number(ind)]}): ${count} TCs`);
  }

  console.log("\n3. Theo Bản chất Mâu thuẫn:");
  console.log(`   - Mâu thuẫn thực sự (Positive): ${conflictStats.positive} TCs (${conflictStats.positive}%)`);
  console.log(`   - Không mâu thuẫn / Hợp lệ (Negative): ${conflictStats.negative} TCs (${conflictStats.negative}%)`);

  console.log("\n4. Theo Cơ chế Phát hiện:");
  for (const [mech, count] of Object.entries(mechanismStats)) {
    console.log(`   - ${mech.padEnd(16)}: ${count} TCs`);
  }

  // Ghi file JSON
  const outputFiles = [
    path.join(__dirname, "../test/dataset/conflict_benchmark_100.json"),
    path.join(__dirname, "../test/dataset/conflict_test_dataset.json"),
    path.join(__dirname, "../test/dataset/conflict_llm_test_dataset.json"),
  ];

  const jsonContent = JSON.stringify(allTestCases, null, 2);

  for (const outFile of outputFiles) {
    fs.writeFileSync(outFile, jsonContent, "utf-8");
    console.log(`✅ Đã xuất dữ liệu ra file: ${outFile}`);
  }

  console.log("\n🎉 HOÀN TẤT XÂY DỰNG BỘ DỮ LIỆU CHUẨN 100 TEST CASES!\n");
}

buildMasterBenchmark();
