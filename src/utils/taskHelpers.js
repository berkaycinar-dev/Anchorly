import { REPEAT_HORIZON_DAYS } from "../constants/initialData";
import { createOccurrenceId } from "../lib/id";
import {
  addDaysToDateString,
  getLocalDateString,
  getNextRepeatDate,
} from "./dateHelpers";

function getOccurrenceOrder(dateString) {
  const [year, month, day] = dateString.split("-").map(Number);

  return Date.UTC(year, month - 1, day);
}

export function generateRepeatOccurrences(
  baseTask,
  existingTasks,
  today = getLocalDateString(),
) {
  if (baseTask.repeat === "none" || !baseTask.date || !baseTask.repeatGroupId) {
    return [];
  }

  const horizonDate = addDaysToDateString(today, REPEAT_HORIZON_DAYS);

  const existingDatesInGroup = new Set(
    existingTasks
      .filter((task) => task.repeatGroupId === baseTask.repeatGroupId)
      .map((task) => task.date),
  );

  const newOccurrences = [];
  let nextDate = getNextRepeatDate(baseTask.date, baseTask.repeat);
  let safetyCounter = 0;

  while (nextDate <= horizonDate && safetyCounter < 400) {
    if (!existingDatesInGroup.has(nextDate)) {
      newOccurrences.push({
        ...baseTask,
        id: createOccurrenceId(baseTask.repeatGroupId, nextDate),
        date: nextDate,
        completed: false,
        completedAt: null,
        order: getOccurrenceOrder(nextDate),
        steps: baseTask.steps.map((step) => ({ ...step, done: false })),
        attachments: [],
      });

      existingDatesInGroup.add(nextDate);
    }

    nextDate = getNextRepeatDate(nextDate, baseTask.repeat);
    safetyCounter++;
  }

  return newOccurrences;
}

// What stopping a series on endDate changes: the unfinished copies after it
// are removed and every other copy gets repeat "none", so addFutureOccurrences
// finds nothing to top up. The copies keep repeatGroupId and stay in the
// archive. Same rule as POST /tasks/series/{repeatGroupId}/stop in the API.
export function getSeriesStopChanges(tasks, repeatGroupId, endDate) {
  const removeIds = [];
  const updates = [];

  tasks.forEach((task) => {
    if (!repeatGroupId || task.repeatGroupId !== repeatGroupId) {
      return;
    }

    if (!task.completed && task.date > endDate) {
      removeIds.push(task.id);
    } else if (task.repeat !== "none") {
      updates.push({ id: task.id, patch: { repeat: "none" } });
    }
  });

  return { removeIds, updates };
}

export function isTaskOverdue(task, today) {
  return !task.completed && Boolean(task.date) && task.date < today;
}

export function isTaskVisibleToday(task, today) {
  const isDateless = !task.date;
  const isTodayDated = task.date === today;
  const belongsToProject = Boolean(task.projectId);

  const belongsToToday = isTodayDated || (isDateless && !belongsToProject);

  if (!belongsToToday) {
    return false;
  }

  if (task.completed && task.completedAt !== today) {
    return false;
  }

  return true;
}

export function getReorderedActiveTaskIds(tasks, draggedId, targetId) {
  const activeIds = tasks
    .filter((task) => !task.completed)
    .sort((a, b) => a.order - b.order)
    .map((task) => task.id);

  const draggedIndex = activeIds.indexOf(draggedId);
  const targetIndex = activeIds.indexOf(targetId);

  if (draggedIndex === -1 || targetIndex === -1) {
    return null;
  }

  const reorderedIds = [...activeIds];
  reorderedIds.splice(draggedIndex, 1);
  reorderedIds.splice(targetIndex, 0, draggedId);

  return reorderedIds;
}

export function applyTaskOrder(tasks, orderedIds) {
  const orderById = new Map(orderedIds.map((id, index) => [id, index]));

  return tasks.map((task) =>
    orderById.has(task.id) ? { ...task, order: orderById.get(task.id) } : task,
  );
}

export function addFutureOccurrences(tasks, today = getLocalDateString()) {
  const latestByGroup = {};

  tasks.forEach((task) => {
    if (task.repeat !== "none" && task.repeatGroupId && task.date) {
      const current = latestByGroup[task.repeatGroupId];

      if (!current || task.date > current.date) {
        latestByGroup[task.repeatGroupId] = task;
      }
    }
  });

  let allNewOccurrences = [];

  Object.values(latestByGroup).forEach((latestTask) => {
    const occurrences = generateRepeatOccurrences(
      latestTask,
      [...tasks, ...allNewOccurrences],
      today,
    );

    allNewOccurrences = [...allNewOccurrences, ...occurrences];
  });

  return [...tasks, ...allNewOccurrences];
}
