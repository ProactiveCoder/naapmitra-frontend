"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "./api";
import type {
  Brand, BrandInput, BrandSizeMatrixResponse, Category, CategoryKind, ChartGender, ChartRowIn, ChartSource, ChartStatus,
  Dimension, DimensionMode, EaseRules, FitPassport, GarmentCompareResponse, GarmentMatchFeedback,
  Measurement, MeasurementBasis, MeasurementValues, Profile, ProfileInput,
  ProfileMeasurementExport, RecommendationResponse, SavedGarment, SavedGarmentInput,
  SizeChart, SizeChartCreate, SizeChartRevision, SizeChartTestRequest,
  SizeChartTestResponse, StyleInspiration, StyleInspirationInput, StyleMatchRequest, StyleMatchResponse,
  User, Product, ProductInput, WishlistItem,
  ProductRecommendation, PurchaseReport, PurchaseOutcomeInput, FitFeedback, FitRating, FeedbackOverview,
  AdminChartQualitySummary, AppNotification, Role, ProductUpdate, FitVersionSummary,
} from "./types";

const MAX = 200; // backend page-size ceiling

// ---------- Session ----------
export const useMe = () => useQuery({ queryKey: ["me"], queryFn: () => api<User>("/auth/me") });

// ---------- Profiles & measurements ----------
export const useProfiles = () =>
  useQuery({ queryKey: ["profiles"], queryFn: () => api<Profile[]>("/profiles") });

export const useProfile = (id: number) =>
  useQuery({ queryKey: ["profiles", id], queryFn: () => api<Profile>(`/profiles/${id}`) });

export const useCurrentMeasurements = (id: number) =>
  useQuery({
    queryKey: ["profiles", id, "current"],
    queryFn: () => api<MeasurementValues>(`/profiles/${id}/measurements/current`),
  });

export const useFitPassport = (id: number) =>
  useQuery({
    queryKey: ["profiles", id, "fit-passport"],
    queryFn: () => api<FitPassport>(`/profiles/${id}/fit-passport`),
  });

export const useMeasurements = (id: number) =>
  useQuery({
    queryKey: ["profiles", id, "measurements"],
    queryFn: () => api<Measurement[]>(`/profiles/${id}/measurements`, { query: { limit: 50 } }),
  });

export function useExportMeasurements(profileId: number) {
  return useMutation({
    mutationFn: () =>
      api<ProfileMeasurementExport>(`/profiles/${profileId}/measurements/export`),
  });
}

export function useSaveProfile(id?: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: ProfileInput) =>
      id
        ? api<Profile>(`/profiles/${id}`, { method: "PATCH", body: data })
        : api<Profile>("/profiles", { method: "POST", body: data }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["profiles"] }),
  });
}

export function useDeleteProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => api(`/profiles/${id}`, { method: "DELETE" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["profiles"] }),
  });
}

export function useAddMeasurement(profileId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: MeasurementValues) =>
      api<Measurement>(`/profiles/${profileId}/measurements`, { method: "POST", body: data }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["profiles", profileId] }),
  });
}

// ---------- Master data ----------
export const useBrands = (opts: { q?: string; includeInactive?: boolean } = {}) =>
  useQuery({
    queryKey: ["brands", opts],
    queryFn: () =>
      api<Brand[]>("/brands", {
        query: { q: opts.q, include_inactive: opts.includeInactive, limit: MAX },
      }),
  });

export const useCategories = () =>
  useQuery({ queryKey: ["categories"], queryFn: () => api<Category[]>("/categories") });

export function useSaveBrand(id?: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: BrandInput) =>
      id
        ? api<Brand>(`/brands/${id}`, { method: "PATCH", body: data })
        : api<Brand>("/brands", { method: "POST", body: data }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["brands"] }),
  });
}

export function useDeleteBrand() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => api(`/brands/${id}`, { method: "DELETE" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["brands"] }),
  });
}

export function useSaveCategory(id?: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: { name?: string; kind?: CategoryKind }) =>
      id
        ? api<Category>(`/categories/${id}`, { method: "PATCH", body: data })
        : api<Category>("/categories", { method: "POST", body: data }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["categories"] }),
  });
}

