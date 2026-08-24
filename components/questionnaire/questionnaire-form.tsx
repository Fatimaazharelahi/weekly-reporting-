"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { SECTIONS, questionsBySection } from "@/lib/questions";
import { Answers, computeProgress, emptyAnswers, validateAnswers } from "@/lib/answers";
import { weekRangeLabel } from "@/lib/week";
import { QuestionField } from "./question-field";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface Draft {
  author: string;
  answers: Answers;
}

function draftKey(week: string): string {
  return `weekly-report:draft:${week}`;
}

function loadDraft(week: string): Draft | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(draftKey(week));
    return raw ? (JSON.parse(raw) as Draft) : null;
  } catch {
    return null;
  }
}

function saveDraft(week: string, draft: Draft): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(draftKey(week), JSON.stringify(draft));
  } catch {
    // Best-effort only: private browsing / quota errors should not break the form.
  }
}

export interface SubmitResult {
  ok: boolean;
  error?: string;
}

export interface ExistingSubmission {
  author: string;
  answers: Answers;
}

export interface QuestionnaireFormProps {
  week: string;
  teamMembers: string[];
  existingSubmissions: ExistingSubmission[];
  onSubmit: (payload: { week: string; author: string; answers: Answers }) => Promise<SubmitResult>;
}

export function QuestionnaireForm({
  week,
  teamMembers,
  existingSubmissions,
  onSubmit,
}: QuestionnaireFormProps) {
  const router = useRouter();
  const [author, setAuthor] = useState("");
  const [answers, setAnswers] = useState<Answers>(() => emptyAnswers());
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [lastSavedAt, setLastSavedAt] = useState<number | null>(null);
  const [isPending, startTransition] = useTransition();
  const hasLoadedDraft = useRef(false);
  const loadedAuthor = useRef<string | null>(null);

  const existingByAuthor = useMemo(() => {
    const map = new Map<string, Answers>();
    for (const submission of existingSubmissions) {
      map.set(submission.author, submission.answers);
    }
    return map;
  }, [existingSubmissions]);

  useEffect(() => {
    // localStorage only exists on the client, so the draft can't be read during
    // the server render — it must be applied after mount, which necessarily means
    // a one-time setState here rather than during render.
    const draft = loadDraft(week);
    if (draft?.author) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setAuthor(draft.author);
      setAnswers({ ...emptyAnswers(), ...draft.answers });
      loadedAuthor.current = draft.author;
    }
    hasLoadedDraft.current = true;
  }, [week]);

  useEffect(() => {
    // Switching "who are you" to someone with no local draft should pull up
    // whatever they already submitted for this week, so re-opening the form
    // on a new device (or after /thanks) continues instead of starting blank.
    if (!author || author === loadedAuthor.current) return;
    const existing = existingByAuthor.get(author);
    setAnswers(existing ? { ...emptyAnswers(), ...existing } : emptyAnswers());
    loadedAuthor.current = author;
  }, [author, existingByAuthor]);

  useEffect(() => {
    if (!hasLoadedDraft.current) return;
    const interval = setInterval(() => {
      saveDraft(week, { author, answers });
      setLastSavedAt(Date.now());
    }, 4000);
    return () => clearInterval(interval);
  }, [week, author, answers]);

  const progress = useMemo(() => computeProgress(answers), [answers]);

  function updateAnswer(id: string, value: Answers[string]) {
    setAnswers((prev) => ({ ...prev, [id]: value }));
  }

  function handleSubmit() {
    setSubmitError(null);

    if (!author) {
      setSubmitError("Please select who you are before submitting.");
      return;
    }

    const validationErrors = validateAnswers(answers);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      setSubmitError("Please fill in the required fields highlighted below.");
      return;
    }

    startTransition(async () => {
      const result = await onSubmit({ week, author, answers });
      if (!result.ok) {
        setSubmitError(result.error ?? "Something went wrong. Please try again.");
        return;
      }
      saveDraft(week, { author, answers });
      router.push(`/thanks?week=${week}&author=${encodeURIComponent(author)}`);
    });
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        handleSubmit();
      }}
      className="mx-auto flex w-full max-w-2xl flex-col gap-8 px-4 pb-24 pt-8 sm:px-6"
    >
      <header className="flex flex-col gap-3">
        <div>
          <p className="text-sm font-medium text-muted-foreground">{weekRangeLabel(week)}</p>
          <h1 className="text-2xl font-semibold tracking-tight">Weekly progress — {week}</h1>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="author-select">Who are you?</Label>
          <Select value={author} onValueChange={(value) => setAuthor(value ?? "")}>
            <SelectTrigger id="author-select" className="w-full sm:w-64">
              <SelectValue placeholder="Select your name" />
            </SelectTrigger>
            <SelectContent>
              {teamMembers.map((name) => (
                <SelectItem key={name} value={name}>
                  {name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-1.5 pt-1">
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>Progress</span>
            <span>{progress}%</span>
          </div>
          <Progress value={progress} />
          <p className="text-xs text-muted-foreground" aria-live="polite">
            {lastSavedAt ? "Draft saved on this device." : "Autosaving every few seconds…"}
          </p>
        </div>
      </header>

      {SECTIONS.map((section) => {
        const questions = questionsBySection(section.id);
        if (questions.length === 0) return null;
        return (
          <section key={section.id} className="flex flex-col gap-6">
            <h2 className="border-b pb-2 text-lg font-semibold">
              {section.id}. {section.title}
            </h2>
            {questions.map((question) => (
              <QuestionField
                key={question.id}
                question={question}
                value={answers[question.id]}
                error={errors[question.id]}
                onChange={(value) => updateAnswer(question.id, value)}
              />
            ))}
          </section>
        );
      })}

      {submitError && (
        <p role="alert" className="text-sm font-medium text-destructive">
          {submitError}
        </p>
      )}

      <Button type="submit" size="lg" disabled={isPending} className="self-start">
        {isPending ? "Submitting…" : "Submit"}
      </Button>
    </form>
  );
}
