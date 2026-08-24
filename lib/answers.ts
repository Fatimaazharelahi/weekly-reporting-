import { QUESTIONS, Question, SubField } from "./questions";

export type RepeaterRow = Record<string, string | number>;
export type AnswerValue = string | number | RepeaterRow[];
export type Answers = Record<string, AnswerValue>;

export function emptyAnswers(): Answers {
  const answers: Answers = {};
  for (const q of QUESTIONS) {
    answers[q.id] = defaultValueFor(q);
  }
  return answers;
}

function defaultValueFor(q: Question): AnswerValue {
  switch (q.type) {
    case "repeater":
      return [];
    case "slider":
      return 0;
    case "number":
      return "";
    default:
      return "";
  }
}

export function emptyRow(fields: SubField[]): RepeaterRow {
  const row: RepeaterRow = {};
  for (const f of fields) {
    row[f.id] = f.type === "slider" ? 0 : "";
  }
  return row;
}

function isBlank(value: unknown): boolean {
  if (value === undefined || value === null) return true;
  if (typeof value === "string") return value.trim().length === 0;
  return false;
}

function rowSatisfiesRequiredFields(row: RepeaterRow, fields: SubField[]): boolean {
  return fields.every((f) => f.required === false || !isBlank(row[f.id]));
}

// Returns a map of questionId -> error message for every question that fails validation.
export function validateAnswers(answers: Answers): Record<string, string> {
  const errors: Record<string, string> = {};

  for (const q of QUESTIONS) {
    if (!q.required) continue;
    const value = answers[q.id];

    if (q.type === "repeater") {
      const rows = Array.isArray(value) ? (value as RepeaterRow[]) : [];
      if (rows.length === 0) {
        errors[q.id] = "Add at least one entry.";
        continue;
      }
      const fields = q.fields ?? [];
      const incomplete = rows.some((row) => !rowSatisfiesRequiredFields(row, fields));
      if (incomplete) {
        errors[q.id] = "Fill in every required field for each entry.";
      }
      continue;
    }

    if (isBlank(value)) {
      errors[q.id] = "This field is required.";
    }
  }

  return errors;
}

export function computeProgress(answers: Answers): number {
  const required = QUESTIONS.filter((q) => q.required);
  if (required.length === 0) return 100;
  const errors = validateAnswers(answers);
  const satisfied = required.filter((q) => !errors[q.id]).length;
  return Math.round((satisfied / required.length) * 100);
}
