// Mirrors the Pydantic schemas of the FastAPI backend.

export type Role = "admin" | "user";
export type Gender = "male" | "female" | "other";
export type ChartGender = "male" | "female" | "unisex";
export type FitPref = "slim" | "regular" | "relaxed";
export type CategoryKind = "top" | "bottom" | "footwear";
export type ChartStatus = "draft" | "verified";
export type ChartSource = "manual" | "ai_extracted" | "brand";
export type Dimension =
  | "height" | "chest" | "waist" | "hip" | "shoulder"
  | "sleeve" | "inseam" | "neck" | "thigh" | "foot_length";

export interface User {
  id: number;
  email: string;
  name: string;
  role: Role;
  created_at: string;
}

export interface Profile {
  id: number;
  label: string;
  gender: Gender;
  birth_year: number | null;
  fit_pref: FitPref;
  is_default: boolean;
  created_at: string;
}
export type ProfileInput = Partial<Omit<Profile, "id" | "created_at">>;

export type MeasurementKey =
  | "height_cm" | "weight_kg" | "chest_cm" | "waist_cm" | "hip_cm" | "shoulder_cm"
  | "sleeve_cm" | "inseam_cm" | "neck_cm" | "thigh_cm" | "foot_length_cm" | "foot_width_cm";
export type MeasurementValues = Partial<Record<MeasurementKey, number | null>>;
export interface Measurement extends MeasurementValues {
  id: number;
  source: string;
  confidence: Record<string, unknown> | null;
  created_at: string;
}

export interface Brand {
  id: number;
  name: string;
  slug: string;
  country: string | null;
  website: string | null;
  logo_url: string | null;
  is_active: boolean;
  created_at: string;
}
export interface BrandInput {
  name?: string;
  country?: string | null;
  website?: string | null;
  logo_url?: string | null;
  is_active?: boolean;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  kind: CategoryKind;
  created_at: string;
}

export interface Range { min: number; max: number }
export interface ChartRowIn {
  size_label: string;
  sort_order?: number;
  ranges: Partial<Record<Dimension, Range>>;
}
export interface ChartRow extends ChartRowIn { id: number; sort_order: number }
export interface SizeChart {
  id: number;
  brand: { id: number; name: string; slug: string };
  category: { id: number; name: string; slug: string; kind: CategoryKind };
  gender: ChartGender;
  fit_label: string;
  notes: string | null;
  source: ChartSource;
  status: ChartStatus;
  verified_at: string | null;
  created_at: string;
  updated_at: string;
  rows: ChartRow[];
}
export interface SizeChartCreate {
  brand_id: number;
  category_id: number;
  gender: ChartGender;
  fit_label: string;
  notes?: string | null;
  source: ChartSource;
  rows: ChartRowIn[];
}

export interface DimensionDetail {
  dimension: string;
  your_value_cm: number;
  used_value_cm: number;
  size_range: Range;
  status: "within_range" | "below_range" | "above_range";
  gap_cm: number;
}
export interface ChartRecommendation {
  chart_id: number;
  gender: string;
  fit_label: string;
  recommended_size: string;
  confidence: number;
  confidence_label: "high" | "medium" | "low";
  summary: string;
  details: DimensionDetail[];
  alternatives: { size: string; note: string }[];
  missing_measurements: string[];
}
export interface RecommendationResponse {
  profile_id: number;
  brand: { id: number; name: string; slug: string };
  category: { id: number; name: string; slug: string; kind: string };
  fit_preference: string;
  results: ChartRecommendation[];
}
