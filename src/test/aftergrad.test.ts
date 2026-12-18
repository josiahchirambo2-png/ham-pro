import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { DEFAULT_PROFILE, checkScholarships, matchUniversities, fieldsFor } from "../lib/aftergrad/match";
import { UNIVERSITIES, SCHOLARSHIPS, daysUntil } from "../lib/aftergrad/data";
import { yearlyCost, withinReminderWindow } from "../lib/aftergrad/workspace";

describe("After Graduation planning rules", () => {
  test("university scores reward affordable semester tuition", () => {
    const university = UNIVERSITIES.find((u) => u.id === "unza")!;
    const student = { ...DEFAULT_PROFILE, points: 10 };
    const affordable = matchUniversities({ ...student, budgetZMW: 20000 }, [university], 26)[0]!;
    const unaffordable = matchUniversities({ ...student, budgetZMW: 1000 }, [university], 26)[0]!;
    assert.ok(affordable.score > unaffordable.score);
    assert.ok(affordable.reasons.join(" ").includes("K16,900/semester"));
  });
  test("lower ECZ best-six points are stronger; a large gap is a reach", () => {
    const u = UNIVERSITIES[0]!;
    assert.ok(matchUniversities({ ...DEFAULT_PROFILE, points: 8 }, [u], 26)[0]!.score > matchUniversities({ ...DEFAULT_PROFILE, points: 30 }, [u], 26)[0]!.score);
    assert.equal(matchUniversities({ ...DEFAULT_PROFILE, points: 30 }, [u], 26)[0]!.tier, "Reach");
  });
  test("location, mode and intake preferences affect recommendations", () => {
    const u = UNIVERSITIES[0]!;
    const p = { ...DEFAULT_PROFILE, points: 8, country: "lusaka" };
    const match = matchUniversities(p, [u], 26)[0]!;
    const wrong = matchUniversities({ ...p, country: "UK", mode: "Online", intake: "July" }, [u], 26)[0]!;
    assert.ok(match.score > wrong.score);
  });
  test("medicine does not match computing by an incidental it substring", () => {
    assert.ok(!fieldsFor({ career: "Community medicine", favourite: "Biology" }).includes("computing"));
    assert.ok(fieldsFor({ career: "IT", favourite: "English" }).includes("computing"));
  });
  test("postgraduate awards never appear eligible for a Grade 12 graduate", () => {
    const s = SCHOLARSHIPS.filter((s) => s.level.length === 1 && s.level[0] === "Postgraduate");
    assert.ok(s.length > 0);
    for (const result of checkScholarships({ ...DEFAULT_PROFILE, course: "" }, s)) {
      assert.equal(result.eligible, false);
      assert.ok(result.missing.includes("Postgraduate only — apply after your first degree"));
    }
  });
  test("scholarship nationality, income, age and points restrictions are explained", () => {
    const s = { ...SCHOLARSHIPS[0]!, maxAge: 20, maxPoints: 12, maxIncomeZMW: 3000, nationality: "Zambian" as const };
    const result = checkScholarships({ ...DEFAULT_PROFILE, age: 25, points: 20, incomeZMW: 5000, nationality: "Other", course: "" }, [s])[0]!;
    assert.equal(result.eligible, false);
    assert.equal(result.missing.length, 4);
    assert.ok(result.missing.join(" ").includes("Zambian citizens"));
  });
  test("women, vulnerable-student and course restrictions apply", () => {
    const s = { ...SCHOLARSHIPS[0]!, femaleOnly: true, vulnerable: true, fields: ["computing"], maxPoints: 54, maxIncomeZMW: 20000 };
    assert.equal(checkScholarships({ ...DEFAULT_PROFILE, female: false, vulnerable: false, course: "Law", favourite: "English" }, [s])[0]!.missing.length, 3);
    assert.equal(checkScholarships({ ...DEFAULT_PROFILE, female: true, vulnerable: true, course: "Computer science" }, [s])[0]!.eligible, true);
  });
  test("annual costs use annual tuition and twelve months of living costs", () => {
    assert.equal(yearlyCost({ tuition: 26000, accommodation: 1200, transport: 300, food: 1000 }), 56000);
  });
  test("deadline day remains today all day; past deadlines never notify", () => {
    const now = new Date("2026-12-12T18:30:00Z");
    assert.equal(daysUntil("2026-12-12", now), 0);
    assert.equal(daysUntil("2026-12-11", now), -1);
    assert.equal(withinReminderWindow(-1), false);
    assert.equal(withinReminderWindow(0), true);
    assert.equal(withinReminderWindow(14), true);
    assert.equal(withinReminderWindow(15), false);
  });
});
