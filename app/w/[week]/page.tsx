import { notFound } from "next/navigation";
import { QuestionnaireForm } from "@/components/questionnaire/questionnaire-form";
import { isValidWeekString } from "@/lib/week";
import { getSubmissionsForWeek, type SubmissionRecord } from "@/lib/submissions";
import { submitSubmission } from "./actions";

function getTeamMembers(): string[] {
  const raw = process.env.TEAM_MEMBERS ?? "";
  return raw
    .split(",")
    .map((name) => name.trim())
    .filter(Boolean);
}

export default async function WeekFormPage({
  params,
}: {
  params: Promise<{ week: string }>;
}) {
  const { week } = await params;

  if (!isValidWeekString(week)) {
    notFound();
  }

  const teamMembers = getTeamMembers();

  let existingSubmissions: SubmissionRecord[] = [];
  let loadError: string | null = null;
  try {
    existingSubmissions = await getSubmissionsForWeek(week);
  } catch (err) {
    loadError = err instanceof Error ? err.message : "Could not load existing submissions.";
  }

  if (loadError) {
    return (
      <main className="mx-auto flex min-h-full w-full max-w-lg flex-1 flex-col items-center justify-center gap-3 px-4 text-center">
        <h1 className="text-xl font-semibold">Setup needed</h1>
        <p className="text-sm text-muted-foreground">{loadError}</p>
      </main>
    );
  }

  return (
    <main className="min-h-full">
      <QuestionnaireForm
        week={week}
        teamMembers={teamMembers}
        existingSubmissions={existingSubmissions}
        onSubmit={submitSubmission}
      />
    </main>
  );
}
