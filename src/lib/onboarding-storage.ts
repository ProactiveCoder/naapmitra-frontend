import type { OnboardingLang } from "./onboarding-copy";
import type { LengthUnit } from "./measurement-units";

export type OnboardingPath = "body" | "quick_start" | null;
export type OnboardingStep =
  | "choose"
  | "profile"
  | "chest"
  | "shoulder"
  | "waist"
  | "quick_start"
  | "done";

export interface OnboardingState {
  profileId: number | null;
  path: OnboardingPath;
  step: OnboardingStep;
  lang: OnboardingLang;
  unit: LengthUnit;
  skippedSteps: Array<"chest" | "shoulder" | "waist">;
  updatedAt: string;
}

const VALID_STEPS: Set<OnboardingStep> = new Set([
  "choose",
  "profile",
  "chest",
  "shoulder",
  "waist",
  "quick_start",
  "done",
]);

function storageKey(userId: number): string {
  return `naapmitra.onboarding.v1.${userId}`;
}

export function readOnboardingState(userId: number): OnboardingState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(storageKey(userId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<OnboardingState>;
    if (!parsed || typeof parsed !== "object") return null;
    const step = parsed.step && VALID_STEPS.has(parsed.step) ? parsed.step : "choose";
    const lang: OnboardingLang = parsed.lang === "hi" ? "hi" : "en";
    const unit: LengthUnit = parsed.unit === "in" ? "in" : "cm";
    const path: OnboardingPath =
      parsed.path === "body" || parsed.path === "quick_start" ? parsed.path : null;
    const profileId =
      typeof parsed.profileId === "number" && Number.isSafeInteger(parsed.profileId) && parsed.profileId > 0
        ? parsed.profileId
        : null;
    const skippedSteps = Array.isArray(parsed.skippedSteps)
      ? parsed.skippedSteps.filter(
          (s): s is "chest" | "shoulder" | "waist" =>
            s === "chest" || s === "shoulder" || s === "waist",
        )
      : [];
    return {
      profileId,
      path,
      step,
      lang,
      unit,
      skippedSteps,
      updatedAt: typeof parsed.updatedAt === "string" ? parsed.updatedAt : new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function writeOnboardingState(
  userId: number,
  state: Omit<OnboardingState, "updatedAt">,
): void {
  if (typeof window === "undefined") return;
  try {
    const payload: OnboardingState = { ...state, updatedAt: new Date().toISOString() };
    window.localStorage.setItem(storageKey(userId), JSON.stringify(payload));
  } catch {
    // Ignore storage quota or private-browsing errors
  }
}

export function clearOnboardingState(userId: number): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(storageKey(userId));
  } catch {
    // Ignore storage errors
  }
}
