// Projects without a picked color get one of these from their id. The list
// must not change, or every such project would switch color.
const AUTO_COLOR_KEYS = [
  "work",
  "growth",
  "health",
  "personal",
  "project",
  "other",
];

export const PROJECT_COLOR_KEYS = [
  ...AUTO_COLOR_KEYS,
  "red",
  "pink",
  "yellow",
  "indigo",
];

export const BOARD_DONE_LIMIT = 3;

export function getProjectColorKey(projectId) {
  let hash = 0;

  for (const character of String(projectId)) {
    hash = (hash * 31 + character.charCodeAt(0)) >>> 0;
  }

  return AUTO_COLOR_KEYS[hash % AUTO_COLOR_KEYS.length];
}

// A color the user picked wins; projects without one keep their id-based color.
export function getProjectColor(project) {
  return PROJECT_COLOR_KEYS.includes(project.color)
    ? project.color
    : getProjectColorKey(project.id);
}

export function getProjectInitial(name) {
  const trimmed = name.trim();

  if (trimmed === "") {
    return "?";
  }

  return Array.from(trimmed)[0].toLocaleUpperCase();
}

export function getTaskColumn(task) {
  if (task.completed) {
    return "done";
  }

  if (task.boardStatus === "doing" || task.boardStatus === "todo") {
    return task.boardStatus;
  }

  return task.steps.some((step) => step.done) ? "doing" : "todo";
}

export function groupTasksByColumn(tasks) {
  const columns = { todo: [], doing: [], done: [] };

  [...tasks]
    .sort((a, b) => a.order - b.order)
    .forEach((task) => {
      columns[getTaskColumn(task)].push(task);
    });

  return columns;
}

export function getProjectProgress(tasks) {
  const done = tasks.filter((task) => task.completed).length;
  const total = tasks.length;

  return { done, total, ratio: total === 0 ? 0 : done / total };
}

export function getStepProgress(task) {
  return {
    done: task.steps.filter((step) => step.done).length,
    total: task.steps.length,
  };
}

export function getOpenTaskCount(tasks, projectId) {
  return tasks.filter((task) => task.projectId === projectId && !task.completed)
    .length;
}

export function filterTasksByCategory(tasks, category) {
  if (category === "all") {
    return tasks;
  }

  return tasks.filter((task) => task.category === category);
}

export function splitProjects(projects) {
  return {
    active: projects.filter((project) => !project.archived),
    archived: projects.filter((project) => project.archived),
  };
}
