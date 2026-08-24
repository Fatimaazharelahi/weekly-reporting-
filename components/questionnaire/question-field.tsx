"use client";

import { Question } from "@/lib/questions";
import { AnswerValue, RepeaterRow } from "@/lib/answers";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RepeaterField } from "./repeater-field";

export interface QuestionFieldProps {
  question: Question;
  value: AnswerValue;
  error?: string;
  onChange: (value: AnswerValue) => void;
}

export function QuestionField({ question, value, error, onChange }: QuestionFieldProps) {
  const inputId = `field-${question.id}`;

  if (question.type === "repeater") {
    return (
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 flex flex-col gap-0.5 text-left">
          <span className="text-sm font-medium">
            {question.label}
            {question.required && <span className="text-destructive"> *</span>}
          </span>
          {question.helpText && (
            <span className="text-xs text-muted-foreground">{question.helpText}</span>
          )}
        </legend>
        <RepeaterField
          questionId={question.id}
          itemLabel={question.itemLabel ?? "Entry"}
          fields={question.fields ?? []}
          rows={Array.isArray(value) ? (value as RepeaterRow[]) : []}
          onChange={onChange}
        />
        {error && (
          <p className="text-xs font-medium text-destructive" role="alert">
            {error}
          </p>
        )}
      </fieldset>
    );
  }

  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={inputId}>
        {question.label}
        {question.required && <span className="text-destructive"> *</span>}
      </Label>
      {question.helpText && <p className="text-xs text-muted-foreground">{question.helpText}</p>}

      {question.type === "shortText" && (
        <Input
          id={inputId}
          value={String(value ?? "")}
          aria-invalid={!!error}
          onChange={(e) => onChange(e.target.value)}
        />
      )}

      {question.type === "longText" && (
        <Textarea
          id={inputId}
          value={String(value ?? "")}
          aria-invalid={!!error}
          onChange={(e) => onChange(e.target.value)}
          rows={4}
        />
      )}

      {question.type === "number" && (
        <Input
          id={inputId}
          type="number"
          value={String(value ?? "")}
          aria-invalid={!!error}
          onChange={(e) => onChange(e.target.value)}
        />
      )}

      {question.type === "date" && (
        <Input
          id={inputId}
          type="date"
          value={String(value ?? "")}
          aria-invalid={!!error}
          onChange={(e) => onChange(e.target.value)}
        />
      )}

      {question.type === "select" && (
        <Select value={String(value ?? "")} onValueChange={(v) => onChange(v ?? "")}>
          <SelectTrigger id={inputId} className="w-full sm:w-64">
            <SelectValue placeholder="Select…" />
          </SelectTrigger>
          <SelectContent>
            {(question.options ?? []).map((option) => (
              <SelectItem key={option} value={option}>
                {option}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}

      {question.type === "slider" && (
        <div className="flex items-center gap-3">
          <Slider
            id={inputId}
            value={[Number(value ?? 0)]}
            min={0}
            max={100}
            step={5}
            onValueChange={(v) => onChange(Array.isArray(v) ? v[0] : v)}
            className="max-w-xs"
          />
          <span className="w-10 text-sm tabular-nums text-muted-foreground">
            {Number(value ?? 0)}%
          </span>
        </div>
      )}

      {error && (
        <p className="text-xs font-medium text-destructive" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
