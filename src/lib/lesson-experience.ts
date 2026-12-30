import type { Lesson } from "@/lib/curriculum";

export interface LessonReflectionMeta {
  caughtQuestion: string;
  whatHappened: string;
  brainAdded: string;
}

const STAGE_ONE_REFLECTIONS: Record<string, LessonReflectionMeta> = {
  "s1-01": {
    caughtQuestion: "Have you ever replayed one awkward moment for hours?",
    whatHappened: "One small slip happened; two people complimented your work.",
    brainAdded: '"Everyone now thinks I am incompetent."',
  },
  "s1-02": {
    caughtQuestion: "Have you ever said yes before checking if you wanted to?",
    whatHappened: "Someone asked for a favor during a busy week.",
    brainAdded: '"Saying no will make them upset with me."',
  },
  "s1-03": {
    caughtQuestion: "Have you ever kept refreshing a feed you weren't enjoying?",
    whatHappened: "You unlocked your phone to read one message.",
    brainAdded: '"Maybe the next pull has something worth seeing."',
  },
  "s1-04": {
    caughtQuestion: "Have you ever stalled on your own task but rushed to help someone else?",
    whatHappened: "A project felt unclear or heavy to begin.",
    brainAdded: '"I just have zero willpower tonight."',
  },
  "s1-05": {
    caughtQuestion: "Have you ever felt smaller after seeing someone else's good news?",
    whatHappened: "Someone shared a highlight from their week.",
    brainAdded: '"I am falling behind in my own life."',
  },
  "s1-06": {
    caughtQuestion: "Have you ever stayed quiet in a group when you spotted a flaw?",
    whatHappened: "No one else spoke up right away.",
    brainAdded: '"Everyone agrees, so I must be wrong."',
  },
  "s1-07": {
    caughtQuestion: "Have you ever kept something mostly because you already invested in it?",
    whatHappened: "Past time or money is already spent.",
    brainAdded: '"Walking away makes the whole effort a waste."',
  },
  "s1-08": {
    caughtQuestion: "Have you ever agreed to a big ask just to pay back a tiny favor?",
    whatHappened: "Someone offered an unasked-for small gesture.",
    brainAdded: '"I owe them a yes now to stay even."',
  },
  "s1-09": {
    caughtQuestion: "Have you ever felt uneasy after an unusually short text reply?",
    whatHappened: "A message came back brief or slightly late.",
    brainAdded: '"Something is wrong between us."',
  },
  "s1-10": {
    caughtQuestion: "Have you ever caught yourself subtly trying to impress mid-conversation?",
    whatHappened: "You were having an ordinary conversation.",
    brainAdded: '"I need to prove I am doing well here."',
  },
  "s1-11": {
    caughtQuestion: "Have you ever rewritten a simple message four times, then left it unsent?",
    whatHappened: "You had an idea or request worth sharing.",
    brainAdded: '"A possible no feels worse than saying nothing."',
  },
  "s1-12": {
    caughtQuestion: "Have you ever framed a personal preference as 'purely for the group'?",
    whatHappened: "Two people weighed the same trade-off differently.",
    brainAdded: '"My view is objective; theirs is biased."',
  },
  "s2-01": {
    caughtQuestion: "Have you ever started a routine before realizing you decided to?",
    whatHappened: "A familiar time or place cue appeared.",
    brainAdded: "The brain ran the saved loop on autopilot.",
  },
  "s2-02": {
    caughtQuestion: "Have you ever dodged a small task just for instant relief?",
    whatHappened: "An uncomfortable email or task appeared.",
    brainAdded: '"Closing the tab fixed the feeling right now."',
  },
  "s2-03": {
    caughtQuestion: "Have you ever promised tomorrow-you would handle it easily?",
    whatHappened: "Comfort right now competed with calm tomorrow.",
    brainAdded: '"Later feels far away, so skipping feels free."',
  },
  "s2-04": {
    caughtQuestion: "Have you ever lost focus just because something sat in reach?",
    whatHappened: "A cue stayed visible in your workspace.",
    brainAdded: '"I should just resist it with willpower."',
  },
  "s2-05": {
    caughtQuestion: "Have you ever felt an urge like it would never fade on its own?",
    whatHappened: "A short wave of craving peaked.",
    brainAdded: '"This won\'t stop until I give in."',
  },
  "s2-06": {
    caughtQuestion: "Have you ever stayed busy with easy errands to dodge one hard thing?",
    whatHappened: "A heavy task stayed open on your list.",
    brainAdded: '"Clearing tiny tasks means I am making progress."',
  },
  "s2-07": {
    caughtQuestion: "Have you ever waited for the perfect moment and started nothing?",
    whatHappened: "You cared about doing something well.",
    brainAdded: '"A messy first version isn\'t worth making."',
  },
  "s2-08": {
    caughtQuestion: "Have you ever switched tabs the second a task felt slightly dull?",
    whatHappened: "Two quiet minutes of boredom appeared.",
    brainAdded: '"Boredom means stop and grab something faster."',
  },
  "s2-09": {
    caughtQuestion: "Have you ever reached for food to quiet stress instead of hunger?",
    whatHappened: "A draining moment left tension behind.",
    brainAdded: '"A quick bite will smooth this feeling out."',
  },
  "s2-10": {
    caughtQuestion: "Have you ever tossed a whole week after one imperfect day?",
    whatHappened: "You missed one planned step.",
    brainAdded: '"The whole streak is ruined now."',
  },
  "s2-11": {
    caughtQuestion: "Have you ever felt willpower disappear in one specific setting?",
    whatHappened: "A familiar mood, room, or hour arrived.",
    brainAdded: '"Something is wrong with my discipline."',
  },
  "s2-12": {
    caughtQuestion: "Have you ever let one slip turn into giving up for weeks?",
    whatHappened: "An old habit resurfaced once.",
    brainAdded: '"I am back at square one."',
  },
};

export function splitTrapIntoBeats(trap: string): string[] {
  const sentences = trap
    .match(/[^.!?]+[.!?]+(?:\s|$)|[^.!?]+$/g)
    ?.map((part) => part.trim())
    .filter(Boolean);

  if (!sentences || sentences.length === 0) {
    return [trap.trim()];
  }

  // Keep scenes brisk at 2 to 3 beats max
  if (sentences.length <= 3) {
    return sentences;
  }

  const first = sentences[0];
  const last = sentences[sentences.length - 1];
  const middle = sentences.slice(1, -1).join(" ");
  return [first, middle, last];
}

export function getLessonReflectionMeta(lesson: Lesson): LessonReflectionMeta {
  const custom = STAGE_ONE_REFLECTIONS[lesson.id];
  if (custom) {
    return custom;
  }
  return {
    caughtQuestion: "Have you ever caught yourself in a moment like this?",
    whatHappened: "An ordinary situation triggered a quick first reaction.",
    brainAdded: `An automatic story shaped by ${lesson.skill.toLowerCase()}.`,
  };
}
