"use server";

import { Answers } from "@/lib/answers";
import { isValidWeekString } from "@/lib/week";
import { upsertSubmission } from "@/lib/submissions";

export interface SubmitPayload {
  week: string;
  author: string;
  answers: Answers;
}

export interface SubmitResult {
  ok: boolean;
  error?: string;
}

export async function submitSubmission(payload: SubmitPayload): Promise<SubmitResult> {
  if (!isValidWeekString(payload.week)) {
    return { ok: false, error: "Invalid week." };
  }
  if (!payload.author) {
    return { ok: false, error: "Missing author." };
  }

  try {
    await upsertSubmission({
      week: payload.week,
      author: payload.author,
      answers: payload.answers,
      status: "submitted",
    });
  } catch (err) {
    console.error(err);
    return { ok: false, error: "Could not save your submission. Please try again." };
  }

  return { ok: true };
}