export function useDeleteCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => api(`/categories/${id}`, { method: "DELETE" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["categories"] }),
  });
}

// ---------- Size charts ----------
export interface ChartFilters {
  brand_id?: number;
  category_id?: number;
  gender?: ChartGender;
  status?: ChartStatus;
}

export const useSizeCharts = (filters: ChartFilters = {}) =>
  useQuery({
    queryKey: ["size-charts", filters],
    queryFn: () => api<SizeChart[]>("/size-charts", { query: { ...filters, limit: MAX } }),
  });

export const useSizeChart = (id: number) =>
  useQuery({ queryKey: ["size-chart", id], queryFn: () => api<SizeChart>(`/size-charts/${id}`) });

export const useChartRevisions = (id: number) =>
  useQuery({
    queryKey: ["size-chart", id, "revisions"],
    queryFn: () => api<SizeChartRevision[]>(`/size-charts/${id}/revisions`),
  });

export function useCreateChart() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: SizeChartCreate) => api<SizeChart>("/size-charts", { method: "POST", body: data }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["size-charts"] }),
  });
}

/** Update details, guidance/ease, replace rows, verify, discard draft, rollback, test, or delete a chart. */
export function useChartActions(id: number) {
  const qc = useQueryClient();
  const refresh = (chart?: SizeChart) => {
    if (chart) qc.setQueryData(["size-chart", id], chart);
    qc.invalidateQueries({ queryKey: ["size-charts"] });
    qc.invalidateQueries({ queryKey: ["size-chart", id, "revisions"] });
  };
  return {
    update: useMutation({
      mutationFn: (data: {
        fit_label?: string;
        source?: ChartSource;
        source_url?: string | null;
        notes?: string | null;
      }) => api<SizeChart>(`/size-charts/${id}`, { method: "PATCH", body: data }),
      onSuccess: refresh,
    }),
    updateGuidance: useMutation({
      mutationFn: (data: {
        measurement_basis: MeasurementBasis;
        dimension_modes?: Partial<Record<Dimension, DimensionMode>> | null;
        ease_rules?: EaseRules | null;
      }) => api<SizeChart>(`/size-charts/${id}/guidance`, { method: "PUT", body: data }),
      onSuccess: refresh,
    }),
    replaceRows: useMutation({
      mutationFn: (rows: ChartRowIn[]) =>
        api<SizeChart>(`/size-charts/${id}/rows`, { method: "PUT", body: { rows } }),
      onSuccess: refresh,
    }),
    verify: useMutation({
      mutationFn: () => api<SizeChart>(`/size-charts/${id}/verify`, { method: "POST" }),
      onSuccess: refresh,
    }),
    discardDraft: useMutation({
      mutationFn: () => api<SizeChart>(`/size-charts/${id}/discard-draft`, { method: "POST" }),
      onSuccess: refresh,
    }),
    rollback: useMutation({
      mutationFn: (revision: number) =>
        api<SizeChart>(`/size-charts/${id}/revisions/${revision}/rollback`, { method: "POST" }),
      onSuccess: refresh,
    }),
    testChart: useMutation({
      mutationFn: (data: SizeChartTestRequest) =>
        api<SizeChartTestResponse>(`/size-charts/${id}/test`, { method: "POST", body: data }),
    }),
    remove: useMutation({
      mutationFn: () => api(`/size-charts/${id}`, { method: "DELETE" }),
      onSuccess: () => refresh(),
    }),
  };
}

// ---------- Recommendation ----------
export interface RecommendParams {
  profile_id: number;
  brand_id: number;
  category_id: number;
  fit_label?: string;
}

export const useRecommendation = (params: RecommendParams | null) =>
  useQuery({
    queryKey: ["recommend", params],
    enabled: params !== null,
    retry: false,
    queryFn: () => api<RecommendationResponse>("/recommend", { query: { ...params } }),
  });

export interface BrandMatrixParams {
  profile_id: number;
  category_id: number;
  fit_label?: string;
}

