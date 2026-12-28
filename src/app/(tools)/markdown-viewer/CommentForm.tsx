"use client";

import { useState } from "react";

import { Button } from "@/components/Button";

type CommentFormProps = {
  title: string;
  initialBody?: string;
  onSave: (body: string) => void;
  onCancel: () => void;
};

export function CommentForm({
  title,
  initialBody = "",
  onSave,
  onCancel,
}: CommentFormProps) {
  const [body, setBody] = useState(initialBody);
  const save = () => {
    if (body.trim() !== "") onSave(body.trim());
  };

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        save();
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          // Tells the viewer that this key press is taken care of.
          event.preventDefault();
          onCancel();
        }
        if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) save();
      }}
    >
      <label className="block text-sm font-medium">
        {title}
        <textarea
          autoFocus
          rows={3}
          placeholder="Your comment"
          className="mt-2 block w-full resize-y rounded-md bg-blue-950 p-2.5 text-base font-normal text-blue-300 placeholder:text-blue-400/70 dark:bg-blue-100 dark:text-blue-950 dark:placeholder:text-blue-800/70"
          value={body}
          onChange={(event) => setBody(event.target.value)}
          // Browsers put the cursor at the start, which is odd when editing.
          onFocus={({ target }) =>
            target.setSelectionRange(target.value.length, target.value.length)
          }
        />
      </label>
      <div className="mt-2.5 flex justify-end gap-2">
        <Button intent="ghost" size="sm" type="button" onClick={onCancel}>
          Cancel
        </Button>
        <Button size="sm" type="submit" disabled={body.trim() === ""}>
          Save
        </Button>
      </div>
    </form>
  );
}
