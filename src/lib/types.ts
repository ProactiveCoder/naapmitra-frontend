// Mirrors the Pydantic schemas of the FastAPI backend.

export type Role = "admin" | "merchant" | "user";
export type Gender = "male" | "female" | "other";
export type ChartGender = "male" | "female" | "unisex";
export type FitPref = "slim" | "regular" | "relaxed";
export type CategoryKind = "top" | "bottom" | "footwear";
export type ChartStatus = "draft" | "verified";
export type ChartSource = "manual" | "ai_extracted" | "brand";
export type MeasurementBasis = "body" | "garment";
export type DimensionMode = "circumference" | "flat_width";
export interface EaseRuleRange { min_cm: number; max_cm: number }
export type EaseRules = Partial<Record<FitPref, Partial<Record<Dimension, EaseRuleRange>>>>;
export interface ChartSnapshot {
  fit_label: string;
  measurement_basis: MeasurementBasis;
  dimension_modes: Partial<Record<Dimension, DimensionMode>> | null;
  ease_rules: EaseRules | null;
  source: ChartSource;
  source_url: string | null;
  notes: string | null;
  rows: Array<{ size_label: string; sort_order: number; ranges: Partial<Record<Dimension, Range>> }>;
}
export interface SizeChartRevision {
  id: number;
  chart_id: number;
  revision: number;
  status_at_snapshot: ChartStatus;
  change_summary: string;
  snapshot: ChartSnapshot;
  created_by_id: number | null;
  created_at: string;
}
export interface SizeChartTestRequest {
  fit_preference: FitPref;
  measurements: Partial<Record<Dimension, number>>;
  use_draft?: boolean;
}
export interface SizeChartTestResponse {
  chart_id: number;
  revision_tested: number;
  is_draft: boolean;
  measurement_basis: MeasurementBasis;
  fit_preference: FitPref;
  recommended_size: string;
  confidence: number;
  confidence_label: "high" | "medium" | "low";
  summary: string;
  details: DimensionDetail[];
  alternatives: { size: string; note: string }[];
  missing_measurements: string[];
}
export type Dimension =
  | "height" | "chest" | "waist" | "hip" | "shoulder"
  | "sleeve" | "inseam" | "neck" | "thigh" | "foot_length" | "length";

export interface User {
  id: number;
  email: string;
  name: string;
  role: Role;
  is_active: boolean;
  must_change_password: boolean;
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
  model_version: string | null;
  created_at: string;
}
export interface FitPassportMeasurement {
  field: MeasurementKey;
  value: number;
  unit: "cm" | "kg";
  source: "manual" | "camera_estimate";
  recorded_at: string;
  model_version: string | null;
}
export interface FitPassport {
  profile_id: number;
  fit_preference: FitPref;
  measurements: FitPassportMeasurement[];
}
export interface ProfileMeasurementExport {
  profile: Profile;
  exported_at: string;
  measurements: Measurement[];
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
  revision: number;
  measurement_basis: MeasurementBasis;
  dimension_modes: Partial<Record<Dimension, DimensionMode>> | null;
  ease_rules: EaseRules | null;
  notes: string | null;
  source: ChartSource;
  source_url: string | null;
  status: ChartStatus;
  has_unpublished_changes: boolean;
  draft_revision: number | null;
  draft_snapshot: ChartSnapshot | null;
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
  measurement_basis?: MeasurementBasis;
  dimension_modes?: Partial<Record<Dimension, DimensionMode>> | null;
  ease_rules?: EaseRules | null;
  notes?: string | null;
  source: ChartSource;
  source_url?: string | null;
  rows: ChartRowIn[];
}

