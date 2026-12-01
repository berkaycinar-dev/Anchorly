import createOptimisticStore from "./createOptimisticStore";

const PROJECTS_PATH = "/projects";

// The project fields the server stores; the rest stay on this device.
const SERVER_FIELDS = ["name", "color"];

function pickServerFields(changes) {
  return Object.fromEntries(
    SERVER_FIELDS.filter((field) => Object.hasOwn(changes, field)).map(
      (field) => [field, changes[field]],
    ),
  );
}

function overlay(projects, serverProject) {
  return projects.map((project) =>
    project.id === serverProject.id
      ? { ...project, ...serverProject }
      : project,
  );
}

export default function createApiProjectsRepository({ client }) {
  const store = createOptimisticStore({
    initialState: [],
    load: () => client.request("GET", PROJECTS_PATH),
  });

  function findProject(id) {
    return store.getSnapshot().find((project) => project.id === id) ?? null;
  }

  function create(project) {
    return store
      .mutate({
        apply: (projects) => [...projects, project],
        send: () =>
          client.request("POST", PROJECTS_PATH, {
            body: { id: project.id, ...pickServerFields(project) },
          }),
        settle: overlay,
      })
      .then(() => findProject(project.id));
  }

  function update(id, changes) {
    if (!findProject(id)) {
      return Promise.resolve(null);
    }

    const serverChanges = pickServerFields(changes);
    const sendsChanges = Object.keys(serverChanges).length > 0;

    return store
      .mutate({
        apply: (projects) =>
          projects.map((project) =>
            project.id === id ? { ...project, ...changes, id } : project,
          ),
        send: sendsChanges
          ? () =>
              client.request("PATCH", `${PROJECTS_PATH}/${id}`, {
                body: serverChanges,
              })
          : undefined,
        settle: overlay,
      })
      .then(() => findProject(id));
  }

  function remove(id) {
    if (!findProject(id)) {
      return Promise.resolve();
    }

    return store.mutate({
      apply: (projects) => projects.filter((project) => project.id !== id),
      send: () => client.request("DELETE", `${PROJECTS_PATH}/${id}`),
    });
  }

  return {
    getStatus: store.getStatus,
    getSnapshot: store.getSnapshot,
    subscribe: store.subscribe,
    start: store.start,
    refresh: store.refresh,
    create,
    update,
    remove,
  };
}
