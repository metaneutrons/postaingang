import { describe, expect, it } from "vitest";
import {
  draftPresetChoices,
  draftPresetId,
  draftPresetIdPattern,
  draftPresetList,
  draftPresetsOf,
  presetInstruction,
  standardDraftPresets,
} from "../src/domain/draft-presets";
import { locales } from "../src/domain/locale";
import { assistInput } from "../src/domain/assist";
import { operatorSettingsInput } from "../src/domain/operator-project-settings";

describe("quick instructions for drafts", () => {
  it("has five valid standard presets in every language, each name once", () => {
    for (const locale of locales) {
      const presets = standardDraftPresets(locale);
      expect(presets, locale).toHaveLength(5);
      expect(draftPresetList.safeParse(presets).success, locale).toBe(true);
    }
    expect(standardDraftPresets("de")[0]?.name).toBe("Freundlich ablehnen");
    expect(standardDraftPresets("xx")).toEqual(standardDraftPresets("en"));
    expect(standardDraftPresets("pt-PT")).not.toEqual(standardDraftPresets("en"));
  });

  it("identifies a preset by its name, independent of case, order and wording", () => {
    const id = draftPresetId("Ask for patience");
    expect(id).toMatch(draftPresetIdPattern);
    expect(draftPresetId(" ask for PATIENCE ")).toBe(id);
    expect(draftPresetId("Ask for details")).not.toBe(id);
    expect(draftPresetId("Rückfragen stellen")).toMatch(draftPresetIdPattern);
  });

  it("falls back to the standard list only when nothing valid is stored", () => {
    expect(draftPresetsOf(undefined, "de")).toEqual(standardDraftPresets("de"));
    expect(draftPresetsOf([{ name: "", instruction: "x" }], "en")).toEqual(
      standardDraftPresets("en"),
    );
    expect(draftPresetsOf([], "en")).toEqual([]);
    const own = [{ name: "Short", instruction: "Answer in two sentences." }];
    expect(draftPresetsOf(own, "en")).toEqual(own);
  });

  it("refuses names given twice and more than twelve presets", () => {
    expect(
      draftPresetList.safeParse([
        { name: "Same", instruction: "a" },
        { name: "same", instruction: "b" },
      ]).success,
    ).toBe(false);
    const many = Array.from({ length: 13 }, (_, index) => ({
      name: `P${String(index)}`,
      instruction: "x",
    }));
    expect(draftPresetList.safeParse(many).success).toBe(false);
  });

  it("shows identifiers and names, and builds the instruction with the typed words", () => {
    const presets = [{ name: "Short", instruction: "Answer in two sentences." }];
    const [choice] = draftPresetChoices(presets);
    expect(choice).toEqual({ id: draftPresetId("Short"), name: "Short" });
    expect(presetInstruction(presets, choice?.id ?? "", undefined)).toBe(
      "Answer in two sentences.",
    );
    expect(presetInstruction(presets, choice?.id ?? "", "  Mention the invoice ")).toBe(
      "Answer in two sentences.\n\nMention the invoice",
    );
    expect(presetInstruction(presets, "00000000", undefined)).toBeNull();
  });

  it("accepts a preset in a request for a draft and in the workspace settings", () => {
    expect(assistInput.parse({ mode: "reply", preset: "0a1b2c3d" })).toMatchObject({
      preset: "0a1b2c3d",
    });
    expect(assistInput.safeParse({ mode: "reply", preset: "not-an-id" }).success).toBe(false);
    const settings = {
      shortLabel: "A",
      color: "#123456",
      draftThresholdHours: 24,
      autoPrepareInbound: false,
      prompts: { firstEmail: null, reply: null, rewrite: null },
    };
    expect(operatorSettingsInput.safeParse(settings).success).toBe(true);
    expect(
      operatorSettingsInput.safeParse({ ...settings, draftPresets: standardDraftPresets("sv") })
        .success,
    ).toBe(true);
  });
});
