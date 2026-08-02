export type DirNode = {
  id: string;
  name: string;
  active: boolean;
  children: DirNode[];
};

export type HistoryRow = {
  label: string;
  newValue: string;
  oldValue: string;
};

export type HistoryGroup = {
  title: string;
  rows: HistoryRow[];
};

export type HistoryAction =
  | "Добавить"
  | "Редактировать"
  | "Архивировать"
  | "Изменить уровень";

export type HistorySection = {
  action: HistoryAction;
  groups: HistoryGroup[];
};

export type HistoryEntry = {
  id: string;
  timestamp: string; // ISO
  user: string;
  sections: HistorySection[];
  /** @deprecated legacy shape kept for stored data migration */
  action?: HistoryAction;
  /** @deprecated legacy shape kept for stored data migration */
  groups?: HistoryGroup[];
};

export type DirectoryKey = "org" | "processes" | "it-systems";

export type DirectoryConfig = {
  key: DirectoryKey;
  title: string;
  subtitle: string;
  addRootLabel: string;
  namePlaceholder: string;
  searchPlaceholder: string;
  unitOne: string;
  unitMany: string;
  tree: boolean;
};

export const DIRECTORIES: Record<DirectoryKey, DirectoryConfig> = {
  org: {
    key: "org",
    title: "Орг. структура",
    subtitle: "Иерархия подразделений и служб организации",
    addRootLabel: "Добавить подразделение",
    namePlaceholder: "Название подразделения",
    searchPlaceholder: "Поиск по названию подразделения...",
    unitOne: "подразделение",
    unitMany: "подразделений",
    tree: true,
  },
  processes: {
    key: "processes",
    title: "Процессы",
    subtitle: "Иерархическая структура бизнес-процессов",
    addRootLabel: "Добавить корневой процесс",
    namePlaceholder: "Название процесса",
    searchPlaceholder: "Поиск по названию процесса...",
    unitOne: "процесс",
    unitMany: "процессов",
    tree: true,
  },
  "it-systems": {
    key: "it-systems",
    title: "ИТ-системы",
    subtitle: "Линейный список информационных систем",
    addRootLabel: "Добавить ИТ-систему",
    namePlaceholder: "Название системы",
    searchPlaceholder: "Поиск по названию системы...",
    unitOne: "система",
    unitMany: "систем",
    tree: false,
  },
};

export const CURRENT_USER = "Козак Александра Александровна";
