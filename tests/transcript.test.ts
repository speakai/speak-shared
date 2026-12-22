import { describe, it, expect } from "vitest";
import {
  confidenceBand,
  groupSegmentsByParagraph,
  groupSegmentsIntoParagraphs,
  LOW_CONFIDENCE,
  segmentEndSec,
  segmentStartSec,
  transcriptTextRuns,
  VERY_LOW_CONFIDENCE,
} from "../src/utils/transcript.js";
import { speakerDisplayName, speakerHue } from "../src/utils/speaker.js";
import { escapeHtml } from "../src/utils/text.js";
import { formatClock, formatTimecode, formatTranscriptTime, parseTranscriptTime, toSeconds } from "../src/utils/time.js";
import type { ITranscriptInstance, ITranscriptSegment } from "../src/interfaces/transcript.js";

// Synthetic fixtures only
function segment(id: number, speakerId: string | number, instance?: Partial<ITranscriptInstance>): ITranscriptSegment {
  return {
    id,
    speakerId,
    text: `sentence ${id}`,
    confidence: 0.9,
    instances: instance ? [instance as ITranscriptInstance] : [],
  };
}

describe("groupSegmentsByParagraph", () => {
  it("returns no paragraphs for an empty or missing transcript", () => {
    expect(groupSegmentsByParagraph([])).toEqual([]);
    expect(groupSegmentsByParagraph(undefined as unknown as ITranscriptSegment[])).toEqual([]);
  });

  it("merges consecutive segments of one speaker even when the id is a number in one and a string in the other", () => {
    const paragraphs = groupSegmentsByParagraph([
      segment(0, 1, { start: 0, end: 2 }),
      segment(1, "1", { start: 2, end: 5 }),
    ]);

    expect(paragraphs).toHaveLength(1);
    expect(paragraphs[0]).toMatchObject({ id: 0, speakerId: "1", start: 0, end: 5 });
    expect(paragraphs[0]!.sentences.map((s) => s.id)).toEqual([0, 1]);
  });

  it("starts a new paragraph on every speaker change, including a speaker who returns", () => {
    const paragraphs = groupSegmentsByParagraph([
      segment(0, 1, { start: 0, end: 1 }),
      segment(1, 2, { start: 1, end: 2 }),
      segment(2, 1, { start: 2, end: 3 }),
    ]);

    expect(paragraphs.map((p) => [p.id, p.speakerId, p.start, p.end])).toEqual([
      [0, "1", 0, 1],
      [1, "2", 1, 2],
      [2, "1", 2, 3],
    ]);
  });

  it("falls back to the *InSec timings, and keeps the last known end when a segment has no timing", () => {
    const [paragraph] = groupSegmentsByParagraph([
      segment(0, 1, { startInSec: 4, endInSec: 6 }),
      segment(1, 1),
    ]);

    expect(paragraph).toMatchObject({ start: 4, end: 6 });
    expect(paragraph!.sentences.map((s) => [s.start, s.end])).toEqual([
      [4, 6],
      [0, 0],
    ]);
  });

  it("names the speaker from the speakers list, matching numeric list ids to string segment ids", () => {
    const [named, unnamed] = groupSegmentsByParagraph(
      [{ ...segment(0, "7", { start: 0, end: 1 }), speaker: { userId: "u7" } }, segment(1, 8, { start: 1, end: 2 })],
      [{ id: 7, name: "Ana" }],
    );

    expect(named!.speaker).toEqual({ userId: "u7", name: "Ana" });
    expect(unnamed!.speaker).toBeUndefined();
  });
});

describe("formatTranscriptTime", () => {
  it.each([
    [0, "0:00:00"],
    [59.9, "0:00:59"],
    [3599, "0:59:59"],
    [3600, "1:00:00"],
    [36_061, "10:01:01"],
    ["90.5", "0:01:30"],
  ])("formats %j as %s", (input, expected) => {
    expect(formatTranscriptTime(input)).toBe(expected);
  });

  it.each([Infinity, -Infinity, "Infinity", NaN, -1, "", "abc"])("shows 0:00:00 instead of an invalid time for %j", (input) => {
    expect(formatTranscriptTime(input)).toBe("0:00:00");
  });
});

describe("parseTranscriptTime", () => {
  it.each([
    ["1:23:45", 5025],
    ["01:23:45", 5025],
    ["10:00:00", 36_000],
    ["2:05", 125],
    ["90", 90],
    ["12.5", 12.5],
    ["", 0],
    ["abc", 0],
  ])("parses %j as %d seconds", (input, expected) => {
    expect(parseTranscriptTime(input)).toBe(expected);
  });

  it.each(["1:xx:00", "1:2:3:4", "1::00", ":", "Infinity"])("returns 0 for malformed %j", (input) => {
    expect(parseTranscriptTime(input)).toBe(0);
  });

  it("round-trips every displayed time across the hour boundaries", () => {
    for (const seconds of [0, 59, 60, 3599, 3600, 3661, 86_399, 86_400, 360_000]) {
      expect(parseTranscriptTime(formatTranscriptTime(seconds))).toBe(seconds);
    }
  });
});

describe("confidenceBand", () => {
  it("bands real word confidences and treats missing or out-of-range values as ok", () => {
    expect(confidenceBand(0.9)).toBe("ok");
    expect(confidenceBand(LOW_CONFIDENCE)).toBe("ok");
    expect(confidenceBand(0.74)).toBe("low");
    expect(confidenceBand(VERY_LOW_CONFIDENCE)).toBe("low");
    expect(confidenceBand(0.54)).toBe("very-low");
    for (const value of [undefined, null, NaN, 0, -0.2, 1.5, "0.3"]) expect(confidenceBand(value)).toBe("ok");
  });
});

