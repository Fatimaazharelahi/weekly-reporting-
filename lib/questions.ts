// Single source of truth for the weekly questionnaire. Edit wording/fields here only.

export type SubFieldType = "shortText" | "longText" | "select" | "slider" | "number";

export interface SubField {
  id: string;
  label: string;
  type: SubFieldType;
  required?: boolean;
  options?: string[]; // select only
  helpText?: string;
}

export type QuestionType =
  | "shortText"
  | "longText"
  | "repeater"
  | "select"
  | "slider"
  | "number"
  | "date";

export interface Question {
  id: string;
  section: string;
  label: string;
  helpText?: string;
  type: QuestionType;
  required: boolean;
  options?: string[]; // select only
  fields?: SubField[]; // repeater only
  itemLabel?: string; // repeater only, e.g. "Accomplishment"
}

export interface SectionDef {
  id: string;
  title: string;
}

export const SECTIONS: SectionDef[] = [
  { id: "A", title: "Accomplishments" },
  { id: "B", title: "Numbers" },
  { id: "C", title: "Problems" },
  { id: "D", title: "Forward" },
  { id: "E", title: "Extras" },
];

export const QUESTIONS: Question[] = [
  // A. Accomplishments
  {
    id: "keyAccomplishments",
    section: "A",
    label: "Key accomplishments this week",
    helpText: "What did you ship or complete this week?",
    type: "repeater",
    required: true,
    itemLabel: "Accomplishment",
    fields: [
      { id: "title", label: "Title", type: "shortText", required: true },
      { id: "whatChanged", label: "What changed", type: "longText", required: true },
      { id: "businessImpact", label: "Business impact", type: "longText", required: true },
    ],
  },
  {
    id: "goalProgress",
    section: "A",
    label: "Progress against the goals you set last week",
    type: "repeater",
    required: true,
    itemLabel: "Goal",
    fields: [
      { id: "goal", label: "Goal", type: "shortText", required: true },
      { id: "percentComplete", label: "% complete", type: "slider", required: true },
      { id: "notes", label: "Notes", type: "longText", required: false },
    ],
  },

  // B. Numbers
  {
    id: "metrics",
    section: "B",
    label: "Metrics that moved this week",
    helpText: "Name, previous value, current value, and why it moved.",
    type: "repeater",
    required: true,
    itemLabel: "Metric",
    fields: [
      { id: "name", label: "Metric name", type: "shortText", required: true },
      { id: "previousValue", label: "Previous value", type: "shortText", required: true },
      { id: "currentValue", label: "Current value", type: "shortText", required: true },
      { id: "why", label: "Why it moved", type: "longText", required: true },
    ],
  },
  {
    id: "timeSplit",
    section: "B",
    label: "Rough time split across projects/areas",
    type: "repeater",
    required: true,
    itemLabel: "Area",
    fields: [
      { id: "area", label: "Area", type: "shortText", required: true },
      { id: "percentOfWeek", label: "% of week", type: "slider", required: true },
    ],
  },

  // C. Problems
  {
    id: "blockers",
    section: "C",
    label: "Blockers and risks",
    type: "repeater",
    required: true,
    itemLabel: "Blocker",
    fields: [
      { id: "issue", label: "Issue", type: "shortText", required: true },
      {
        id: "severity",
        label: "Severity",
        type: "select",
        required: true,
        options: ["Low", "Medium", "High", "Critical"],
      },
      { id: "impactIfUnresolved", label: "Impact if unresolved", type: "longText", required: true },
      {
        id: "whatINeedFromManagement",
        label: "What I need from management",
        type: "longText",
        required: false,
      },
    ],
  },
  {
    id: "slipped",
    section: "C",
    label: "Anything that slipped, and why",
    type: "longText",
    required: false,
  },

  // D. Forward
  {
    id: "nextWeekPriorities",
    section: "D",
    label: "Top 3 priorities for next week",
    type: "repeater",
    required: true,
    itemLabel: "Priority",
    fields: [
      { id: "priority", label: "Priority", type: "shortText", required: true },
      { id: "successLooksLike", label: "Success looks like", type: "longText", required: true },
    ],
  },
  {
    id: "decisionsNeeded",
    section: "D",
    label: "Decisions I need from leadership",
    type: "longText",
    required: false,
  },
  {
    id: "resourcesNeeded",
    section: "D",
    label: "Resources / support needed",
    type: "longText",
    required: false,
  },

  // E. Extras
  {
    id: "wins",
    section: "E",
    label: "Wins, stakeholder or customer feedback worth highlighting",
    type: "longText",
    required: false,
  },
  {
    id: "anythingElse",
    section: "E",
    label: "Anything else management should know",
    type: "longText",
    required: false,
  },
];

export function questionsBySection(sectionId: string): Question[] {
  return QUESTIONS.filter((q) => q.section === sectionId);
}
