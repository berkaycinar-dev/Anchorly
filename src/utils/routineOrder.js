// Puts the listed routines first, in the given order; routines left out keep
// their order after them. Same rule as POST /routines/reorder in the API.
export function applyRoutineOrder(routines, orderedIds) {
  const listed = orderedIds
    .map((id) => routines.find((routine) => routine.id === id))
    .filter(Boolean);
  const rest = routines.filter((routine) => !orderedIds.includes(routine.id));

  return [...listed, ...rest];
}

// The routine ids after moving one routine by offset (-1 up, 1 down), or
// null when it cannot move that way.
export function getMovedRoutineIds(routines, id, offset) {
  const ids = routines.map((routine) => routine.id);
  const from = ids.indexOf(id);
  const to = from + offset;

  if (from === -1 || to < 0 || to >= ids.length) {
    return null;
  }

  ids.splice(from, 1);
  ids.splice(to, 0, id);

  return ids;
}
