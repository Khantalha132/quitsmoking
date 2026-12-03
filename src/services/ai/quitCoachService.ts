/**
 * "Quit Coach" — a supportive, non-clinical AI assistant for craving
 * moments. IMPORTANT SAFETY DESIGN:
 *  - Never diagnoses medical conditions or pretends to be a doctor.
 *  - Never gives dosage/medical treatment advice.
 *  - Never promises specific health outcomes.
 *  - Always redirects genuine medical concerns to a qualified professional.
 *  - Crisis language is detected broadly and routes the user to real help.
 *
 * Production wiring: do NOT call a third-party LLM API directly from the
 * client with an embedded key. Add a thin authenticated endpoint on your
 * own backend (e.g. POST /api/quit-coach) that holds the API key server
 * side, keeps the system prompt server-side, and returns the reply.
 * Point `remoteCoachEndpoint` at that endpoint via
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
symptoms, or mentions self-harm or suicidal thoughts, tell them clearly to
contact a qualified healthcare professional or local emergency services
and provide crisis resources rather than continuing to coach them yourself.`;

export interface CoachMessage {
  role: "user" | "assistant";
  content: string;
}

/**
 * Broad crisis / self-harm patterns. Matched case-insensitively as whole
 * phrases or strong substrings. Keep this list conservative but wider than
 * simple keyword inclusion so common phrasings are caught.
 */
const CRISIS_PATTERNS: RegExp[] = [
  /\bsuicid(e|al|ing)?\b/i,
  /\bkill\s+(my\s*self|myself)\b/i,
  /\b(end|ending|ended)\s+(my\s*life|it\s*all|everything)\b/i,
  /\b(want|wanna|going)\s+to\s+die\b/i,
  /\bi\s+(want|wanna|need)\s+to\s+die\b/i,
  /\bi\s+feel\s+suicidal\b/i,
  /\bi\s+might\s+hurt\s+(my\s*self|myself)\b/i,
  /\bi\s+want\s+to\s+end\s+my\s+life\b/i,
  /\bself[-\s]?harm\b/i,
  /\bhurt\s+(my\s*self|myself)\b/i,
  /\b(overdose|od)\b/i,
  /\b(cut|cutting)\s+(my\s*self|myself)\b/i,
  /\bno\s+reason\s+to\s+live\b/i,
  /\bbetter\s+off\s+dead\b/i,
  /\bdon'?t\s+want\s+to\s+(live|be\s+here)\b/i,
  /\bi\s+can'?t\s+go\s+on\b/i,
];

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

/**
 * Crisis reply with concrete resources. Localise further for your primary markets.
 * US: 988 · International: https://www.iasp.info/suicidalthoughts/
 */
const CRISIS_REPLY =
  "It sounds like you might be going through something very serious. I'm not able to help with this, and you deserve real support right away.\n\n" +
  "• In the US & Canada: call or text 988 (Suicide & Crisis Lifeline)\n" +
  "• In the UK & Ireland: Samaritans on 116 123\n" +
  "• International resources: https://www.iasp.info/suicidalthoughts/\n" +
  "• Or contact your local emergency services / a healthcare professional immediately.\n\n" +
  "You are not alone. Please reach out to one of these resources now.";

function isCrisisMessage(userMessage: string): boolean {
  const text = userMessage.trim();
  if (!text) return false;
  return CRISIS_PATTERNS.some((re) => re.test(text));
}

/** Local, offline-safe fallback coach used when no remote endpoint is configured. */
function getLocalReply(userMessage: string): string {
  if (isCrisisMessage(userMessage)) {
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
  // Always intercept crisis language client-side, even when a remote endpoint is configured.
  if (isCrisisMessage(userMessage)) {
    return CRISIS_REPLY;
  }

  if (!remoteCoachEndpoint) {
    return getLocalReply(userMessage);
  }

  try {
    // Prefer not to send system prompt from the client in production.
    // Backend should own the system prompt; we still send it for compatibility
    // with a thin proxy that has not yet been updated.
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
