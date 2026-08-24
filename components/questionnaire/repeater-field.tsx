"use client";

import { SubField } from "@/lib/questions";
import { RepeaterRow, emptyRow } from "@/lib/answers";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card } from "@/components/ui/card";

export interface RepeaterFieldProps {
  questionId: string;
  itemLabel: string;
  fields: SubField[];
  rows: RepeaterRow[];
  onChange: (rows: RepeaterRow[]) => void;
}

export function RepeaterField({ questionId, itemLabel, fields, rows, onChange }: RepeaterFieldProps) {
  function updateRow(index: number, fieldId: string, value: string | number) {
    const next = rows.map((row, i) => (i === index ? { ...row, [fieldId]: value } : row));
    onChange(next);
  }

  function addRow() {
    onChange([...rows, emptyRow(fields)]);
  }

  function removeRow(index: number) {
    onChange(rows.filter((_, i) => i !== index));
  }

  return (
    <div className="flex flex-col gap-3">
      {rows.map((row, index) => (
        <Card key={index} className="flex flex-col gap-3 p-4">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-muted-foreground">
              {itemLabel} {index + 1}
            </p>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => removeRow(index)}
              aria-label={`Remove ${itemLabel.toLowerCase()} ${index + 1}`}
            >
              Remove
            </Button>
          </div>
          {fields.map((field) => {
            const fieldInputId = `${questionId}-${index}-${field.id}`;
            return (
              <div key={field.id} className="flex flex-col gap-1.5">
                <Label htmlFor={fieldInputId}>
                  {field.label}
                  {field.required !== false && <span className="text-destructive"> *</span>}
                </Label>
                {field.type === "shortText" && (
                  <Input
                    id={fieldInputId}
                    value={String(row[field.id] ?? "")}
                    onChange={(e) => updateRow(index, field.id, e.target.value)}
                  />
                )}
                {field.type === "longText" && (
                  <Textarea
                    id={fieldInputId}
                    value={String(row[field.id] ?? "")}
                    onChange={(e) => updateRow(index, field.id, e.target.value)}
                  />
                )}
                {field.type === "select" && (
                  <Select
                    value={String(row[field.id] ?? "")}
                    onValueChange={(value) => updateRow(index, field.id, value ?? "")}
                  >
                    <SelectTrigger id={fieldInputId} className="w-full">
                      <SelectValue placeholder="Select…" />
                    </SelectTrigger>
                    <SelectContent>
                      {(field.options ?? []).map((option) => (
                        <SelectItem key={option} value={option}>
                          {option}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
                {field.type === "slider" && (
                  <div className="flex items-center gap-3">
                    <Slider
                      id={fieldInputId}
                      value={[Number(row[field.id] ?? 0)]}
                      min={0}
                      max={100}
                      step={5}
                      onValueChange={(value) =>
                        updateRow(index, field.id, Array.isArray(value) ? value[0] : value)
                      }
                      className="max-w-xs"
                    />
                    <span className="w-10 text-sm tabular-nums text-muted-foreground">
                      {Number(row[field.id] ?? 0)}%
                    </span>
                  </div>
                )}
                {field.type === "number" && (
                  <Input
                    id={fieldInputId}
                    type="number"
                    value={String(row[field.id] ?? "")}
                    onChange={(e) => updateRow(index, field.id, e.target.value)}
                  />
                )}
              </div>
            );
          })}
        </Card>
      ))}
      <Button type="button" variant="outline" onClick={addRow} className="self-start">
        + Add {itemLabel.toLowerCase()}
      </Button>
    </div>
  );
}
