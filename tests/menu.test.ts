import { describe, it, expect } from "vitest";
import { MANAGEABLE_SECTION_IDS, SectionId } from "../src/enums/index.js";

describe("MANAGEABLE_SECTION_IDS", () => {
  it("accepts the build section and keeps the workspace id, so older saved preferences stay valid", () => {
    expect(MANAGEABLE_SECTION_IDS).toContain(SectionId.Build);
    expect(MANAGEABLE_SECTION_IDS).toContain(SectionId.Workspace);
    expect(SectionId.Workspace).toBe("workspace");
  });

  it("accepts the agents section, so a saved Agents hide or order is valid", () => {
    expect(MANAGEABLE_SECTION_IDS).toContain(SectionId.Agents);
    expect(SectionId.Agents).toBe("agents");
  });

  it("lists every section once and keeps Content first, with Agents before Build", () => {
    expect(new Set(MANAGEABLE_SECTION_IDS).size).toBe(MANAGEABLE_SECTION_IDS.length);
    expect(MANAGEABLE_SECTION_IDS[0]).toBe(SectionId.Content);
    expect(MANAGEABLE_SECTION_IDS.indexOf(SectionId.Agents)).toBeLessThan(
      MANAGEABLE_SECTION_IDS.indexOf(SectionId.Build),
    );
  });
});
