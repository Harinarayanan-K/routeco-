import { allServices } from "./siteContent";

export type ChatQuote = { service: string; origin: string; destination: string; cargo: string };
export const unsureService = "Not sure — please advise";

export function readChatQuote(value: unknown): ChatQuote | null {
  if (!value || typeof value !== "object") return null;
  const draft = value as Record<string, unknown>;
  if (![unsureService, ...allServices.map(service => service.title)].includes(String(draft.service))) return null;
  for (const [key, limit] of [["origin", 120], ["destination", 120], ["cargo", 1800]] as const) {
    if (typeof draft[key] !== "string" || draft[key].trim().length < 2 || draft[key].length > limit) return null;
  }
  return { service: String(draft.service), origin: String(draft.origin).trim(), destination: String(draft.destination).trim(), cargo: String(draft.cargo).trim() };
}
