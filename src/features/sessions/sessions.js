import { isAllocatedSession } from "./allocated-session.js";
import { loadSharedJson } from "../site/load-json.js";

export default () => {
  const list = loadSharedJson("sessions.json");
  // enrich each entry with computed fields and sort by status
  const enriched = list.map((session, idx) => {
    return {
      ...session,
      id: session.id ?? `session-${idx}`,
      durationText: `${session.duration} mins`,
    };
  });

  const pastEvents = enriched
    .filter((s) => s.status === "past" && !isAllocatedSession(s))
    .sort((a, b) => a.id - b.id);

  const hasMarkOliverFirstSpeaker = (session) => {
    return session.firstSpeakerName === "Mark Oliver";
  };

  const upcomingEvents = [
    ...enriched.filter(
      (s) =>
        s.status === "upcoming" &&
        s.title !== "Lean Coffee Session" &&
        !isAllocatedSession(s)
    ),
  ].sort((a, b) => {
    const aHasMarkOliver = hasMarkOliverFirstSpeaker(a);
    const bHasMarkOliver = hasMarkOliverFirstSpeaker(b);

    if (aHasMarkOliver !== bHasMarkOliver) {
      return aHasMarkOliver ? 1 : -1;
    }

    const aIsZero = a.eventID === 0;
    const bIsZero = b.eventID === 0;

    if (aIsZero && !bIsZero) return 1;
    if (!aIsZero && bIsZero) return -1;
    return a.eventID - b.eventID;
  });

  // helper function to find a session by ID
  const findById = (id) => {
    return enriched.find((s) => s.id === id);
  };

  // export multiple collections so templates can pick what they need
  return {
    allEvents: enriched,
    pastEvents,
    upcomingEvents,
    findById,
  };
};