export const useBrandMatrix = (params: BrandMatrixParams | null) =>
  useQuery({
    queryKey: ["recommend", "brand-matrix", params],
    enabled: params !== null,
    retry: false,
    queryFn: () => api<BrandSizeMatrixResponse>("/recommend/brand-matrix", { query: { ...params } }),
  });

export function useStyleMatch() {
  return useMutation({
    mutationFn: (data: StyleMatchRequest) =>
      api<StyleMatchResponse>("/style-inspirations/match", { method: "POST", body: data }),
  });
}

export function useDeleteMyAccount() {
  return useMutation({
    mutationFn: () => api("/auth/me", { method: "DELETE" }),
  });
}

// ---------- Fits Like My Shirt ----------
export const useSavedGarments = (categoryId?: number) =>
  useQuery({
    queryKey: ["garments", categoryId],
    queryFn: () => api<SavedGarment[]>("/garments", { query: { category_id: categoryId } }),
  });

export function useSaveGarment(id?: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: SavedGarmentInput) =>
      id
        ? api<SavedGarment>(`/garments/${id}`, { method: "PATCH", body: data })
        : api<SavedGarment>("/garments", { method: "POST", body: data }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["garments"] }),
  });
}

export function useDeleteGarment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => api(`/garments/${id}`, { method: "DELETE" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["garments"] }),
  });
}

export function useCompareGarment(garmentId: number) {
  return useMutation({
    mutationFn: (data: { brand_id?: number; chart_id?: number } = {}) =>
      api<GarmentCompareResponse>(`/garments/${garmentId}/compare`, { method: "POST", body: data }),
  });
}

export function useSaveGarmentFeedback(garmentId: number) {
  return useMutation({
    mutationFn: (data: {
      chart_id: number;
      chart_revision: number;
      recommended_size: string;
      has_tried: true;
      fit: FitRating;
      comment?: string | null;
    }) => api<GarmentMatchFeedback>(`/garments/${garmentId}/feedback`, { method: "POST", body: data }),
  });
}

// ---------- Products, moderation, and customer outcomes ----------
export interface ProductFilters {
  q?: string;
  brand_id?: number;
  category_id?: number;
  status?: string;
}

export const useProducts = (filters: ProductFilters = {}) =>
  useQuery({
    queryKey: ["products", filters],
    queryFn: () => api<Product[]>("/products", { query: { ...filters, limit: MAX } }),
  });

export const useProduct = (id: number) =>
  useQuery({
    queryKey: ["product", id],
    enabled: Number.isSafeInteger(id) && id > 0,
    queryFn: () => api<Product>(`/products/${id}`),
  });

export const useMyProducts = () =>
  useQuery({ queryKey: ["products", "mine"], queryFn: () => api<Product[]>("/products/mine") });

export function useSaveProduct(id?: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: ProductInput | ProductUpdate) =>
      id
        ? api<Product>(`/products/${id}`, { method: "PATCH", body: data })
        : api<Product>("/products", { method: "POST", body: data }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["products"] });
      qc.invalidateQueries({ queryKey: ["product", id] });
    },
  });
}

export function useDeleteProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => api(`/products/${id}`, { method: "DELETE" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["products"] }),
  });
}

export function useReviewProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status, review_note }: { id: number; status: "published" | "rejected"; review_note?: string }) =>
      api<Product>(`/products/${id}/review`, { method: "PATCH", body: { status, review_note } }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["products"] }),
  });
}

export const useWishlist = (profileId?: number) =>
  useQuery({
    queryKey: ["wishlist", profileId],
    queryFn: () => api<WishlistItem[]>("/wishlist", { query: { profile_id: profileId, limit: MAX } }),
  });

export function useSaveWishlist() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ productId, profileId }: { productId: number; profileId: number }) =>
      api<WishlistItem>(`/products/${productId}/wishlist`, { method: "POST", body: { profile_id: profileId } }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["wishlist"] }),
  });
}

export function useRemoveWishlist() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => api(`/wishlist/${id}`, { method: "DELETE" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["wishlist"] }),
  });
}

