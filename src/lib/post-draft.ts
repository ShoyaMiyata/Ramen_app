import { z } from "zod";

const postDraftSchema = z.object({
  shopName: z.string(),
  shopAddress: z.string(),
  shopPrefecture: z.string().optional(),
  shopStation: z.string(),
  ramenName: z.string(),
  genres: z.array(z.string()),
  visitDate: z.string(),
  comment: z.string(),
  evaluation: z.number().nullable(),
  isArchived: z.boolean(),
});

export type PostDraft = z.infer<typeof postDraftSchema>;

export function postDraftKey(
  userId: string,
  prefill?: { shopId?: string; ramenName?: string }
): string {
  return ["nooodle:post-draft", userId, prefill?.shopId ?? "", prefill?.ramenName ?? ""].join(":");
}

export function loadPostDraft(key: string): PostDraft | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = postDraftSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export function savePostDraft(key: string, draft: PostDraft): void {
  try {
    localStorage.setItem(key, JSON.stringify(draft));
  } catch (error) {
    console.error("Failed to save post draft:", error);
  }
}

export function clearPostDraft(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch (error) {
    console.error("Failed to clear post draft:", error);
  }
}