export interface DimensionDetail {
  dimension: string;
  your_value_cm: number;
  used_value_cm: number;
  size_range: Range;
  status: "within_range" | "below_range" | "above_range";
  gap_cm: number;
  measurement_basis?: MeasurementBasis;
  input_mode?: DimensionMode | null;
  raw_size_range?: Range | null;
  ease_range_cm?: EaseRuleRange | null;
  target_range_cm?: Range | null;
}
export interface ChartRecommendation {
  chart_id: number;
  chart_revision: number;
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
export interface BrandSizeMatrixItem {
  brand: { id: number; name: string; slug: string };
  results: ChartRecommendation[];
}
export interface BrandSizeMatrixResponse {
  profile_id: number;
  category: { id: number; name: string; slug: string; kind: string };
  fit_preference: string;
  brands_checked: number;
  items: BrandSizeMatrixItem[];
  needed_any_of: string[];
}
export interface StyleMatchRequest {
  profile_id: number;
  inspiration_id?: number | null;
  occasion?: string | null;
  keywords?: string | null;
  category_id?: number | null;
  limit?: number;
}
export interface StyleMatchItem {
  product_id: number;
  name: string;
  brand_name: string;
  category_name: string;
  category_kind: string;
  description: string | null;
  image_url: string | null;
  product_url: string | null;
  available_sizes: string[];
  match_score: number;
  match_reasons: string[];
  recommended_size: string | null;
  confidence_label: "high" | "medium" | "low" | null;
  fit_note: string;
}
export interface StyleMatchResponse {
  profile_id: number;
  matching_mode: string;
  query_terms: string[];
  items: StyleMatchItem[];
  note: string;
}
export interface PublicCatalogSummary {
  active_brands: number;
  verified_charts: number;
  categories: number;
  published_products: number;
}

// ---------- Fits Like My Shirt ----------
export interface SavedGarment {
  id: number;
  profile_id: number | null;
  category: { id: number; name: string; slug: string; kind: CategoryKind };
  name: string;
  brand_name: string | null;
  size_label: string | null;
  flat_chest_cm: number;
  chest_circumference_cm: number;
  shoulder_cm: number | null;
  length_cm: number | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}
export interface SavedGarmentInput {
  profile_id?: number | null;
  category_id: number;
  name: string;
  brand_name?: string | null;
  size_label?: string | null;
  flat_chest_cm: number;
  shoulder_cm?: number | null;
  length_cm?: number | null;
  notes?: string | null;
}
export type GarmentDiffStatus =
  | "exact_match"
  | "within_tolerance"
  | "wider_or_longer"
  | "narrower_or_shorter";
export interface GarmentDimensionComparison {
  dimension: "chest" | "shoulder" | "length";
  your_shirt_cm: number;
  your_shirt_raw_cm: number;
  chart_range_cm: Range;
  chart_raw_range_cm: Range;
  chart_input_mode: DimensionMode;
  status: GarmentDiffStatus;
  signed_diff_cm: number;
  abs_gap_cm: number;
  within_tolerance: boolean;
  message: string;
}
export interface GarmentMatchFeedback {
  id: number;
  garment_id: number;
  chart_id: number;
  chart_revision: number;
  recommended_size: string;
  fit: FitRating;
  comment: string | null;
  created_at: string;
  updated_at: string;
}
export interface GarmentChartMatch {
  brand: { id: number; name: string; slug: string };
  chart_id: number;
  chart_revision: number;
  gender: string;
  fit_label: string;
  recommended_size: string;
  confidence: number;
  confidence_label: "high" | "medium" | "low";
  compared_dimensions: string[];
  missing_from_chart: string[];
  missing_from_garment: string[];
  tolerance_cm: number;
  summary: string;
  chest_only_note: string | null;
  dimensions: GarmentDimensionComparison[];
  runner_up: { size: string; summary: string; differences: string[] } | null;
  existing_feedback: GarmentMatchFeedback | null;
}
export interface GarmentCompareResponse {
  garment_id: number;
  garment_name: string;
  category: { id: number; name: string; slug: string; kind: CategoryKind };
  tolerance_cm: number;
  matches: GarmentChartMatch[];
  skipped_charts: Array<{ brand: string; chart_id: string; reason: string }>;
}

export interface ProductVariant {
  id: number;
  size_label: string;
  sku: string | null;
  is_available: boolean;
  sort_order: number;
}

export type ProductStatus = "pending_review" | "published" | "rejected";
export interface Product {
  id: number;
  owner_user_id: number | null;
  brand: Pick<Brand, "id" | "name" | "slug">;
  category: Pick<Category, "id" | "name" | "slug" | "kind">;
  size_chart_id: number | null;
  name: string;
  description: string | null;
  product_url: string | null;
  image_url: string | null;
  status: ProductStatus;
  review_note: string | null;
  reviewed_at: string | null;
  created_at: string;
  updated_at: string;
  variants: ProductVariant[];
}
export interface ProductInput {
  brand_id: number;
  category_id: number;
  size_chart_id?: number | null;
  name: string;
  description?: string | null;
  product_url?: string | null;
  image_url?: string | null;
  variants: Array<{
    size_label: string;
    sku?: string | null;
    is_available?: boolean;
    sort_order?: number;
  }>;
}
export interface ProductUpdate {
  name?: string;
  description?: string | null;
  product_url?: string | null;
  image_url?: string | null;
  variants?: ProductInput["variants"];
}
export interface ProductRecommendation extends RecommendationResponse {
  product_id: number;
  available_sizes: string[];
  recommendation_event_id: number | null;
}
export interface WishlistItem {
  id: number;
  profile_id: number;
  product_id: number;
  product: Product;
  created_at: string;
}
export interface StyleInspiration {
  id: number;
  profile_id: number;
  title: string;
  source_url: string;
  occasion: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}
export interface StyleInspirationInput {
  profile_id: number;
  title: string;
  source_url: string;
  occasion?: string | null;
  notes?: string | null;
}
export interface PurchaseReport {
  id: number;
  profile_id: number;
  product_id: number;
  purchased_size: string;
  purchase_date: string;
  quantity: number;
  verification_status: "self_reported" | "admin_verified";
  outcome_status: PurchaseOutcomeStatus | null;
  outcome_reason: PurchaseOutcomeReason | null;
  exchange_size: string | null;
  outcome_reported_at: string | null;
  created_at: string;
}
export type PurchaseOutcomeStatus = "kept" | "returned" | "exchanged";
export type PurchaseOutcomeReason =
  | "fit_too_small"
  | "fit_too_large"
  | "quality_issue"
  | "style_preference"
  | "other";
export interface PurchaseOutcomeInput {
  outcome_status: PurchaseOutcomeStatus;
  outcome_reason?: PurchaseOutcomeReason | null;
  exchange_size?: string | null;
}
export type FitRating = "too_small" | "about_right" | "too_large";
export interface FitFeedback {
  id: number;
  profile_id: number;
  product_id: number;
  brand_id?: number | null;
  chart_revision?: number | null;
  has_tried?: boolean | null;
  purchased_size: string;
  recommended_size: string | null;
  recommendation_event_id: number | null;
  recommendation_chart_id: number | null;
  purchase_report_id: number | null;
  fit: FitRating;
  comment: string | null;
  created_at: string;
  updated_at: string;
}
export interface FeedbackOverview {
  product_id: number;
  feedback_count: number;
  too_small_count: number;
  about_right_count: number;
  too_large_count: number;
  too_small_percentage: number;
  about_right_percentage: number;
  too_large_percentage: number;
}
export interface FitChartRevision {
  chart_id: number;
  revision: number | null;
  fit_label: string;
}
export interface FitVersionEvidence {
  evidence_source: "self_reported" | "admin_verified_purchase";
  feedback_count: number;
  reported_outcome_count: number;
  kept_report_count: number;
  kept_units: number;
  returned_report_count: number;
  returned_units: number;
  exchanged_report_count: number;
  exchanged_units: number;
  outcome_reason_counts: Record<string, number>;
  too_small_count: number;
  about_right_count: number;
  too_large_count: number;
  about_right_percentage: number | null;
  recommended_size_feedback_count: number;
  recommended_size_purchased_count: number;
  recommended_size_purchase_match_percentage: number | null;
}
export interface FitVersionOutcome {
  engine_version: string;
  chart_revisions: FitChartRevision[];
  recommendation_event_count: number;
  feedback_count: number;
  evidence_breakdown: FitVersionEvidence[];
}
export interface FitVersionSummary {
  product_id: number;
  unattributed_feedback_count: number;
  outcomes: FitVersionOutcome[];
}
export interface GarmentMatchEvidence {
  feedback_count: number;
  too_small_count: number;
  about_right_count: number;
  too_large_count: number;
  about_right_percentage: number | null;
  is_small_sample: boolean;
}
export interface BrandAccuracyRow {
  brand_id: number;
  brand_name: string;
  chart_revision: number | null;
  product_n: number;
  product_right_percentage: number | null;
  product_is_small_sample: boolean;
  garment_match_n: number;
  garment_match_right_percentage: number | null;
  garment_match_is_small_sample: boolean;
}
export interface FitReviewItem {
  chart_id: number;
  brand_name: string;
  category_name: string;
  chart_revision: number;
  size_label: string;
  complaint_type: "too_small" | "too_large";
  distinct_user_count: number;
  evidence_source: "product" | "garment_match";
  total_responses_n: number;
  is_small_sample: boolean;
  message: string;
}
export interface ChartQualitySizeInsight {
  size_label: string;
  recommendation_count: number;
  feedback_count: number;
  is_small_sample?: boolean;
  evidence_breakdown: FitVersionEvidence[];
  garment_match_evidence?: GarmentMatchEvidence;
}
export interface ChartQualityRevision {
  chart_id: number;
  brand_name: string;
  category_name: string;
  gender: string;
  chart_status: "draft" | "verified";
  chart_revision: number | null;
  current_revision: number;
  is_current_revision: boolean;
  fit_label: string;
  engine_version: string | null;
  recommendation_event_count: number;
  feedback_count: number;
  garment_match_feedback_count?: number;
  is_small_sample?: boolean;
  size_insights: ChartQualitySizeInsight[];
}
export interface AdminChartQualitySummary {
  total_chart_count: number;
  limit: number;
  offset: number;
  unattributed_feedback_count: number;
  chart_revisions: ChartQualityRevision[];
  brand_accuracy?: BrandAccuracyRow[];
  review_items?: FitReviewItem[];
}
export interface AppNotification {
  id: number;
  notification_type: string;
  title: string;
  message: string;
  resource_type: string | null;
  resource_id: number | null;
  read_at: string | null;
  created_at: string;
}
