import { describe, expect, it, vi } from "vitest";
import { clearPostDraft, loadPostDraft, postDraftKey, savePostDraft, type PostDraft } from "@/lib/post-draft";

const draft: PostDraft = {
  shopName: "麺屋テスト",
  shopAddress: "",
  shopPrefecture: "tokyo",
  shopStation: "渋谷駅",
  ramenName: "特製醤油",
  genres: ["shoyu"],
  visitDate: "2026-12-28",
  comment: "うまい",
  evaluation: 4.5,
  isArchived: false,
};

describe("post-draft", () => {
  it("保存した内容を復元できる", () => {
    savePostDraft("k", draft);
    expect(loadPostDraft("k")).toEqual(draft);
  });

  it("削除すると復元されない", () => {
    savePostDraft("k", draft);
    clearPostDraft("k");
    expect(loadPostDraft("k")).toBeNull();
  });

  it("壊れたデータは無視する", () => {
    localStorage.setItem("broken", "{");
    localStorage.setItem("wrong", JSON.stringify({ shopName: 1 }));
    expect(loadPostDraft("broken")).toBeNull();
    expect(loadPostDraft("wrong")).toBeNull();
  });

  it("端末に保存できなくても例外を投げない", () => {
    vi.stubGlobal("localStorage", {
      setItem: () => {
        throw new Error("QuotaExceededError");
      },
    });
    expect(() => savePostDraft("k", draft)).not.toThrow();
  });

  it("ユーザーと店ごとに別のキーになる", () => {
    const keys = [
      postDraftKey("u1"),
      postDraftKey("u2"),
      postDraftKey("u1", { shopId: "s1" }),
      postDraftKey("u1", { shopId: "s1", ramenName: "味噌" }),
    ];
    expect(new Set(keys).size).toBe(4);
  });
});
