import { useId, type ReactNode } from "react";

interface FormFieldProps {
  label: string;
  error?: string | null;
  hint?: string;
  optional?: boolean;
  children: (props: { id: string; "aria-invalid": boolean; "aria-describedby": string | undefined }) => ReactNode;
}

export function FormField({ label, error, hint, optional, children }: FormFieldProps) {
  const id = useId();
  const noteId = `${id}-note`;
  const note = error ?? hint;
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-[0.9375rem] font-medium">
        {label}{optional && <span className="font-normal text-soft"> (optional)</span>}
      </label>
      {children({ id, "aria-invalid": Boolean(error), "aria-describedby": note ? noteId : undefined })}
      {note && <p id={noteId} className={error ? "mt-1.5 text-sm text-danger" : "mt-1.5 text-sm text-soft"}>{note}</p>}
    </div>
  );
}
