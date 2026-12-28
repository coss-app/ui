import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { formatDateText, getDateError, parseDateText, parseIsoDate, toIsoDate } from "../packages/ui/src/lib/date-text.ts";

const parse = (text, calendar) => {
  const date = parseDateText(text, calendar);
  return date && toIsoDate(date);
};

describe("日期文字", () => {
  for (const text of ["1151228", "115/12/28", "115-12-28", "115.12.28", "民國115年12月28日", "１１５／１２／２８", " 115/12/28 ", "20261228", "2026/12/28"]) {
    it(`民國模式認得 ${text}`, () => assert.equal(parse(text, "roc"), "2026-12-28"));
  }

  it("民國模式認得兩位與一位數年份", () => {
    assert.equal(parse("990105", "roc"), "2010-01-05");
    assert.equal(parse("99/1/5", "roc"), "2010-01-05");
    assert.equal(parse("1/1/1", "roc"), "1912-01-01");
  });

  for (const text of ["20261228", "2026/12/28", "2026-12-28", "2026年12月28日"]) {
    it(`西元模式認得 ${text}`, () => assert.equal(parse(text, "ad"), "2026-12-28"));
  }

  for (const text of ["1151228", "115/12/28", "26/12/28"]) {
    it(`西元模式不猜 ${text}`, () => assert.equal(parse(text, "ad"), undefined));
  }

  for (const text of ["1150229", "1151301", "0/1/1", "115/12", "abc", "", "0026/01/01"]) {
    it(`民國模式拒絕「${text}」`, () => assert.equal(parse(text, "roc"), undefined));
  }

  it("閏年 2 月 29 日有效", () => assert.equal(parse("1130229", "roc"), "2024-02-29"));

  it("顯示格式", () => {
    assert.equal(formatDateText("2026-12-28", "roc"), "115/12/28");
    assert.equal(formatDateText("2010-01-05", "roc"), "99/01/05");
    assert.equal(formatDateText("2026-12-28"), "2026/12/28");
    assert.equal(formatDateText(null, "roc"), "");
  });

  it("民國前的日期以西元顯示，且能再讀回", () => {
    assert.equal(formatDateText("1911-12-31", "roc"), "1911/12/31");
    assert.equal(parse("1911/12/31", "roc"), "1911-12-31");
  });

  it("檢查日期並回傳錯誤訊息", () => {
    const limits = { calendar: "roc", min: "2026-12-01", max: "2026-12-31" };
    assert.equal(getDateError("", limits), undefined);
    assert.equal(getDateError("2026-12-31", limits), undefined);
    assert.equal(getDateError("1150230", limits), "日期不正確，請輸入如 115/12/28");
    assert.equal(getDateError("2026-11-30", limits), "不可早於 115/12/01");
    assert.equal(getDateError("2027-01-01", limits), "不可晚於 115/12/31");
    assert.equal(getDateError("abc"), "日期不正確，請輸入如 2026/12/28");
  });

  it("不是有效日期的值原樣顯示", () => {
    assert.equal(formatDateText("1150230", "roc"), "1150230");
    assert.equal(parseIsoDate("2026-02-30"), undefined);
  });
});