export const useStyleInspirations = (profileId?: number) =>
  useQuery({
    queryKey: ["style-inspirations", profileId],
    queryFn: () =>
      api<StyleInspiration[]>("/style-inspirations", {
        query: { profile_id: profileId, limit: MAX },
      }),
  });

export function useSaveStyleInspiration(id?: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: StyleInspirationInput) =>
      id
        ? api<StyleInspiration>(`/style-inspirations/${id}`, {
            method: "PATCH",
            body: data,
          })
        : api<StyleInspiration>("/style-inspirations", {
            method: "POST",
            body: data,
          }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["style-inspirations"] }),
  });
}

export function useDeleteStyleInspiration() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) =>
      api(`/style-inspirations/${id}`, { method: "DELETE" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["style-inspirations"] }),
  });
}

export function useTrackedRecommendation(productId: number) {
  return useMutation({
    mutationFn: ({ profileId, fitLabel }: { profileId: number; fitLabel?: string }) =>
      api<ProductRecommendation>(`/recommend/products/${productId}`, {
        method: "POST",
        body: { profile_id: profileId, fit_label: fitLabel },
      }),
  });
}

export const usePurchaseReports = (profileId?: number) =>
  useQuery({
    queryKey: ["purchase-reports", profileId],
    queryFn: () => api<PurchaseReport[]>("/purchase-reports/mine", { query: { profile_id: profileId, limit: MAX } }),
  });

export function useCreatePurchaseReport() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ productId, profileId, purchasedSize, purchaseDate, quantity }: {
      productId: number; profileId: number; purchasedSize: string; purchaseDate?: string; quantity: number;
    }) => api<PurchaseReport>(`/products/${productId}/purchase-reports`, {
      method: "POST",
      body: { profile_id: profileId, purchased_size: purchasedSize, purchase_date: purchaseDate || null, quantity },
    }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["purchase-reports"] }),
  });
}

export function useDeletePurchaseReport() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => api(`/purchase-reports/${id}`, { method: "DELETE" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["purchase-reports"] }),
  });
}

export function useUpdatePurchaseOutcome() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ reportId, outcome }: { reportId: number; outcome: PurchaseOutcomeInput }) =>
      api<PurchaseReport>(`/purchase-reports/${reportId}/outcome`, {
        method: "PATCH",
        body: outcome,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["purchase-reports"] });
      qc.invalidateQueries({ queryKey: ["fit-version-summary"] });
    },
  });
}

export const useMyFeedback = (productId: number, profileId?: number) =>
  useQuery({
    queryKey: ["feedback", productId, profileId],
    enabled: profileId !== undefined,
    queryFn: () => api<FitFeedback | null>(`/products/${productId}/feedback/mine`, { query: { profile_id: profileId } }),
  });

export const useFeedbackOverview = (productId: number) =>
  useQuery({
    queryKey: ["feedback-overview", productId],
    queryFn: () => api<FeedbackOverview>(`/products/${productId}/feedback/overview`),
  });

export const useFitVersionSummary = (productId: number) =>
  useQuery({
    queryKey: ["fit-version-summary", productId],
    enabled: Number.isSafeInteger(productId) && productId > 0,
    queryFn: () =>
      api<FitVersionSummary>(`/products/${productId}/feedback/version-summary`),
  });

export const useAdminChartQuality = (filters: {
  brand_id?: number;
  category_id?: number;
  status?: "draft" | "verified";
  limit?: number;
  offset?: number;
} = {}) =>
  useQuery({
    queryKey: ["admin-chart-quality", filters],
    queryFn: () =>
      api<AdminChartQualitySummary>("/admin/size-chart-quality", {
        query: { ...filters, limit: filters.limit ?? 25 },
      }),
  });

