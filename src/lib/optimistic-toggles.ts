import type { OptimisticLocalStore } from "convex/browser";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";

type ToggleArgs = { userId: Id<"users">; noodleId: Id<"noodles"> };

export function applyLikeToggle(store: OptimisticLocalStore, args: ToggleArgs): void {
  const isLiked = store.getQuery(api.likes.isLiked, args);
  if (isLiked === undefined) return;
  store.setQuery(api.likes.isLiked, args, !isLiked);

  const countArgs = { noodleId: args.noodleId };
  const count = store.getQuery(api.likes.getCount, countArgs);
  if (count !== undefined) {
    store.setQuery(api.likes.getCount, countArgs, Math.max(0, count + (isLiked ? -1 : 1)));
  }
}

export function applyBookmarkToggle(store: OptimisticLocalStore, args: ToggleArgs): void {
  const isBookmarked = store.getQuery(api.bookmarks.isBookmarked, args);
  if (isBookmarked === undefined) return;
  store.setQuery(api.bookmarks.isBookmarked, args, !isBookmarked);
}
