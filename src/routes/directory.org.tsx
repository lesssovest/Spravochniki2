import { createFileRoute } from "@tanstack/react-router";
import { DirectoryView } from "@/components/DirectoryView";

export const Route = createFileRoute("/directory/org")({
  head: () => ({
    meta: [
      { title: "Орг. структура — Справочники НОРМ" },
      {
        name: "description",
        content: "Иерархия подразделений и служб организации с историей изменений справочника.",
      },
      { property: "og:title", content: "Орг. структура — Справочники НОРМ" },
      {
        property: "og:description",
        content: "Редактирование иерархии подразделений: добавление, архивация, уровни, история.",
      },
    ],
  }),
  component: () => <DirectoryView dirKey="org" />,
});
