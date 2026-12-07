import { describe, it, expect } from "vitest";
import { searchAiKnowledge } from "@/lib/aiAssistantService";
import { DEFAULT_AI_DATASET, INTENT_ENTRY_IDS } from "@/lib/aiDataset";

const contact = DEFAULT_AI_DATASET.find((i) => i.id === INTENT_ENTRY_IDS.contact)!.answer;
const ask = (q: string) => searchAiKnowledge(q, DEFAULT_AI_DATASET).reply;

describe("intent kontak", () => {
  it("tidak terpicu oleh 'wa' di dalam kata lain", () => {
    expect(ask("apakah ada beasiswa untuk mahasiswa baru")).not.toBe(contact);
  });
  it("tetap terpicu untuk pertanyaan kontak", () => {
    expect(ask("minta nomor wa dong")).toBe(contact);
  });
});
