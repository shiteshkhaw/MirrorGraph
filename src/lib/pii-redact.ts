const EMAIL_REGEX = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi;

// Matches international (+91 98765 43210, +1-555-123-4567) and common local numbers
const PHONE_REGEX =
  /(?:\+\d{1,3}[\s.-]?)?(?:\(\d{2,4}\)[\s.-]?)?\d{3,5}[\s.-]\d{3,5}(?:[\s.-]\d{2,4})?|\b\d{10}\b/g;

// Matches common street addresses (e.g. "221B Baker Street", "14 Oak Ave, Apt 4")
const ADDRESS_REGEX =
  /\b\d{1,5}[A-Za-z]?\s+(?:[A-Z][a-z]+\s+){1,3}(?:Street|St|Avenue|Ave|Road|Rd|Boulevard|Blvd|Lane|Ln|Drive|Dr|Court|Ct|Way|Place|Pl|Square|Sq|Sector|Block)\b\.?(?:[\s,]+(?:Apt|Suite|Ste|Unit|Floor|Fl|#)\s*[A-Za-z0-9-]+)?/gi;

// Matches explicit self-introductions and common relational name mentions
const INTRO_NAME_REGEX =
  /\b([Mm]y name is|[Ii] am called|[Cc]all me|[Ii]'m|[Ii]m|[Tt]his is)\s+([A-Z][a-z]{1,24}(?:\s+[A-Z][a-z]{1,24})?)\b/g;

const RELATION_NAME_REGEX =
  /\b([Ww]ith|[Tt]old|[Aa]sked|[Tt]exted|[Cc]alled|[Ee]mailed|[Mm]et|[Mm]anager|[Bb]oss|[Ff]riend|[Pp]artner|[Cc]olleague|[Bb]rother|[Ss]ister|[Mm]om|[Dd]ad)\s+([A-Z][a-z]{2,24})\b/g;

const COMMON_NON_NAMES = new Set([
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
  "Today",
  "Tomorrow",
  "Yesterday",
  "Stage",
  "MirrorGraph",
]);

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export interface RedactPiiOptions {
  knownNames?: readonly string[];
}

export function redactPii(
  input: string,
  options?: RedactPiiOptions
): string {
  let result = input;

  result = result.replace(EMAIL_REGEX, "[EMAIL]");
  result = result.replace(PHONE_REGEX, "[PHONE]");
  result = result.replace(ADDRESS_REGEX, "[ADDRESS]");

  if (options?.knownNames) {
    for (const rawName of options.knownNames) {
      const name = rawName.trim();
      if (name.length < 2) {
        continue;
      }
      const nameRegex = new RegExp(`\\b${escapeRegex(name)}\\b`, "gi");
      result = result.replace(nameRegex, "[NAME]");
    }
  }

  result = result.replace(
    INTRO_NAME_REGEX,
    (match, prefix: string, candidate: string) => {
      const firstWord = candidate.split(/\s+/)[0] ?? "";
      if (COMMON_NON_NAMES.has(firstWord)) {
        return match;
      }
      return `${prefix} [NAME]`;
    }
  );

  result = result.replace(
    RELATION_NAME_REGEX,
    (match, prefix: string, candidate: string) => {
      if (COMMON_NON_NAMES.has(candidate)) {
        return match;
      }
      return `${prefix} [NAME]`;
    }
  );

  return result;
}
