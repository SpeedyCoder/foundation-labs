import { type Comment } from "@/lib/markdown";

const STORAGE_KEY = "markdown-viewer";

export type Draft = {
  source: string;
  fileName?: string;
  comments: Comment[];
};

export const EMPTY_DRAFT: Draft = { source: "", comments: [] };

export function loadDraft(): Draft {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? (JSON.parse(stored) as Draft) : EMPTY_DRAFT;
  } catch (error) {
    console.error("failed to load the document", error);
    return EMPTY_DRAFT;
  }
}

export function saveDraft(draft: Draft) {
  try {
    if (draft.source === "" && draft.comments.length === 0) {
      localStorage.removeItem(STORAGE_KEY);
    } else {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
    }
  } catch (error) {
    // Storage is full or turned off. The page works without it.
    console.error("failed to save the document", error);
  }
}