describe("toSeconds", () => {
  it.each([
    ["0:01:02.5", 62.5],
    ["01:02", 62],
    ["62.5", 62.5],
    ["1:02.3456", 62.3456],
    ["1:2:3:4", 0],
    [62.5, 62.5],
    ["", 0],
    ["soon", 0],
    [Number.NaN, 0],
    [null, 0],
    [undefined, 0],
  ])("reads %o as %s", (value, expected) => {
    expect(toSeconds(value)).toBe(expected);
  });
});

describe("groupSegmentsIntoParagraphs", () => {
  const at = (speakerId: string, startInSec: number, endInSec: number) => ({ speakerId, instances: [{ startInSec, endInSec }] });
  const sizes = (groups: { segments: unknown[] }[]) => groups.map((group) => group.segments.length);

  it("breaks on a speaker change, a two second pause and the seventh segment", () => {
    const longTurn = Array.from({ length: 8 }, (_, index) => at("B", 20 + index, 21 + index));
    const segments = [at("A", 0, 2), at("A", 2, 4), at("A", 6, 8), ...longTurn, { speakerId: "A" }];
    const groups = groupSegmentsIntoParagraphs(segments);
    expect(sizes(groups)).toEqual([2, 1, 6, 2, 1]);
    expect(groups.map((group) => group.speakerId)).toEqual(["A", "A", "B", "B", "A"]);
  });

  it("takes its own limits", () => {
    const segments = [at("A", 0, 1), at("A", 4, 5), at("A", 5, 6)];
    expect(sizes(groupSegmentsIntoParagraphs(segments, { pauseSec: Infinity }))).toEqual([3]);
    expect(sizes(groupSegmentsIntoParagraphs(segments, { pauseSec: Infinity, maxSegments: 2 }))).toEqual([2, 1]);
  });

  it("reads a segment's times from the seconds first and the timecode otherwise", () => {
    expect(segmentStartSec({ instances: [{ start: "0:00:09", startInSec: 3 }] })).toBe(3);
    expect(segmentEndSec({ instances: [{ end: "0:00:09" }] })).toBe(9);
    expect(segmentStartSec(undefined)).toBe(0);
  });
});

describe("transcriptTextRuns", () => {
  it("prefers whole-word hits, folds curly quotes, keeps the gaps as plain runs and drops words missing from the text", () => {
    const entities = [
      { id: "1", text: "I", instances: { startInSec: 0, endInSec: 0.2 }, confidence: 0.9 },
      { id: "2", text: "don't", instances: { startInSec: 0.2, endInSec: 0.6 } },
      { id: "3", text: "ghost", instances: { startInSec: 0.6, endInSec: 0.8 } },
      { id: "4", text: "know", speakerId: "s2", instances: { startInSec: 0.8, endInSec: 1 } },
    ];
    expect(transcriptTextRuns("In fact I don\u2019t know.", entities, "s1")).toEqual([
      { text: "In fact " },
      { text: "I", word: { entityId: "1", startInSec: 0, endInSec: 0.2, confidence: 0.9, speakerId: "s1" } },
      { text: " " },
      { text: "don't", word: { entityId: "2", startInSec: 0.2, endInSec: 0.6, confidence: 1, speakerId: "s1" } },
      { text: " " },
      { text: "know", word: { entityId: "4", startInSec: 0.8, endInSec: 1, confidence: 1, speakerId: "s2" } },
      { text: "." },
    ]);
  });
});

describe("speakerDisplayName", () => {
  it.each([
    ["1", " Maya ", "Maya"],
    ["3", undefined, "Speaker 3"],
    [0, undefined, "Speaker 0"],
    ["2", "   ", "Speaker 2"],
    ["2", "7", "Speaker 7"],
    ["host", null, "host"],
    ["", undefined, "Speaker"],
    [null, undefined, "Speaker"],
  ])("shows id %o with name %o as %s", (id, name, expected) => {
    expect(speakerDisplayName(id, name)).toBe(expected);
  });
});

describe("speakerHue", () => {
  it("is stable per id, spreads neighbours apart and stays on the wheel", () => {
    expect([0, 1, 2, 3].map(speakerHue)).toEqual([0, 138, 275, 53]);
    expect(speakerHue(" 1 ")).toBe(speakerHue(1));
    expect(speakerHue(null)).toBe(0);
    expect(speakerHue("alice")).toBe(speakerHue("alice"));
    expect(speakerHue("alice")).toBeLessThan(360);
  });
});

describe("escapeHtml", () => {
  it("escapes everything that can leave an element or a quoted attribute", () => {
    expect(escapeHtml(`<a title="x" id='y'>&amp;</a>`)).toBe("&lt;a title=&quot;x&quot; id=&#39;y&#39;&gt;&amp;amp;&lt;/a&gt;");
  });
});

describe("formatClock", () => {
  it.each([
    [65.9, "01:05"],
    [3725, "1:02:05"],
    [-3, "00:00"],
    [Number.NaN, "00:00"],
  ])("formats %s seconds as %s", (seconds, expected) => {
    expect(formatClock(seconds)).toBe(expected);
  });

  it("can leave the minutes unpadded below an hour", () => {
    expect(formatClock(65, { padMinutes: false })).toBe("1:05");
    expect(formatClock(3725, { padMinutes: false })).toBe("1:02:05");
  });
});

describe("formatTimecode", () => {
  it.each([
    [0, "00:00:00.000"],
    [65.25, "00:01:05.250"],
    [1.9999, "00:00:02.000"],
    [36_061.5, "10:01:01.500"],
    [-1, "00:00:00.000"],
    [Number.NaN, "00:00:00.000"],
    [null, "00:00:00.000"],
  ])("formats %s seconds as %s", (seconds, expected) => {
    expect(formatTimecode(seconds)).toBe(expected);
  });
});
