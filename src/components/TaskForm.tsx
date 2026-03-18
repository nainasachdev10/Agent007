"use client";

import { useState } from "react";
import type { TaskTemplate, FormField } from "@/lib/templates";
import AgentChat from "./AgentChat";
import { Loader2 } from "lucide-react";

interface TaskFormProps {
  template: TaskTemplate;
}

function FormFieldInput({
  field,
  value,
  onChange,
}: {
  field: FormField;
  value: string | string[];
  onChange: (val: string | string[]) => void;
}) {
  const base =
    "w-full px-3 py-2.5 text-[13px] font-mono border border-border bg-black text-white placeholder:text-muted-foreground/50 focus:outline-none focus:border-white/40 transition-colors";

  switch (field.type) {
    case "textarea":
      return (
        <textarea
          value={value as string}
          onChange={(e) => onChange(e.target.value)}
          placeholder={field.placeholder}
          rows={2}
          className={`${base} resize-y`}
        />
      );
    case "number":
      return (
        <input
          type="number"
          value={value as string}
          onChange={(e) => onChange(e.target.value)}
          placeholder={field.placeholder}
          className={base}
        />
      );
    case "select":
      return (
        <select
          value={value as string}
          onChange={(e) => onChange(e.target.value)}
          className={base}
        >
          <option value="">select...</option>
          {field.options?.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      );
    case "multiselect": {
      const selected = (value as string[]) || [];
      return (
        <div className="flex flex-wrap gap-1.5">
          {field.options?.map((opt) => {
            const isSelected = selected.includes(opt.value);
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  if (isSelected) {
                    onChange(selected.filter((v) => v !== opt.value));
                  } else {
                    onChange([...selected, opt.value]);
                  }
                }}
                className={`px-3 py-1.5 text-[12px] font-mono border transition-colors ${
                  isSelected
                    ? "bg-white text-black border-white"
                    : "border-border text-muted-foreground hover:border-white/40 hover:text-white"
                }`}
              >
                {opt.label.toLowerCase()}
              </button>
            );
          })}
        </div>
      );
    }
    default:
      return (
        <input
          type="text"
          value={value as string}
          onChange={(e) => onChange(e.target.value)}
          placeholder={field.placeholder}
          className={base}
        />
      );
  }
}

export default function TaskForm({ template }: TaskFormProps) {
  const [formData, setFormData] = useState<Record<string, string | string[]>>(() => {
    const initial: Record<string, string | string[]> = {};
    template.fields.forEach((f) => {
      initial[f.id] = f.type === "multiselect" ? [] : "";
    });
    return initial;
  });
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [initialResponse, setInitialResponse] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const sessionRes = await fetch("/api/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ templateId: template.id, formData }),
      });
      const sessionData = await sessionRes.json();
      if (!sessionRes.ok) throw new Error(sessionData.error);

      const chatRes = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: sessionData.session.id,
          message: "__initial__",
        }),
      });
      const chatData = await chatRes.json();
      if (!chatRes.ok) throw new Error(chatData.error);

      setSessionId(sessionData.session.id);
      setInitialResponse(chatData.response);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const requiredFieldsFilled = template.fields
    .filter((f) => f.required)
    .every((f) => {
      const val = formData[f.id];
      if (Array.isArray(val)) return val.length > 0;
      return val && val.toString().trim() !== "";
    });

  if (sessionId && initialResponse) {
    return (
      <div className="h-[calc(100vh-12rem)]">
        <AgentChat
          sessionId={sessionId}
          initialAssistantMessage={initialResponse}
          agentNames={template.agents}
        />
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {template.fields.map((field) => (
        <div key={field.id}>
          <label className="block text-[12px] font-mono text-muted-foreground mb-1.5">
            {field.label.toLowerCase()}
            {field.required && <span className="text-white ml-0.5">*</span>}
          </label>
          {field.hint && (
            <p className="text-[11px] text-muted-foreground mb-1.5 opacity-50">{field.hint}</p>
          )}
          <FormFieldInput
            field={field}
            value={formData[field.id]}
            onChange={(val) => setFormData((prev) => ({ ...prev, [field.id]: val }))}
          />
        </div>
      ))}

      <button
        type="submit"
        disabled={loading || !requiredFieldsFilled}
        className="w-full py-3 px-4 text-[13px] font-mono text-black bg-white hover:bg-accent disabled:opacity-30 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
      >
        {loading ? (
          <>
            <Loader2 size={14} className="animate-spin" />
            initializing agents...
          </>
        ) : (
          "run agents"
        )}
      </button>

      {error && (
        <div className="p-3 border border-border text-[12px] font-mono">
          <span className="text-muted-foreground">error: </span>
          <span className="text-white">{error}</span>
        </div>
      )}
    </form>
  );
}
