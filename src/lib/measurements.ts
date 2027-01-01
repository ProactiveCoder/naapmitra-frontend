import type { CategoryKind, Dimension, MeasurementKey } from "./types";

export interface MeasurementField {
  key: MeasurementKey;
  label: string;
  unit: "cm" | "kg";
  min: number; // same bounds the backend enforces
  max: number;
  hint?: string;
}

export const MEASUREMENT_FIELDS: MeasurementField[] = [
  { key: "height_cm", label: "Height", unit: "cm", min: 30, max: 272 },
  { key: "weight_kg", label: "Weight", unit: "kg", min: 2, max: 400 },
  { key: "chest_cm", label: "Chest", unit: "cm", min: 15, max: 250, hint: "Around the fullest part" },
  { key: "waist_cm", label: "Waist", unit: "cm", min: 15, max: 250, hint: "Around your natural waistline" },
  { key: "hip_cm", label: "Hip", unit: "cm", min: 15, max: 250, hint: "Around the fullest part" },
  { key: "shoulder_cm", label: "Shoulder", unit: "cm", min: 5, max: 200, hint: "Edge to edge across the back" },
  { key: "sleeve_cm", label: "Sleeve", unit: "cm", min: 5, max: 200, hint: "Shoulder to wrist" },
  { key: "inseam_cm", label: "Inseam", unit: "cm", min: 5, max: 200, hint: "Crotch to ankle" },
  { key: "neck_cm", label: "Neck", unit: "cm", min: 5, max: 200 },
  { key: "thigh_cm", label: "Thigh", unit: "cm", min: 15, max: 250 },
  { key: "foot_length_cm", label: "Foot length", unit: "cm", min: 5, max: 40, hint: "Heel to longest toe" },
  { key: "foot_width_cm", label: "Foot width", unit: "cm", min: 2, max: 20 },
];

export const DIMENSION_LABEL: Record<string, string> = {
  height: "Height", chest: "Chest", waist: "Waist", hip: "Hip", shoulder: "Shoulder",
  sleeve: "Sleeve", inseam: "Inseam", neck: "Neck", thigh: "Thigh", foot_length: "Foot length",
  length: "Length",
};

/** Same table as the backend's ALLOWED_DIMENSIONS: what a chart may measure per category kind. */
export const ALLOWED_DIMENSIONS: Record<CategoryKind, Dimension[]> = {
  top: ["height", "chest", "waist", "hip", "shoulder", "sleeve", "neck", "length"],
  bottom: ["height", "waist", "hip", "inseam", "thigh"],
  footwear: ["foot_length"],
};
