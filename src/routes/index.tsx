import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Building2, Boxes, ChevronRight, Server } from "lucide-react";
import { AppSidebar } from "@/components/AppSidebar";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Справочники организации — НОРМ" },
      {
        name: "description",
        content:
          "Управление справочниками компании: орг. структура, процессы и ИТ-системы с историей изменений.",
      },
      { property: "og:title", content: "Справочники организации — НОРМ" },
      {
        property: "og:description",
        content: "Самостоятельное управление справочниками компании с полной историей изменений.",
      },
    ],
  }),
  component: Index,
});

const ITEMS = [
  {
    to: "/directory/org" as const,
    icon: Building2,
    title: "Орг. структура",
    subtitle: "Иерархия подразделений и служб организации",
  },
  {
    to: "/directory/processes" as const,
    icon: Boxes,
    title: "Процессы",
    subtitle: "Иерархическая структура бизнес-процессов",
  },
  {
    to: "/directory/it-systems" as const,
    icon: Server,
    title: "ИТ-системы",
    subtitle: "Линейный список информационных систем",
  },
];

function Index() {
  return (
    <div className="flex min-h-screen bg-background">
      <AppSidebar />
      <main className="min-w-0 flex-1 px-5 py-8 sm:px-10">
        <span className="inline-flex items-center gap-2 text-sm text-muted-foreground">
          <ArrowLeft className="size-4" />
          Назад
        </span>
        <h1 className="mt-5 text-3xl font-bold tracking-tight">Справочники</h1>

        <div className="mt-6 flex max-w-4xl flex-col gap-4">
          {ITEMS.map(({ to, icon: Icon, title, subtitle }) => (
            <Link
              key={to}
              to={to}
              className="flex items-center gap-4 rounded-2xl border border-border bg-card px-5 py-4 shadow-sm transition-colors hover:bg-accent/30"
            >
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                <Icon className="size-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{title}</span>
                <span className="block truncate text-sm text-muted-foreground">{subtitle}</span>
              </span>
              <ChevronRight className="size-5 shrink-0 text-muted-foreground" />
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
}
