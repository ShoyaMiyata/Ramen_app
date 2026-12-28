import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { getFunctionName } from "convex/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { NoodleForm } from "@/components/features/noodle-form";

const mocks = vi.hoisted(() => ({
  push: vi.fn(),
  mutations: {} as Record<string, ReturnType<typeof vi.fn>>,
}));

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: mocks.push }) }));
vi.mock("@/hooks/useCurrentUser", () => {
  const user = { _id: "u1" };
  return { useCurrentUser: () => ({ user, isLoaded: true }) };
});
vi.mock("convex/react", () => {
  const data: Record<string, unknown> = {
    "genres:list": [{ code: "shoyu", label: "醤油" }],
    "noodles:getByUser": { items: [{ shopId: "s1" }] },
  };
  return {
    useQuery: (ref: never) => data[getFunctionName(ref)],
    useMutation: (ref: never) => mocks.mutations[getFunctionName(ref)],
  };
});

const shopInput = () => screen.getByPlaceholderText("店舗名を入力") as HTMLInputElement;

async function fillRequired(user: ReturnType<typeof userEvent.setup>) {
  await user.type(shopInput(), "麺屋テスト");
  await user.type(screen.getByPlaceholderText("例: 特製醤油らーめん"), "特製醤油");
  await user.click(screen.getByRole("button", { name: "醤油" }));
}

beforeEach(() => {
  mocks.push.mockReset();
  mocks.mutations = {
    "shops:getOrCreate": vi.fn().mockResolvedValue("s1"),
    "noodles:create": vi.fn().mockResolvedValue({ noodleId: "n1" }),
    "noodles:update": vi.fn(),
    "bookmarks:removeByNoodle": vi.fn(),
    "badges:checkAndAward": vi.fn().mockResolvedValue({
      newBadges: [],
      hiddenBadgeInfo: { totalAvailable: 30, totalEarned: 0, newHiddenBadges: [] },
    }),
  };
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("NoodleForm", () => {
  it("保存に失敗したら知らせて、入力を残したまま再送できる", async () => {
    mocks.mutations["noodles:create"].mockRejectedValueOnce(new Error("Server Error"));
    const user = userEvent.setup();
    render(<NoodleForm />);
    await fillRequired(user);
    await user.click(screen.getByRole("button", { name: "この一杯を記録" }));

    expect((await screen.findByRole("alert")).textContent).toContain("保存できませんでした");
    expect(shopInput().value).toBe("麺屋テスト");

    await user.click(screen.getByRole("button", { name: "もう一度試す" }));
    await waitFor(() => expect(mocks.push).toHaveBeenCalledWith("/noodles/n1"));
  });

  it("投稿後のバッジ判定だけが失敗したら、投稿は成功として扱う", async () => {
    mocks.mutations["badges:checkAndAward"].mockRejectedValueOnce(new Error("x"));
    const user = userEvent.setup();
    render(<NoodleForm />);
    await fillRequired(user);
    await user.click(screen.getByRole("button", { name: "この一杯を記録" }));

    await waitFor(() => expect(mocks.push).toHaveBeenCalledWith("/noodles/n1"));
    expect(screen.queryByRole("alert")).toBeNull();
    expect(mocks.mutations["noodles:create"]).toHaveBeenCalledTimes(1);
  });

  it("画面を離れても書きかけを復元し、破棄もできる", async () => {
    const user = userEvent.setup();
    const first = render(<NoodleForm />);
    await user.type(shopInput(), "麺屋テスト");
    first.unmount();

    render(<NoodleForm />);
    expect(shopInput().value).toBe("麺屋テスト");
    await user.click(screen.getByRole("button", { name: "破棄する" }));
    expect(shopInput().value).toBe("");
    expect(localStorage.length).toBe(0);
  });

  it("投稿できたら書きかけを消す", async () => {
    const user = userEvent.setup();
    render(<NoodleForm />);
    await fillRequired(user);
    expect(localStorage.length).toBe(1);
    await user.click(screen.getByRole("button", { name: "この一杯を記録" }));
    await waitFor(() => expect(mocks.push).toHaveBeenCalled());
    expect(localStorage.length).toBe(0);
  });

  it("何も入力しなければ書きかけを残さない", async () => {
    render(<NoodleForm />);
    await act(async () => {});
    expect(localStorage.length).toBe(0);
  });
});
