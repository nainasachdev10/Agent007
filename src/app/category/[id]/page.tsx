import Link from "next/link";
import { notFound } from "next/navigation";
import { CATEGORIES, TEMPLATES } from "@/lib/templates";
import { CATEGORY_ICONS, TEMPLATE_ICONS } from "@/lib/icons";
import { ArrowLeft, ArrowRight } from "lucide-react";

export function generateStaticParams() {
  return CATEGORIES.map((cat) => ({ id: cat.id }));
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const category = CATEGORIES.find((c) => c.id === id);
  if (!category) notFound();

  const templates = TEMPLATES.filter((t) => t.category === id);
  const CategoryIcon = CATEGORY_ICONS[id];

  return (
    <div className="max-w-4xl mx-auto px-6 py-8 font-mono">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-[12px] text-muted-foreground hover:text-white transition-colors mb-6"
      >
        <ArrowLeft size={12} />
        back
      </Link>

      <div className="flex items-center gap-4 mb-8">
        {CategoryIcon && (
          <div className="w-12 h-12 border border-border flex items-center justify-center">
            <CategoryIcon size={22} className="text-white" />
          </div>
        )}
        <div>
          <h1 className="text-xl font-semibold text-white tracking-tight">
            {category.label.toLowerCase()}
          </h1>
          <p className="text-[12px] text-muted-foreground mt-0.5">
            {templates.length} agents available
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {templates.map((template) => {
          const TemplateIcon = TEMPLATE_ICONS[template.id];
          return (
            <Link
              key={template.id}
              href={`/task/${template.id}`}
              className="group border border-border p-5 hover:border-white/40 transition-all"
            >
              <div className="flex items-start gap-4">
                {TemplateIcon && (
                  <div className="w-10 h-10 border border-border flex items-center justify-center flex-shrink-0 group-hover:border-white/40 transition-colors">
                    <TemplateIcon size={18} className="text-muted-foreground group-hover:text-white transition-colors" />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <h3 className="text-[14px] font-semibold text-white">
                    {template.title.toLowerCase()}
                  </h3>
                  <p className="text-[12px] text-muted-foreground mt-1 leading-relaxed">
                    {template.description}
                  </p>
                  <div className="flex items-center justify-between mt-3">
                    <p className="text-[10px] text-muted-foreground opacity-50">
                      {template.agents.map((a) => a.replace(".mdc", "")).join(", ")}
                    </p>
                    <div className="flex items-center gap-1 text-[11px] text-white font-semibold opacity-0 group-hover:opacity-100 transition-opacity">
                      run <ArrowRight size={10} />
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
