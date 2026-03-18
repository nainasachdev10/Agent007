import Link from "next/link";
import { notFound } from "next/navigation";
import { TEMPLATES, CATEGORIES } from "@/lib/templates";
import { TEMPLATE_ICONS } from "@/lib/icons";
import TaskForm from "@/components/TaskForm";
import { ArrowLeft } from "lucide-react";

export function generateStaticParams() {
  return TEMPLATES.map((t) => ({ id: t.id }));
}

export default async function TaskPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const template = TEMPLATES.find((t) => t.id === id);
  if (!template) notFound();

  const category = CATEGORIES.find((c) => c.id === template.category);
  const TemplateIcon = TEMPLATE_ICONS[template.id];

  return (
    <div className="max-w-3xl mx-auto px-6 py-8 font-mono">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-[12px] text-muted-foreground mb-6">
        <Link href="/" className="hover:text-white transition-colors flex items-center gap-1">
          <ArrowLeft size={12} />
          home
        </Link>
        <span>/</span>
        {category && (
          <>
            <Link href={`/category/${category.id}`} className="hover:text-white transition-colors">
              {category.label.toLowerCase()}
            </Link>
            <span>/</span>
          </>
        )}
        <span className="text-white">{template.title.toLowerCase()}</span>
      </div>

      {/* Header */}
      <div className="flex items-start gap-4 mb-8">
        {TemplateIcon && (
          <div className="w-12 h-12 border border-border flex items-center justify-center flex-shrink-0">
            <TemplateIcon size={22} className="text-white" />
          </div>
        )}
        <div>
          <h1 className="text-lg font-semibold text-white tracking-tight">
            {template.title.toLowerCase()}
          </h1>
          <p className="text-[12px] text-muted-foreground mt-1">
            {template.description}
          </p>
          <div className="flex items-center gap-2 mt-2 text-[10px] text-muted-foreground">
            <div className="w-1.5 h-1.5 rounded-full bg-white" />
            {template.agents.map((a) => a.replace(".mdc", "")).join(" + ")}
          </div>
        </div>
      </div>

      {/* Form / Chat */}
      <div className="border border-border">
        <div className="border-b border-border px-5 py-3 flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-white/40" />
          <span className="text-[12px] text-white font-mono">brief your agents</span>
        </div>
        <div className="p-5">
          <TaskForm template={template} />
        </div>
      </div>
    </div>
  );
}
