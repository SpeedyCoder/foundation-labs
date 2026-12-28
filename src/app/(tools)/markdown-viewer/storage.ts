import { type Comment } from "@/lib/markdown";

const STORAGE_KEY = "markdown-viewer-draft";

export type Draft = {
  source: string;
  fileName?: string;
  /** Whether the source was typed in or changed here, and is nowhere else. */
  isEdited?: boolean;
  comments: Comment[];
};

export const EMPTY_DRAFT: Draft = { source: "", comments: [] };

/**
 * Loads this tab's draft, or in a new tab the last one saved in any tab. Tabs
 * have their own, so that they do not overwrite each other's comments.
 */
export function loadDraft(): Draft {
  try {
    const stored =
      sessionStorage.getItem(STORAGE_KEY) ?? localStorage.getItem(STORAGE_KEY);
    return stored ? (JSON.parse(stored) as Draft) : EMPTY_DRAFT;
  } catch (error) {
    console.error("failed to load the document", error);
    return EMPTY_DRAFT;
  }
}

/** Returns whether the draft will still be there after a reload. */
export function saveDraft(draft: Draft): boolean {
  try {
    const value = JSON.stringify(draft);
    const previousValue = sessionStorage.getItem(STORAGE_KEY);
    sessionStorage.setItem(STORAGE_KEY, value);
    if (draft.source !== "" || draft.comments.length > 0) {
      localStorage.setItem(STORAGE_KEY, value);
    } else if (localStorage.getItem(STORAGE_KEY) === previousValue) {
      // Otherwise it is the draft of another tab.
      localStorage.removeItem(STORAGE_KEY);
    }
    return true;
  } catch (error) {
    // Storage is full or turned off.
    console.error("failed to save the document", error);
    return false;
  }
}
