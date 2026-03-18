import Link from "next/link";
import { CATEGORIES, TEMPLATES } from "@/lib/templates";
import { CATEGORY_ICONS } from "@/lib/icons";
import OpenChat from "@/components/OpenChat";

export default function Dashboard() {
  return (
    <div className="flex flex-col h-screen font-mono">
      {/* Top — open chat */}
      <div className="flex-1 min-h-0 border-b border-border">
        <div className="h-full flex flex-col">
          <div className="px-6 pt-6 pb-3">
            <h1 className="text-xl font-semibold text-white tracking-tight">
              what do you need?
            </h1>
            <p className="text-[12px] text-muted-foreground mt-1">
              describe your goal. the system auto-routes to the right agents, gathers context, and produces the deliverable.
            </p>
          </div>
          <div className="flex-1 min-h-0 px-3 pb-1">
            <div className="h-full border border-border">
              <OpenChat />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom — browse categories */}
      <div className="px-6 py-5 overflow-y-auto">
        <div className="flex items-center gap-3 mb-4">
          <span className="text-[11px] text-muted-foreground uppercase tracking-[0.15em] font-mono">
            or browse agents
          </span>
          <div className="flex-1 border-t border-border" />
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-2">
          {CATEGORIES.map((cat) => {
            const count = TEMPLATES.filter((t) => t.category === cat.id).length;
            const Icon = CATEGORY_ICONS[cat.id];
            return (
              <Link
                key={cat.id}
                href={`/category/${cat.id}`}
                className="group border border-border p-3 hover:border-white/40 transition-all text-center"
              >
                {Icon && <Icon size={18} className="mx-auto text-muted-foreground group-hover:text-white transition-colors" />}
                <p className="text-[11px] text-white mt-2 font-mono">
                  {cat.label.toLowerCase()}
                </p>
                <p className="text-[10px] text-muted-foreground mt-0.5">
                  {count} agents
                </p>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
