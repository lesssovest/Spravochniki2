import { createFileRoute } from "@tanstack/react-router";
import { DirectoryView } from "@/components/DirectoryView";

export const Route = createFileRoute("/directory/processes")({
  head: () => ({
    meta: [
      { title: "Процессы — Справочники НОРМ" },
      {
        name: "description",
        content: "Иерархическая структура бизнес-процессов компании с историей изменений.",
      },
      { property: "og:title", content: "Процессы — Справочники НОРМ" },
      {
        property: "og:description",
        content: "Дерево бизнес-процессов: drag & drop, активация, редактирование, история.",
      },
    ],
  }),
  component: () => <DirectoryView dirKey="processes" />,
});
