export function createProjectStore({namespace="guest:"+crypto.randomUUID(),isCurrent=()=>true}={}){
  if(typeof namespace!=="string"||!namespace)throw new TypeError("Explicit workspace namespace required.");
  const DB_NAME="adigunsps-local.v2."+encodeURIComponent(namespace);

const DB_VERSION = 1;


function db() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains("projects")) database.createObjectStore("projects", { keyPath: "id" });
      if (!database.objectStoreNames.contains("snapshots")) database.createObjectStore("snapshots", { keyPath: "id" });
    };
    request.onsuccess = () => {if(!isCurrent()){request.result.close();reject(new Error("Account workspace changed."));return;}resolve(request.result);};
    request.onerror = () => reject(request.error);
  });
}

async function runTransaction(names, mode, action) {
  const database = await db();
  if(!isCurrent()){database.close();throw new Error("Account workspace changed.");}
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(names, mode);
    let result, failure;
    transaction.oncomplete = () => { database.close(); if(!isCurrent())reject(new Error("Account workspace changed."));else resolve(result); };
    transaction.onabort = () => {
      database.close();
      reject(failure || transaction.error || new Error("Project storage transaction aborted."));
    };
    const abort = (error) => { failure = error; transaction.abort(); };
    try {
      action(transaction, (value) => { result = value; }, abort);
    } catch (error) {
      abort(error);
    }
  });
}

function requestStore(name, mode, action) {
  return runTransaction(name, mode, (transaction, setResult) => {
    const request = action(transaction.objectStore(name));
    request.onsuccess = () => setResult(request.result);
  });
}

function projectVersions(snapshots, id) {
  return snapshots.filter((item) => item.projectId === id || item.id === id)
    .sort((a, b) => (b.revision ?? 0) - (a.revision ?? 0) || b.savedAt - a.savedAt);
}

function putProjectRevision(transaction, project, abort, change = { kind:"save" }) {
  const { id, updatedAt } = project;
  const snapshot = { id:`${id}:${updatedAt}:${crypto.randomUUID()}`, projectId:id, savedAt:updatedAt, project, change };
  transaction.objectStore("projects").put(project);
  const snapshots = transaction.objectStore("snapshots");
  const previous = snapshots.getAll();
  previous.onsuccess = () => {
    try {
      const versions = projectVersions(previous.result, id);
      snapshots.put({ ...snapshot, revision:(versions[0]?.revision ?? 0) + 1 });
      for (const item of versions.slice(24)) snapshots.delete(item.id);
    } catch (error) {
      abort(error);
    }
  };
}

const store = {
  all: () => requestStore("projects", "readonly", (s) => s.getAll()),
  get: (id) => requestStore("projects", "readonly", (s) => s.get(id)),
  open: (id, prepareProject) => runTransaction(["projects"], "readwrite", (transaction, setResult, abort) => {
    const projects = transaction.objectStore("projects"), request = projects.get(id);
    request.onsuccess = () => {
      if (!request.result) return;
      try {
        const opened = { ...request.result, lastOpenedAt:Date.now() };
        prepareProject?.(opened);
        projects.put(opened);
        setResult(opened);
      } catch (error) {
        abort(error);
      }
    };
  }),
  save: async (project) => {
    const updatedAt = Date.now();
    const savedProject = structuredClone({ ...project, updatedAt });
    await runTransaction(["projects", "snapshots"], "readwrite", (transaction, _, abort) => {
      putProjectRevision(transaction, savedProject, abort);
    });
    project.updatedAt = updatedAt;
    return project;
  },
  update: (id, apply) => runTransaction(["projects", "snapshots"], "readwrite", (transaction, setResult, abort) => {
    const request = transaction.objectStore("projects").get(id);
    request.onsuccess = () => {
      const project = request.result;
      if (!project) return;
      try {
        apply(project);
        project.updatedAt = Date.now();
        putProjectRevision(transaction, project, abort, { kind:"properties" });
        setResult(project);
      } catch (error) {
        abort(error);
      }
    };
  }),
  restore: (id, snapshotId, { copySuffix = "" } = {}) => runTransaction(["projects", "snapshots"], "readwrite", (transaction, setResult, abort) => {
    const current = transaction.objectStore("projects").get(id);
    current.onsuccess = () => {
      if (!current.result) return;
      const selected = transaction.objectStore("snapshots").get(snapshotId);
      selected.onsuccess = () => {
        const version = selected.result;
        if (!version || (version.projectId !== id && version.id !== id) || version.project?.id !== id) return;
        try {
          const now = Date.now();
          const restored = { ...version.project, lastOpenedAt:now, updatedAt:now };
          if (copySuffix) {
            restored.id = crypto.randomUUID();
            restored.name = `${restored.name} (${copySuffix})`;
          }
          putProjectRevision(transaction, restored, abort, {
            kind:copySuffix ? "copy" : "restore",
            source:{ revision:version.revision, savedAt:version.savedAt, projectName:version.project.name }
          });
          setResult(restored);
        } catch (error) {
          abort(error);
        }
      };
    };
  }),
  remove: (id) => runTransaction(["projects", "snapshots"], "readwrite", (transaction) => {
    transaction.objectStore("projects").delete(id);
    const snapshots = transaction.objectStore("snapshots");
    const previous = snapshots.getAll();
    previous.onsuccess = () => {
      for (const item of projectVersions(previous.result, id)) snapshots.delete(item.id);
    };
  }),
  history: async (id) => projectVersions(await requestStore("snapshots", "readonly", (s) => s.getAll()), id),
  recover: async (id) => (await store.history(id))[0] || null,
};

return store;
}
// Unassigned legacy adigunsps-local is never opened or silently adopted.
export let store=createProjectStore();
export function selectProjectStoreWorkspace(options){store=createProjectStore(options);return store;}
