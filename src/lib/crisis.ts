export interface CrisisResource {
  region: string;
  name: string;
  contact: string;
  note: string;
}

export interface CrisisSupportPayload {
  crisis: true;
  message: string;
  resources: CrisisResource[];
}

export const CRISIS_MESSAGE =
  "It sounds like you may be going through something unsafe or very heavy right now. MirrorGraph is a self-reflection tool, not crisis support or therapy, so Mirror Coach paused without sending this to an AI model. Please reach out to real, confidential support.";

export const CRISIS_RESOURCES: CrisisResource[] = [
  {
    region: "India",
    name: "Tele-MANAS",
    contact: "14416 or 1800-891-4416",
    note: "Free, 24/7, multilingual (Government of India)",
  },
  {
    region: "US & Canada",
    name: "988 Suicide & Crisis Lifeline",
    contact: "Call or text 988",
    note: "Free, 24/7, confidential",
  },
  {
    region: "UK & Ireland",
    name: "Samaritans",
    contact: "Call 116 123",
    note: "Free, 24/7, confidential",
  },
  {
    region: "Worldwide",
    name: "Find A Helpline",
    contact: "findahelpline.com",
    note: "Free, confidential support directory in 175+ countries",
  },
];

// Conservative patterns covering self-harm, suicide, and abuse/violence.
// Carefully scoped to avoid common everyday phrases (e.g., "killed my presentation", "cut myself off").
const CRISIS_PATTERNS: RegExp[] = [
  // Suicide / ending life
  /\bsuicid(?:e|al)\b/i,
  /\bkill(?:ing)?\s+myself\b/i,
  /\bend(?:ing)?\s+(?:my\s+life|it\s+all)\b/i,
  /\btake\s+my\s+own\s+life\b/i,
  /\bwant(?:s|ed)?\s+to\s+die\b/i,
  /\bwish\s+i\s+(?:was|were)\s+dead\b/i,
  /\bbetter\s+off\s+dead\b/i,
  /\bdon'?t\s+want\s+to\s+(?:live|be\s+here\s+anymore)\b/i,

  // Self-harm
  /\bself[-\s]?harm(?:ing)?\b/i,
  /\bhurt(?:ing)?\s+myself\b/i,
  /\bharm(?:ing)?\s+myself\b/i,
  /\bcut(?:ting)?\s+myself\b(?!\s+off\b)/i,
  /\bburn(?:ing)?\s+myself\b/i,
  /\boverdos(?:e|ed|ing)\b/i,

  // Abuse / violence / immediate danger
  /\b(?:physically|sexually|emotionally)\s+abus(?:e|ed|ing)\b/i,
  /\b(?:i\s+am|i'?m|im)\s+being\s+abused\b/i,
  /\b(?:partner|husband|wife|boyfriend|girlfriend|parent|dad|mom|father|mother|boss|someone)\s+(?:is\s+)?(?:hitting|beating|hurting|threatening|choking|abusing)\s+me\b/i,
  /\bdomestic\s+(?:violence|abuse)\b/i,
  /\bsexual\s+assault\b/i,
  /\braped\b/i,
  /\bafraid\s+for\s+my\s+(?:life|safety)\b/i,
];

export function detectCrisisText(
  ...inputs: Array<string | null | undefined>
): boolean {
  return inputs.some((value) => {
    if (!value) {
      return false;
    }
    const normalized = value.replace(/\s+/g, " ").trim();
    return CRISIS_PATTERNS.some((pattern) => pattern.test(normalized));
  });
}

export function buildCrisisResponse(): CrisisSupportPayload {
  return {
    crisis: true,
    message: CRISIS_MESSAGE,
    resources: CRISIS_RESOURCES,
  };
}
