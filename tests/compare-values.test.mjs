import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { compareValues } from "../packages/ui/src/lib/compare-values.ts";

const sort = (values) => [...values].sort(compareValues);

describe("表格排序比較", () => {
  it("數字依大小", () => assert.deepEqual(sort([10, -2, 9, 0, 1.5]), [-2, 0, 1.5, 9, 10]));
  it("文字中的數字依數值", () => assert.deepEqual(sort(["A-10", "A-9", "A-1"]), ["A-1", "A-9", "A-10"]));
  it("中文依筆畫", () => assert.deepEqual(sort(["鄭", "王", "林", "丁"]), ["丁", "王", "林", "鄭"]));
  it("日期依時間", () => {
    const [a, b] = [new Date(2026, 0, 2), new Date(2025, 11, 31)];
    assert.deepEqual(sort([a, b]), [b, a]);
  });
  it("無效日期當空值，不打亂其他日期", () => {
    const [bad, a, b, c] = [new Date(NaN), new Date(2025, 0, 1), new Date(2026, 0, 1), new Date(2027, 0, 1)];
    assert.deepEqual(sort([c, bad, a, b]), [bad, a, b, c]);
    assert.equal(compareValues(bad, null), 0);
  });
  it("空值排在最前面，0 不算空值", () => {
    assert.deepEqual(sort([1, null, 0]), [null, 0, 1]);
    assert.deepEqual(sort(["b", "", "a"]), ["", "a", "b"]);
    assert.equal(compareValues(null, ""), 0);
  });
});
