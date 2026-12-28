import { getFunctionName } from "convex/server";
import type { OptimisticLocalStore } from "convex/browser";
import { describe, expect, it } from "vitest";
import type { Id } from "../convex/_generated/dataModel";
import { applyBookmarkToggle, applyLikeToggle } from "@/lib/optimistic-toggles";

const args = { userId: "u1" as Id<"users">, noodleId: "n1" as Id<"noodles"> };

function createStore(initial: Record<string, unknown>) {
  const values = { ...initial };
  const store = {
    getQuery: (ref: never) => values[getFunctionName(ref)],
    setQuery: (ref: never, _args: unknown, value: unknown) => {
      values[getFunctionName(ref)] = value;
    },
  } as unknown as OptimisticLocalStore;
  return { store, values };
}

describe("いいねの即時反映", () => {
  it("押すと件数が増え、もう一度押すと元に戻る", () => {
    const { store, values } = createStore({ "likes:isLiked": false, "likes:getCount": 2 });
    applyLikeToggle(store, args);
    expect(values).toEqual({ "likes:isLiked": true, "likes:getCount": 3 });
    applyLikeToggle(store, args);
    expect(values).toEqual({ "likes:isLiked": false, "likes:getCount": 2 });
  });

  it("状態を読み込む前は何も変えない", () => {
    const { store, values } = createStore({ "likes:getCount": 2 });
    applyLikeToggle(store, args);
    expect(values).toEqual({ "likes:getCount": 2 });
  });
});

describe("保存の即時反映", () => {
  it("押すと状態が切り替わる", () => {
    const { store, values } = createStore({ "bookmarks:isBookmarked": false });
    applyBookmarkToggle(store, args);
    expect(values).toEqual({ "bookmarks:isBookmarked": true });
  });
});
