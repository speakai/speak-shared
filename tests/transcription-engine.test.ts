import { describe, expect, it } from "vitest";
import { TranscriptionEngine } from "../src/enums/index.js";

describe('TranscriptionEngine', () => {
  it('keeps the stored values of every engine', () => {
    expect(TranscriptionEngine.AZURE).toBe('azure');
    expect(TranscriptionEngine.ASSEMBLY).toBe('assembly');
    expect(TranscriptionEngine.DEEPGRAM).toBe('deepgram');
    expect(TranscriptionEngine.AWS).toBe('aws');
    expect(TranscriptionEngine.SPEAK).toBe('speak');
  });

  it('has no duplicate values', () => {
    const values = Object.values(TranscriptionEngine);
    expect(new Set(values).size).toBe(values.length);
  });
});
