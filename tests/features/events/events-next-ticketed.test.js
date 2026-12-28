import { describe, it, expect, vi, afterEach } from "vitest";
import eventsData from "../../../src/features/events/events.js";

describe("events.nextTicketed", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("is the earliest upcoming event with a lumaEventId", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-17T15:00:00Z"));

    const events = eventsData();
    const expected = events.upcoming.find((e) => e.lumaEventId);

    expect(expected).toBeDefined();
    expect(events.nextTicketed.id).toBe(expected.id);
    expect(events.nextTicketed.date).toBe("2027-01-27");
  });
});
