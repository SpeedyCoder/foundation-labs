"use client";

import { PencilSimple, Trash } from "@phosphor-icons/react";
import { useState } from "react";

import { Button } from "@/components/Button";
import { describeLocation, type LocatedComment } from "@/lib/markdown";

import { CommentForm } from "./CommentForm";

type CommentListProps = {
  comments: LocatedComment[];
  onShow: (comment: LocatedComment) => void;
  onEdit: (id: string, body: string) => void;
  onDelete: (id: string) => void;
};

export function CommentList({
  comments,
  onShow,
  onEdit,
  onDelete,
}: CommentListProps) {
  const [editedId, setEditedId] = useState<string>();

  if (comments.length === 0) {
    return (
      <p className="text-blue-400 dark:text-blue-800">
        No comments yet. Click a line number or select some text to add one.
      </p>
    );
  }

  return (
    <ul className="flex flex-col gap-3">
      {comments.map((comment) => {
        const { id, anchor, body, location } = comment;
        const title = describeLocation(location);
        return (
          <li key={id} className="rounded-lg bg-white p-4 dark:bg-blue-200">
            {editedId === id ? (
              <CommentForm
                title={title}
                initialBody={body}
                onSave={(newBody) => {
                  onEdit(id, newBody);
                  setEditedId(undefined);
                }}
                onCancel={() => setEditedId(undefined)}
              />
            ) : (
              <>
                <div className="-mt-1.5 -mr-1.5 flex items-center">
                  <button
                    type="button"
                    className="mr-auto rounded-sm text-sm font-medium text-blue-600 enabled:hover:underline dark:text-blue-800"
                    disabled={!location}
                    onClick={() => onShow(comment)}
                  >
                    {title}
                  </button>
                  <Button
                    intent="ghost"
                    size="iconSm"
                    aria-label="Edit comment"
                    onClick={() => setEditedId(id)}
                  >
                    <PencilSimple />
                  </Button>
                  <Button
                    intent="ghost"
                    size="iconSm"
                    aria-label="Delete comment"
                    onClick={() => onDelete(id)}
                  >
                    <Trash />
                  </Button>
                </div>
                <blockquote className="mt-1 line-clamp-3 border-l-2 border-blue-800 pl-3 text-sm break-words whitespace-pre-line text-blue-400 dark:border-blue-500 dark:text-blue-800">
                  {anchor.quote}
                </blockquote>
                <p className="mt-2.5 break-words whitespace-pre-wrap">{body}</p>
              </>
            )}
          </li>
        );
      })}
    </ul>
  );
}
