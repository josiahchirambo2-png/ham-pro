import { describe, expect, test } from "bun:test";
import { DEFAULT_PROFILE, checkScholarships, matchUniversities, fieldsFor } from "../lib/aftergrad/match";
import { UNIVERSITIES, SCHOLARSHIPS, daysUntil } from "../lib/aftergrad/data";
import { yearlyCost, withinReminderWindow } from "../lib/aftergrad/workspace";

describe("After Graduation planning rules", () => {
  test("university scores reward affordable semester tuition", () => {
    const university = UNIVERSITIES.find((u) => u.id === "unza")!;
    const student = { ...DEFAULT_PROFILE, points: 10 };
    const affordable = matchUniversities({ ...student, budgetZMW: 20000 }, [university], 26)[0]!;
    const unaffordable = matchUniversities({ ...student, budgetZMW: 1000 }, [university], 26)[0]!;
    expect(affordable.score).toBeGreaterThan(unaffordable.score);
    expect(affordable.reasons.join(" ")).toContain("K16,900/semester");
  });
  test("lower ECZ best-six points are stronger; a large gap is a reach", () => {
    const u = UNIVERSITIES[0]!;
    expect(matchUniversities({ ...DEFAULT_PROFILE, points: 8 }, [u], 26)[0]!.score).toBeGreaterThan(matchUniversities({ ...DEFAULT_PROFILE, points: 30 }, [u], 26)[0]!.score);
    expect(matchUniversities({ ...DEFAULT_PROFILE, points: 30 }, [u], 26)[0]!.tier).toBe("Reach");
  });
  test("location, mode and intake preferences affect recommendations", () => {
    const u = UNIVERSITIES[0]!;
    const p = { ...DEFAULT_PROFILE, points: 8, country: "lusaka" };
    const match = matchUniversities(p, [u], 26)[0]!;
    const wrong = matchUniversities({ ...p, country: "UK", mode: "Online", intake: "July" }, [u], 26)[0]!;
    expect(match.score).toBeGreaterThan(wrong.score);
  });
  test("medicine does not match computing by an incidental it substring", () => {
    expect(fieldsFor({ career: "Community medicine", favourite: "Biology" })).not.toContain("computing");
    expect(fieldsFor({ career: "IT", favourite: "English" })).toContain("computing");
  });
  test("postgraduate awards never appear eligible for a Grade 12 graduate", () => {
    const s = SCHOLARSHIPS.filter((s) => s.level.length === 1 && s.level[0] === "Postgraduate");
    expect(s.length).toBeGreaterThan(0);
    for (const result of checkScholarships({ ...DEFAULT_PROFILE, course: "" }, s)) {
      expect(result.eligible).toBe(false);
      expect(result.missing).toContain("Postgraduate only — apply after your first degree");
    }
  });
  test("scholarship nationality, income, age and points restrictions are explained", () => {
    const s = { ...SCHOLARSHIPS[0]!, maxAge: 20, maxPoints: 12, maxIncomeZMW: 3000, nationality: "Zambian" as const };
    const result = checkScholarships({ ...DEFAULT_PROFILE, age: 25, points: 20, incomeZMW: 5000, nationality: "Other", course: "" }, [s])[0]!;
    expect(result.eligible).toBe(false);
    expect(result.missing).toHaveLength(4);
    expect(result.missing.join(" ")).toContain("Zambian citizens");
  });
  test("women, vulnerable-student and course restrictions apply", () => {
    const s = { ...SCHOLARSHIPS[0]!, femaleOnly: true, vulnerable: true, fields: ["computing"], maxPoints: 54, maxIncomeZMW: 20000 };
    expect(checkScholarships({ ...DEFAULT_PROFILE, female: false, vulnerable: false, course: "Law", favourite: "English" }, [s])[0]!.missing).toHaveLength(3);
    expect(checkScholarships({ ...DEFAULT_PROFILE, female: true, vulnerable: true, course: "Computer science" }, [s])[0]!.eligible).toBe(true);
  });
  test("annual costs use annual tuition and twelve months of living costs", () => {
    expect(yearlyCost({ tuition: 26000, accommodation: 1200, transport: 300, food: 1000 })).toBe(56000);
  });
  test("deadline day remains today all day; past deadlines never notify", () => {
    const now = new Date("2026-12-12T18:30:00Z");
    expect(daysUntil("2026-12-12", now)).toBe(0);
    expect(daysUntil("2026-12-11", now)).toBe(-1);
    expect(withinReminderWindow(-1)).toBe(false);
    expect(withinReminderWindow(0)).toBe(true);
    expect(withinReminderWindow(14)).toBe(true);
    expect(withinReminderWindow(15)).toBe(false);
  });
});
