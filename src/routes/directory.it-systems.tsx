import { createFileRoute } from "@tanstack/react-router";
import { DirectoryView } from "@/components/DirectoryView";

export const Route = createFileRoute("/directory/it-systems")({
  head: () => ({
    meta: [
      { title: "ИТ-системы — Справочники НОРМ" },
      {
        name: "description",
        content: "Линейный список информационных систем организации с историей изменений.",
      },
      { property: "og:title", content: "ИТ-системы — Справочники НОРМ" },
      {
        property: "og:description",
        content: "Управление списком ИТ-систем: добавление, архивация, история изменений.",
      },
    ],
  }),
  component: () => <DirectoryView dirKey="it-systems" />,
});
