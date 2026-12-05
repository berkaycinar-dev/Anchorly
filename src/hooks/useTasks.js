import { useCallback } from "react";
import useRepositorySnapshot from "../data/useRepositorySnapshot";
import { createId } from "../lib/id";
import {
  generateRepeatOccurrences,
  getReorderedActiveTaskIds,
  getSeriesStopChanges,
} from "../utils/taskHelpers";

export default function useTasks(today) {
  const [tasks, repository] = useRepositorySnapshot("tasks");

  const updateTask = useCallback(
    (taskId, updater) => {
      const task = repository
        .getSnapshot()
        .find((currentTask) => currentTask.id === taskId);

      if (!task) {
        return;
      }

      repository.update(taskId, updater(task));
    },
    [repository],
  );

  function addTask(taskData) {
    const newTask = {
      id: createId(),
      category: "Work",
      date: "",
      completed: false,
      projectId: null,
      description: "",
      steps: [],
      completedAt: null,
      order: Date.now(),
      repeat: "none",
      repeatGroupId: null,
      attachments: [],
      important: false,
      dueTime: "",
      createdAt: today,
      ...taskData,
    };

    if (newTask.repeat !== "none" && newTask.date && !newTask.repeatGroupId) {
      newTask.repeatGroupId = createId();
    }

    repository.create(newTask);

    const occurrences = generateRepeatOccurrences(
      newTask,
      repository.getSnapshot(),
      today,
    );

    if (occurrences.length > 0) {
      repository.createMany(occurrences);
    }
  }

  const toggleTask = useCallback(
    (id) => {
      updateTask(id, (task) => {
        const isNowCompleted = !task.completed;

        return {
          ...task,
          completed: isNowCompleted,
          completedAt: isNowCompleted ? task.date || today : null,
        };
      });
    },
    [updateTask, today],
  );

  const moveTaskToColumn = useCallback(
    (id, column) => {
      updateTask(id, (task) => {
        if (column === "done") {
          if (task.completed) {
            return task;
          }

          return {
            ...task,
            completed: true,
            completedAt: task.date || today,
          };
        }

        return {
          ...task,
          completed: false,
          completedAt: null,
          boardStatus: column,
        };
      });
    },
    [updateTask, today],
  );

  const deleteTask = useCallback(
    (id) => {
      repository.remove(id);
    },
    [repository],
  );

  function updateTaskTitle(taskId, newTitle) {
    updateTask(taskId, (task) => ({ ...task, title: newTitle }));
  }

  function updateTaskDescription(taskId, newDescription) {
    updateTask(taskId, (task) => ({ ...task, description: newDescription }));
  }

  function updateTaskDate(taskId, newDate) {
    updateTask(taskId, (task) => {
      if (newDate === "") {
        return { ...task, date: "", repeat: "none", repeatGroupId: null };
      }

      return { ...task, date: newDate };
    });
  }

  function toggleTaskImportant(taskId) {
    updateTask(taskId, (task) => ({ ...task, important: !task.important }));
  }

  function updateTaskCategory(taskId, newCategory) {
    updateTask(taskId, (task) => ({ ...task, category: newCategory }));
  }

  function updateTaskTime(taskId, newTime) {
    updateTask(taskId, (task) => ({ ...task, dueTime: newTime }));
  }

  function addTaskStep(taskId, stepText) {
    if (stepText.trim() === "") {
      return;
    }

    const newStep = { id: createId(), text: stepText, done: false };

    updateTask(taskId, (task) => ({
      ...task,
      steps: [...task.steps, newStep],
    }));
  }

  function toggleTaskStep(taskId, stepId) {
    updateTask(taskId, (task) => ({
      ...task,
      steps: task.steps.map((step) =>
        step.id === stepId ? { ...step, done: !step.done } : step,
      ),
    }));
  }

  function deleteTaskStep(taskId, stepId) {
    updateTask(taskId, (task) => ({
      ...task,
      steps: task.steps.filter((step) => step.id !== stepId),
    }));
  }

  function addTaskAttachment(taskId, attachment) {
    updateTask(taskId, (task) => ({
      ...task,
      attachments: [...task.attachments, attachment],
    }));
  }

  function deleteTaskAttachment(taskId, attachmentId) {
    updateTask(taskId, (task) => ({
      ...task,
      attachments: task.attachments.filter(
        (attachment) => attachment.id !== attachmentId,
      ),
    }));
  }

  // Ends a repeating series on endDate: unfinished copies after it go away,
  // and every copy that stays stops repeating so no copies are added again.
  const stopSeries = useCallback(
    (repeatGroupId, endDate) => {
      const { removeIds, updates } = getSeriesStopChanges(
        repository.getSnapshot(),
        repeatGroupId,
        endDate,
      );

      if (removeIds.length > 0) {
        repository.removeMany(removeIds);
      }

      if (updates.length > 0) {
        repository.updateMany(updates);
      }
    },
    [repository],
  );

  function updateTaskRepeat(taskId, newRepeat) {
    const currentTasks = repository.getSnapshot();
    const targetTask = currentTasks.find((task) => task.id === taskId);

    if (!targetTask) {
      return;
    }

    const oldGroupId = targetTask.repeatGroupId;
    const staleFutureIds = currentTasks
      .filter(
        (task) =>
          oldGroupId &&
          task.repeatGroupId === oldGroupId &&
          task.id !== taskId &&
          task.date > targetTask.date,
      )
      .map((task) => task.id);

    if (staleFutureIds.length > 0) {
      repository.removeMany(staleFutureIds);
    }

    if (oldGroupId) {
      // The earlier copies stay in the old series; without this the app
      // would top that series up again from its latest copy.
      stopSeries(oldGroupId, targetTask.date);
    }

    if (newRepeat === "none") {
      repository.update(taskId, { repeat: "none", repeatGroupId: null });
      return;
    }

    repository.update(taskId, {
      repeat: newRepeat,
      repeatGroupId: createId(),
    });

    const updatedTasks = repository.getSnapshot();
    const updatedTask = updatedTasks.find((task) => task.id === taskId);
    const newOccurrences = generateRepeatOccurrences(
      updatedTask,
      updatedTasks,
      today,
    );

    if (newOccurrences.length > 0) {
      repository.createMany(newOccurrences);
    }
  }

  const reorderTasks = useCallback(
    (draggedId, targetId) => {
      if (draggedId === targetId) {
        return;
      }

      const orderedIds = getReorderedActiveTaskIds(
        repository.getSnapshot(),
        draggedId,
        targetId,
      );

      if (orderedIds) {
        repository.reorder(orderedIds);
      }
    },
    [repository],
  );

  function assignTaskToProject(taskId, projectId) {
    updateTask(taskId, (task) => ({ ...task, projectId }));
  }

  function clearProjectFromTasks(projectId) {
    const updates = repository
      .getSnapshot()
      .filter((task) => task.projectId === projectId)
      .map((task) => ({ id: task.id, patch: { projectId: null } }));

    if (updates.length > 0) {
      repository.updateMany(updates);
    }
  }

  return {
    tasks,
    addTask,
    toggleTask,
    moveTaskToColumn,
    deleteTask,
    updateTaskTitle,
    updateTaskDescription,
    updateTaskDate,
    updateTaskRepeat,
    stopSeries,
    toggleTaskImportant,
    updateTaskTime,
    updateTaskCategory,
    addTaskStep,
    toggleTaskStep,
    deleteTaskStep,
    addTaskAttachment,
    deleteTaskAttachment,
    reorderTasks,
    assignTaskToProject,
    clearProjectFromTasks,
  };
}
