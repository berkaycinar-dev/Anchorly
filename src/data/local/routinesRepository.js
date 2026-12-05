import { initialRoutines } from "../../constants/initialData";
import {
  getRoutineIdFromKey,
  getRoutineKeyForDate,
  parseLocalDate,
} from "../../utils/dateHelpers";
import { applyRoutineOrder } from "../../utils/routineOrder";
import combineLocalStores from "./combineLocalStores";
import createLocalStore from "./createLocalStore";

export default function createLocalRoutinesRepository() {
  const routinesStore = createLocalStore("routines", initialRoutines);
  const checksStore = createLocalStore("routineChecks", {});
  const combined = combineLocalStores({
    routines: routinesStore,
    checks: checksStore,
  });

  function start() {
    combined.persistInitialState();
    return Promise.resolve();
  }

  function create(routine) {
    routinesStore.set((currentRoutines) => [...currentRoutines, routine]);
    return Promise.resolve(routine);
  }

  function update(id, patch) {
    routinesStore.set((currentRoutines) =>
      currentRoutines.map((routine) =>
        routine.id === id ? { ...routine, ...patch } : routine,
      ),
    );
    return Promise.resolve(
      routinesStore.getSnapshot().find((routine) => routine.id === id) ?? null,
    );
  }

  function reorder(orderedIds) {
    routinesStore.set((currentRoutines) =>
      applyRoutineOrder(currentRoutines, orderedIds),
    );
    return Promise.resolve();
  }

  function remove(id) {
    routinesStore.set((currentRoutines) =>
      currentRoutines.filter((routine) => routine.id !== id),
    );
    checksStore.set((currentChecks) =>
      Object.fromEntries(
        Object.entries(currentChecks).filter(
          ([key]) => getRoutineIdFromKey(key) !== id,
        ),
      ),
    );
    return Promise.resolve();
  }

  function setCheck(routineId, date, checked) {
    const key = getRoutineKeyForDate(routineId, parseLocalDate(date));

    checksStore.set((currentChecks) => ({ ...currentChecks, [key]: checked }));
    return Promise.resolve();
  }

  return {
    getStatus: () => "ready",
    getSnapshot: combined.getSnapshot,
    subscribe: combined.subscribe,
    start,
    create,
    update,
    reorder,
    remove,
    setCheck,
  };
}
