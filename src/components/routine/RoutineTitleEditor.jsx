import { useRef, useState } from "react";

// Inline field for renaming a routine: Enter or leaving the field saves,
// Escape cancels.
export default function RoutineTitleEditor({ title, onSave, onCancel, t }) {
  const [value, setValue] = useState(title);
  // Some browsers blur the field when it is removed; that must not save
  // again after Enter or save after Escape.
  const isDoneRef = useRef(false);

  function finish(action) {
    if (isDoneRef.current) {
      return;
    }

    isDoneRef.current = true;
    action();
  }

  function save() {
    finish(() => onSave(value));
  }

  return (
    <input
      type="text"
      className="routine-title-input"
      aria-label={t.routineTitleInputLabel(title)}
      value={value}
      maxLength={100}
      autoComplete="off"
      enterKeyHint="done"
      autoFocus
      onChange={(event) => setValue(event.target.value)}
      onBlur={save}
      onKeyDown={(event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          save();
        }

        if (event.key === "Escape") {
          event.preventDefault();
          event.stopPropagation();
          finish(onCancel);
        }
      }}
    />
  );
}
