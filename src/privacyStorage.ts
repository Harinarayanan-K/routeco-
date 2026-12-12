export const privacyStorageKey = "routeco-consent-v1";
export const themeStorageKey = "routeco-theme";
export type PrivacyChoice = "accepted" | "rejected";

export function readPrivacyChoice(): PrivacyChoice | null {
  try {
    const saved = localStorage.getItem(privacyStorageKey);
    return saved === "accepted" || saved === "rejected" ? saved : null;
  } catch {
    return null;
  }
}
