import "server-only";
import { getSupabaseClient } from "./supabase";
import { Answers } from "./answers";
import { weekStartDateISO } from "./week";

export interface SubmissionRecord {
  author: string;
  answers: Answers;
  status: "draft" | "submitted";
  updatedAt: string;
}

export async function getSubmissionsForWeek(week: string): Promise<SubmissionRecord[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from("submissions")
    .select("author, answers, status, updated_at")
    .eq("week_start", weekStartDateISO(week));

  if (error) {
    throw new Error(`Failed to load submissions for ${week}: ${error.message}`);
  }

  return (data ?? []).map((row) => ({
    author: row.author,
    answers: row.answers as Answers,
    status: row.status,
    updatedAt: row.updated_at,
  }));
}

export interface UpsertSubmissionInput {
  week: string;
  author: string;
  answers: Answers;
  status: "draft" | "submitted";
}

export async function upsertSubmission(input: UpsertSubmissionInput): Promise<void> {
  const supabase = getSupabaseClient();
  const { error } = await supabase.from("submissions").upsert(
    {
      week_start: weekStartDateISO(input.week),
      author: input.author,
      answers: input.answers,
      status: input.status,
    },
    { onConflict: "week_start,author" }
  );

  if (error) {
    throw new Error(`Failed to save submission for ${input.week}/${input.author}: ${error.message}`);
  }
}