export function useSaveFeedback(productId: number, feedbackId?: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: {
      profile_id?: number; purchased_size?: string; recommended_size?: string | null;
      recommendation_event_id?: number | null; purchase_report_id?: number | null;
      recommendation_chart_id?: number | null;
      has_tried?: true;
      fit?: FitRating; comment?: string | null;
    }) => feedbackId
      ? api<FitFeedback>(`/products/${productId}/feedback/${feedbackId}`, { method: "PATCH", body: data })
      : api<FitFeedback>(`/products/${productId}/feedback`, { method: "POST", body: data }),
    onSuccess: (_data, variables) => {
      qc.invalidateQueries({ queryKey: ["feedback", productId, variables.profile_id] });
      qc.invalidateQueries({ queryKey: ["feedback-overview", productId] });
      qc.invalidateQueries({ queryKey: ["fit-version-summary", productId] });
    },
  });
}

export const useNotifications = () =>
  useQuery({
    queryKey: ["notifications"],
    queryFn: () => api<AppNotification[]>("/notifications", { query: { limit: MAX } }),
  });

export function useNotificationActions() {
  const qc = useQueryClient();
  const refresh = () => qc.invalidateQueries({ queryKey: ["notifications"] });
  return {
    markRead: useMutation({
      mutationFn: (id: number) => api<AppNotification>(`/notifications/${id}/read`, { method: "POST" }),
      onSuccess: refresh,
    }),
    markAllRead: useMutation({
      mutationFn: () => api<{ updated_count: number }>("/notifications/read-all", { method: "POST" }),
      onSuccess: refresh,
    }),
    remove: useMutation({
      mutationFn: (id: number) => api(`/notifications/${id}`, { method: "DELETE" }),
      onSuccess: refresh,
    }),
  };
}

export const useAdminUsers = (filters: {
  role?: Role;
  is_active?: boolean;
  q?: string;
  offset?: number;
} = {}) =>
  useQuery({
    queryKey: ["admin-users", filters],
    queryFn: () => api<User[]>("/auth/users", { query: { ...filters, limit: MAX } }),
  });

function useInvalidateAdminUsers() {
  const qc = useQueryClient();
  return () => qc.invalidateQueries({ queryKey: ["admin-users"] });
}

export function useCreateAdminUser() {
  const invalidate = useInvalidateAdminUsers();
  return useMutation({
    mutationFn: (data: {
      name: string;
      email: string;
      temporary_password: string;
      role: "user" | "merchant";
    }) => api<User>("/auth/users", { method: "POST", body: data }),
    onSuccess: invalidate,
  });
}

export function useUpdateAdminUser() {
  const invalidate = useInvalidateAdminUsers();
  return useMutation({
    mutationFn: ({ userId, name, email }: {
      userId: number;
      name: string;
      email: string;
    }) => api<User>(`/auth/users/${userId}`, { method: "PATCH", body: { name, email } }),
    onSuccess: invalidate,
  });
}

export function useAssignUserRole() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, role }: { userId: number; role: "user" | "merchant" }) =>
      api<User>(`/auth/users/${userId}/role`, { method: "PATCH", body: { role } }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-users"] });
      qc.invalidateQueries({ queryKey: ["notifications"] });
    },
  });
}

export function useUpdateAdminUserStatus() {
  const invalidate = useInvalidateAdminUsers();
  return useMutation({
    mutationFn: ({ userId, is_active }: { userId: number; is_active: boolean }) =>
      api<User>(`/auth/users/${userId}/status`, {
        method: "PATCH",
        body: { is_active },
      }),
    onSuccess: invalidate,
  });
}

export function useResetAdminUserPassword() {
  const invalidate = useInvalidateAdminUsers();
  return useMutation({
    mutationFn: ({ userId, temporary_password }: {
      userId: number;
      temporary_password: string;
    }) => api<User>(`/auth/users/${userId}/temporary-password`, {
      method: "POST",
      body: { temporary_password },
    }),
    onSuccess: invalidate,
  });
}

export interface AuditEvent {
  id: number;
  actor_user_id: number | null;
  action: string;
  entity_type: string;
  entity_id: number | null;
  details: Record<string, unknown>;
  created_at: string;
}

export const useAuditEvents = () =>
  useQuery({
    queryKey: ["audit-events"],
    queryFn: () => api<AuditEvent[]>("/admin/audit-events", { query: { limit: MAX } }),
  });
