import { describe, it, expect } from "vitest";
import { MANAGEABLE_SECTION_IDS, SectionId } from "../src/enums/index.js";

describe('MANAGEABLE_SECTION_IDS', () => {
  it('lists Content, Build and Workspace (shown as Manage) in sidebar order', () => {
    expect(MANAGEABLE_SECTION_IDS).toEqual(['content', 'build', 'workspace']);
  });

  it('keeps the workspace id, so preferences saved before Build existed stay valid', () => {
    expect(SectionId.Workspace).toBe('workspace');
    expect(MANAGEABLE_SECTION_IDS).toContain(SectionId.Workspace);
  });
});
