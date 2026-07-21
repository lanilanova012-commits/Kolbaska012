import { describe, it, expect } from "vitest";
import { safeParseJSON } from "../server/lib/gemini";
import { scalesSchema, characterSchema, messageSchema } from "../schemas/api";
import { calculateAdjustedMetrics } from "../utils/metrics";
import { Character } from "../types";

describe("safeParseJSON helper function", () => {
  it("should successfully parse a valid simple JSON string", () => {
    const jsonString = '{"key": "value", "number": 123}';
    const parsed = safeParseJSON(jsonString);
    expect(parsed).toEqual({ key: "value", number: 123 });
  });

  it("should parse a JSON string wrapped in Markdown blocks", () => {
    const wrappedJson = '```json\n{\n  "nested": {\n    "array": [1, 2, 3]\n  }\n}\n```';
    const parsed = safeParseJSON(wrappedJson);
    expect(parsed).toEqual({ nested: { array: [1, 2, 3] } });
  });

  it("should parse a JSON string wrapped in plain codeblocks", () => {
    const wrappedJson = '```{"status": "ok"}```';
    const parsed = safeParseJSON(wrappedJson);
    expect(parsed).toEqual({ status: "ok" });
  });

  it("should throw SyntaxError on broken JSON", () => {
    const brokenJson = '{"broken": ';
    expect(() => safeParseJSON(brokenJson)).toThrow(SyntaxError);
  });

  it("should return null for empty input", () => {
    expect(safeParseJSON("")).toBeNull();
  });
});

describe("Zod API Schemas validation", () => {
  describe("scalesSchema", () => {
    it("should validate a complete, valid scales payload", () => {
      const valid = {
        trust: 85,
        love: 70,
        lust: 50,
        anger: 5,
        intimacy: 40,
      };
      const result = scalesSchema.safeParse(valid);
      expect(result.success).toBe(true);
    });

    it("should reject scales with values greater than 100", () => {
      const invalid = {
        trust: 120, // out of bounds
        love: 50,
        lust: 30,
        anger: 0,
      };
      const result = scalesSchema.safeParse(invalid);
      expect(result.success).toBe(false);
    });

    it("should reject scales with negative values", () => {
      const invalid = {
        trust: 50,
        love: -10, // negative
        lust: 30,
        anger: 0,
      };
      const result = scalesSchema.safeParse(invalid);
      expect(result.success).toBe(false);
    });
  });

  describe("characterSchema", () => {
    it("should validate a valid character object", () => {
      const char = {
        id: "artem",
        name: "Артем",
        role: "Старший брат",
        group: "Семья" as const,
        personality: "Strong and protective",
        attitude: "Friendly but strict",
        scales: {
          trust: 60,
          love: 10,
          lust: 5,
          anger: 0,
        },
      };
      const result = characterSchema.safeParse(char);
      expect(result.success).toBe(true);
    });

    it("should reject a character with an invalid group value", () => {
      const invalidChar = {
        id: "artem",
        name: "Артем",
        role: "Старший брат",
        group: "RandomGroup" as any, // invalid group
        personality: "Strong",
        attitude: "Friendly",
      };
      const result = characterSchema.safeParse(invalidChar);
      expect(result.success).toBe(false);
    });
  });

  describe("messageSchema", () => {
    it("should validate a valid user message payload", () => {
      const validMessage = {
        id: "msg-001",
        role: "user" as const,
        content: "Привет!",
        timestamp: "10:30",
      };
      const result = messageSchema.safeParse(validMessage);
      expect(result.success).toBe(true);
    });

    it("should reject a message with an invalid role", () => {
      const invalidMessage = {
        id: "msg-002",
        role: "admin" as any, // invalid role
        content: "Hello",
      };
      const result = messageSchema.safeParse(invalidMessage);
      expect(result.success).toBe(false);
    });
  });
});

describe("calculateAdjustedMetrics", () => {
  const dummyChar: Character = {
    id: "max",
    name: "Макс",
    role: "Друг детства",
    group: "Друзья",
    personality: "Easy-going",
    attitude: "Warm",
    status: "В сети",
    avatarColor: "blue",
    speechStyle: "Обычный",
    initialMessage: "Привет",
    suggestedGreetings: [],
    scales: {
      trust: 50,
      love: 50,
      lust: 40,
      anger: 10,
      intimacy: 60,
    },
    ballFullness: 40,
    ejaculatedOnPhoto: 2,
    ejaculatedInside: 1,
    sexCount: 3,
  };

  it("should successfully adjust trust, love, lust scales using division by 3 rule", () => {
    const data = {
      scaleAdjustments: {
        trust: 9, // +3
        love: -6, // -2
        lust: 15, // +5
        anger: 0,
        intimacy: 12, // +4
      },
    };
    const result = calculateAdjustedMetrics(dummyChar, data);

    expect(result.scales).toEqual({
      trust: 53,
      love: 48,
      lust: 45,
      anger: 10,
      intimacy: 64,
    });
  });

  it("should cap scales between 0 and 100", () => {
    const data = {
      scaleAdjustments: {
        trust: 300, // +100
        love: -300, // -100
        lust: 0,
        anger: 0,
        intimacy: 0,
      },
    };
    const result = calculateAdjustedMetrics(dummyChar, data);

    expect(result.scales?.trust).toBe(100);
    expect(result.scales?.love).toBe(0);
  });

  it("should update dynamic status and attitude if provided", () => {
    const data = {
      dynamicStatus: "Занят",
      dynamicAttitude: "Немного сердит",
    };
    const result = calculateAdjustedMetrics(dummyChar, data);

    expect(result.status).toBe("Занят");
    expect(result.attitude).toBe("Немного сердит");
  });

  it("should update ballFullness directly if present in payload", () => {
    const data = {
      ballFullness: 85,
    };
    const result = calculateAdjustedMetrics(dummyChar, data);

    expect(result.ballFullness).toBe(85);
  });

  it("should apply fallback increment to ballFullness based on character id if fallback is enabled", () => {
    const data = {};
    const result = calculateAdjustedMetrics(dummyChar, data, true);

    // Max increment should be 4 (from 40 to 44)
    expect(result.ballFullness).toBe(44);
  });

  it("should update ejaculation adjustments and sexCount accurately", () => {
    const data = {
      ejaculatedOnPhotoAdjustment: 5,
      ejaculatedInsideAdjustment: 10,
      ejaculatedVaginaAdjustment: 1,
      ejaculatedAnusAdjustment: 2,
      ejaculatedMouthAdjustment: 3,
      sexCountIncrement: 2,
    };
    const result = calculateAdjustedMetrics(dummyChar, data);

    expect(result.ejaculatedOnPhoto).toBe(7);
    expect(result.ejaculatedInside).toBe(11);
    expect(result.ejaculatedVagina).toBe(1);
    expect(result.ejaculatedAnus).toBe(2);
    expect(result.ejaculatedMouth).toBe(3);
    expect(result.sexCount).toBe(5);
  });
});
