import { describe, it, expect } from "vitest";
import { validateNoteInput } from "./noteValidation.js";

describe("validateNoteInput", () => {
  it("accepts valid title and content", () => {
    expect(validateNoteInput("My Note", "Some content")).toEqual({
      valid: true,
      data: { title: "My Note", content: "Some content" },
    });
  });

  it("trims leading and trailing whitespace", () => {
    expect(validateNoteInput("  My Note  ", "  Content  ")).toEqual({
      valid: true,
      data: { title: "My Note", content: "Content" },
    });
  });

  it("rejects an empty title", () => {
    expect(validateNoteInput("", "Some content").message).toBe("A valid title is required");
  });

  it("rejects whitespace-only title", () => {
    expect(validateNoteInput("   ", "Some content").valid).toBe(false);
  });

  it("rejects empty content", () => {
    expect(validateNoteInput("My Note", "").message).toBe("Note content is required");
  });

  it("rejects whitespace-only content", () => {
    expect(validateNoteInput("My Note", "   ").valid).toBe(false);
  });

  it("rejects non-string inputs", () => {
    expect(validateNoteInput(null, "Some content").valid).toBe(false);
    expect(validateNoteInput("My Note", 123).valid).toBe(false);
  });
});
