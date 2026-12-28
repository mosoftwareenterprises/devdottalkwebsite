import { describe, it, expect } from "vitest";
import loadSessions from "../../../src/features/sessions/sessions.js";

function hasMarkOliverFirstSpeaker(session) {
  return session.firstSpeakerName === "Mark Oliver";
}

describe("past sessions ordering", () => {
  it("moves December 2026 sessions out of upcoming and into past sessions", () => {
    const { pastEvents, upcomingEvents } = loadSessions();

    expect(
      pastEvents.filter((session) => session.eventID === 24).map((s) => s.id)
    ).toEqual([50, 78]);
    expect(upcomingEvents.some((session) => session.eventID === 24)).toBe(
      false
    );
  });

  it("sorts past sessions by id ascending", () => {
    const { pastEvents } = loadSessions();
    for (let i = 1; i < pastEvents.length; i++) {
      expect(pastEvents[i].id).toBeGreaterThanOrEqual(pastEvents[i - 1].id);
    }
  });
});

describe("upcoming sessions ordering", () => {
  it("excludes Lean Coffee sessions from upcoming sessions list", () => {
    const { upcomingEvents } = loadSessions();

    expect(
      upcomingEvents.every((session) => session.title !== "Lean Coffee Session")
    ).toBe(true);
  });

  it("pushes Mark Oliver first-speaker sessions to the bottom of the upcoming list", () => {
    const { upcomingEvents } = loadSessions();
    const firstMarkOliverIndex = upcomingEvents.findIndex(
      hasMarkOliverFirstSpeaker
    );
    const nonMarkOliverFirstSpeakerCount = upcomingEvents.filter((session) => {
      return !hasMarkOliverFirstSpeaker(session);
    }).length;

    if (firstMarkOliverIndex === -1) {
      expect(nonMarkOliverFirstSpeakerCount).toBe(upcomingEvents.length);
      return;
    }

    const sessionsAfterFirstMarkOliver =
      upcomingEvents.slice(firstMarkOliverIndex);

    expect(sessionsAfterFirstMarkOliver.every(hasMarkOliverFirstSpeaker)).toBe(
      true
    );
    expect(
      upcomingEvents
        .slice(0, firstMarkOliverIndex)
        .every((session) => !hasMarkOliverFirstSpeaker(session))
    ).toBe(true);
  });
});
