import { useRef } from "react";
import { Copy } from "lucide-react";
import Icon from "../Icon";
import { useToast } from "../toast/useToast";
import Button from "../ui/Button";

// A read-only value with a copy button. multiline shows a code block.
export default function CopyField({
  value,
  label,
  copyLabel,
  copiedMessage,
  failedMessage,
  multiline = false,
}) {
  const toast = useToast();
  const fieldRef = useRef(null);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      toast.success(copiedMessage);
    } catch {
      fieldRef.current?.select();
      toast.error(failedMessage);
    }
  }

  const shared = {
    ref: fieldRef,
    readOnly: true,
    value,
    "aria-label": label,
    spellCheck: false,
    autoComplete: "off",
    onFocus: (event) => event.target.select(),
  };

  return (
    <div className="tokens-value-row">
      {multiline ? (
        <textarea
          {...shared}
          className="text-field-input tokens-value tokens-code"
          rows={Math.min(value.split("\n").length, 14)}
        />
      ) : (
        <input {...shared} className="text-field-input tokens-value" />
      )}
      <Button
        variant="secondary"
        onClick={copy}
        aria-label={`${copyLabel}: ${label}`}
      >
        <Icon icon={Copy} />
        {copyLabel}
      </Button>
    </div>
  );
}
