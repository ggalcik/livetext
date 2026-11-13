import { z } from "zod";
import { usePersistentState } from "../../hooks/usePersistentState";

const AngryBlipSchema = z.object({
  value: z.string(),
  currentDate: z.string(),
  history: z.record(z.string(), z.string()).optional(),
});

export function useAngryState() {
  return usePersistentState({
    storageKey: "AngryBlip",
    schema: AngryBlipSchema,
    fallback: { value: "123", currentDate: "" },
  });
}
