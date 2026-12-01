import { useEffect, useRef, useState } from "react";
import { Pencil } from "lucide-react";
import Icon from "../Icon";

// Matches the server's limit on project names.
export const PROJECT_NAME_MAX_LENGTH = 100;

function ProjectNameEditor({ name, onRename, t }) {
  const [draft, setDraft] = useState(null);
  const editButtonRef = useRef(null);
  const inputRef = useRef(null);
  const shouldRestoreFocusRef = useRef(false);
  const isEditing = draft !== null;

  useEffect(() => {
    if (isEditing) {
      inputRef.current?.focus();
      inputRef.current?.select();
    } else if (shouldRestoreFocusRef.current) {
      shouldRestoreFocusRef.current = false;
      editButtonRef.current?.focus();
    }
  }, [isEditing]);

  function finish({ save, restoreFocus }) {
    if (draft === null) {
      return;
    }

    const trimmed = draft.trim();

    if (save && trimmed !== "" && trimmed !== name) {
      onRename(trimmed);
    }

    shouldRestoreFocusRef.current = restoreFocus;
    setDraft(null);
  }

  if (isEditing) {
    return (
      <form
        className="project-name-form"
        onSubmit={(event) => {
          event.preventDefault();
          finish({ save: true, restoreFocus: true });
        }}
      >
        <input
          ref={inputRef}
          type="text"
          enterKeyHint="done"
          autoComplete="off"
          aria-label={t.projectNameLabel}
          maxLength={PROJECT_NAME_MAX_LENGTH}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              event.preventDefault();
              finish({ save: false, restoreFocus: true });
            }
          }}
          onBlur={() => finish({ save: true, restoreFocus: false })}
        />
      </form>
    );
  }

  return (
    <div className="project-name">
      <h2>{name}</h2>
      <button
        type="button"
        ref={editButtonRef}
        className="icon-button project-name-edit"
        aria-label={t.renameProjectAction(name)}
        title={t.renameProjectAction(name)}
        onClick={() => setDraft(name)}
      >
        <Icon icon={Pencil} size="md" />
      </button>
    </div>
  );
}

export default ProjectNameEditor;
