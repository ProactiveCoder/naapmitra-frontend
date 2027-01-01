export type LengthUnit = "cm" | "in";

export const CM_PER_INCH = 2.54;
const STORAGE_KEY = "naapmitra.display_unit";

export function cmToIn(cm: number): number {
  return Number((cm / CM_PER_INCH).toFixed(1));
}

export function inToCm(inches: number): number {
  return Number((inches * CM_PER_INCH).toFixed(1));
}

export function toDisplayValue(value: number, fieldUnit: "cm" | "kg", displayUnit: LengthUnit): number {
  if (fieldUnit === "kg" || displayUnit === "cm") return Number(value.toFixed(1));
  return cmToIn(value);
}

export function toCanonicalValue(value: number, fieldUnit: "cm" | "kg", inputUnit: LengthUnit): number {
  if (fieldUnit === "kg" || inputUnit === "cm") return Number(value.toFixed(1));
  return inToCm(value);
}

export function formatMeasurement(value: number, fieldUnit: "cm" | "kg", displayUnit: LengthUnit): string {
  if (fieldUnit === "kg") return `${Number(value.toFixed(1))} kg`;
  return displayUnit === "in" ? `${cmToIn(value)} in` : `${Number(value.toFixed(1))} cm`;
}

export function getDisplayBounds(minCm: number, maxCm: number, fieldUnit: "cm" | "kg", displayUnit: LengthUnit) {
  if (fieldUnit === "kg" || displayUnit === "cm") {
    return { min: minCm, max: maxCm, unit: fieldUnit };
  }
  return { min: cmToIn(minCm), max: cmToIn(maxCm), unit: "in" as const };
}

export function readStoredUnit(): LengthUnit {
  if (typeof window === "undefined") return "cm";
  const saved = window.localStorage.getItem(STORAGE_KEY);
  return saved === "in" ? "in" : "cm";
}

export function writeStoredUnit(unit: LengthUnit) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, unit);
}
