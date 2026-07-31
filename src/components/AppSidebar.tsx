import { Link } from "@tanstack/react-router";
import {
  Activity,
  BarChart3,
  BookOpen,
  ChevronRight,
  Cpu,
  Home,
  Shield,
  Target,
  TriangleAlert,
  Boxes,
} from "lucide-react";

const NAV = [
  { label: "Главная", icon: Home },
  { label: "События", icon: Activity },
  { label: "Риски", icon: TriangleAlert },
  { label: "Меры", icon: Shield },
  { label: "Аналитика", icon: BarChart3 },
  { label: "AI мониторинг", icon: Cpu },
  { label: "Лимитная кампания", icon: Target },
];

export function AppSidebar() {
  return (
    <aside className="hidden w-64 shrink-0 flex-col border-r border-sidebar-border bg-sidebar px-4 py-6 lg:flex">
      <Link to="/" className="flex items-center gap-2.5 px-2">
        <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
          <Boxes className="size-5" />
        </span>
        <span className="text-lg font-bold tracking-tight">НОРМ</span>
      </Link>

      <div className="mt-6 flex items-center gap-2.5 rounded-xl px-2 py-2">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary text-muted-foreground">
          <Boxes className="size-4" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[11px] text-muted-foreground">Организация</p>
          <p className="truncate text-sm font-medium">ООО СК Пётр и уче…</p>
          <p className="mt-1 inline-block rounded-md bg-accent px-2 py-1 text-[11px] leading-tight text-accent-foreground">
            Тариф
            <br />
            Профессиональный
          </p>
        </div>
        <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
      </div>

      <nav className="mt-6 flex flex-col gap-1">
        {NAV.map(({ label, icon: Icon }) => (
          <button
            key={label}
            type="button"
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-sidebar-foreground transition-colors hover:bg-sidebar-accent/60"
          >
            <Icon className="size-4" />
            {label}
          </button>
        ))}
        <Link
          to="/"
          className="flex items-center gap-3 rounded-xl bg-sidebar-accent px-3 py-2.5 text-sm font-medium text-sidebar-accent-foreground"
        >
          <BookOpen className="size-4" />
          База знаний
        </Link>
      </nav>
    </aside>
  );
}
