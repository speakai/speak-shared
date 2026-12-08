import { describe, it, expect } from "vitest";
import { MANAGEABLE_SECTION_IDS, SectionId } from "../src/enums/index.js";

describe("MANAGEABLE_SECTION_IDS", () => {
  it("accepts the build section and keeps the workspace id, so older saved preferences stay valid", () => {
    expect(MANAGEABLE_SECTION_IDS).toContain(SectionId.Build);
    expect(MANAGEABLE_SECTION_IDS).toContain(SectionId.Workspace);
    expect(SectionId.Workspace).toBe("workspace");
  });
});
