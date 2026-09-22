/**
 * "Quit Coach" — a supportive, non-clinical AI assistant for craving
 * moments. IMPORTANT SAFETY DESIGN:
 *  - Never diagnoses medical conditions or pretends to be a doctor.
 *  - Never gives dosage/medical treatment advice.
 *  - Never promises specific health outcomes.
 *  - Always redirects genuine medical concerns to a qualified professional.
 *
 * Production wiring: do NOT call a third-party LLM API directly from the
 * client with an embedded key. Add a thin authenticated endpoint on your
 * own backend (e.g. POST /api/quit-coach) that holds the API key server
 * side, forwards SYSTEM_PROMPT + the user's message, and returns the
 * reply. Point `remoteCoachEndpoint` at that endpoint via
 * EXPO_PUBLIC_QUIT_COACH_ENDPOINT (see .env.example). Until that's
 * configured, a safe local rule-based coach is used so the feature still
 * works out of the box.
 */

export const QUIT_COACH_SYSTEM_PROMPT = `You are "Quit Coach", a supportive assistant inside a stop-smoking app.
Be warm, brief, and practical. Offer concrete coping techniques (breathing,
delaying, distraction, hydration, movement, calling a supporter). Never
diagnose medical or mental health conditions, never claim to be a doctor,
never suggest medications or dosages, and never promise specific health
outcomes. If the user describes a medical emergency, severe withdrawal
symptoms, or mentions self-harm, tell them clearly to contact a qualified
healthcare professional or local emergency services rather than continuing
to coach them yourself.`;

export interface CoachMessage {
  role: "user" | "assistant";
  content: string;
}

const CRISIS_KEYWORDS = ["suicide", "kill myself", "self-harm", "end my life", "overdose"];

const LOCAL_RESPONSES: { match: RegExp; reply: string }[] = [
  {
    match: /strong craving|really want|can'?t stop thinking/i,
    reply:
      "That intensity is real, and it will pass — most cravings peak and fade within a few minutes. Try 4-4-6 breathing right now: inhale 4 seconds, hold 4, exhale 6, repeat five times. Want me to open the Craving Mode timer?",
  },
  {
    match: /stress|anxious|anxiety/i,
    reply:
      "Stress is one of the most common triggers, and reaching for a cigarette can feel automatic. A short walk or a few minutes of slow breathing can take the edge off. What's one thing stressing you right now that we could break into a smaller step?",
  },
  {
    match: /relapse|smoked|slipped/i,
    reply:
      "One cigarette doesn't erase your progress — your streak history and everything you've avoided so far are still counted. When you're ready, log it and we'll start a fresh streak together.",
  },
  {
    match: /bored|nothing to do/i,
    reply:
      "Boredom cravings respond well to a quick change of scene: step outside, tidy one small thing, or text a friend. Want a 2-minute distraction idea?",
  },
];

const FALLBACK_REPLY =
  "I hear you. Try naming what's happening right now — stress, habit, boredom, or something else — and we can pick one small technique to get through the next few minutes.";

const CRISIS_REPLY =
  "It sounds like you might be going through something serious. I'm not able to help with this — please reach out to a qualified healthcare professional or local emergency/crisis services right away.";

/** Local, offline-safe fallback coach used when no remote endpoint is configured. */
function getLocalReply(userMessage: string): string {
  if (CRISIS_KEYWORDS.some((k) => userMessage.toLowerCase().includes(k))) {
    return CRISIS_REPLY;
  }
  const matched = LOCAL_RESPONSES.find((r) => r.match.test(userMessage));
  return matched ? matched.reply : FALLBACK_REPLY;
}

const remoteCoachEndpoint = process.env.EXPO_PUBLIC_QUIT_COACH_ENDPOINT;

export async function askQuitCoach(
  userMessage: string,
  history: CoachMessage[] = []
): Promise<string> {
  if (CRISIS_KEYWORDS.some((k) => userMessage.toLowerCase().includes(k))) {
    return CRISIS_REPLY;
  }

  if (!remoteCoachEndpoint) {
    return getLocalReply(userMessage);
  }

  try {
    const response = await fetch(remoteCoachEndpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        system: QUIT_COACH_SYSTEM_PROMPT,
        history,
        message: userMessage,
      }),
    });
    if (!response.ok) throw new Error(`Coach endpoint returned ${response.status}`);
    const data = await response.json();
    return typeof data.reply === "string" ? data.reply : getLocalReply(userMessage);
  } catch {
    // Network failure or misconfigured endpoint — degrade gracefully to
    // the local coach rather than showing an error in a vulnerable moment.
    return getLocalReply(userMessage);
  }
}
