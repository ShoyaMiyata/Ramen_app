import { useMemo } from "react";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { applyBookmarkToggle, applyLikeToggle } from "@/lib/optimistic-toggles";

export function useToggleLike() {
  const mutate = useMutation(api.likes.toggle);
  return useMemo(() => mutate.withOptimisticUpdate(applyLikeToggle), [mutate]);
}

export function useToggleBookmark() {
  const mutate = useMutation(api.bookmarks.toggle);
  return useMemo(() => mutate.withOptimisticUpdate(applyBookmarkToggle), [mutate]);
}
