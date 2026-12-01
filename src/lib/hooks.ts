"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "./api";
import type {
  Brand, BrandInput, Category, CategoryKind, ChartGender, ChartRowIn, ChartStatus,
  Measurement, MeasurementValues, Profile, ProfileInput, RecommendationResponse,
  SizeChart, SizeChartCreate, User,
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

export const useMeasurements = (id: number) =>
  useQuery({
    queryKey: ["profiles", id, "measurements"],
    queryFn: () => api<Measurement[]>(`/profiles/${id}/measurements`, { query: { limit: 50 } }),
  });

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

export function useCreateChart() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: SizeChartCreate) => api<SizeChart>("/size-charts", { method: "POST", body: data }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["size-charts"] }),
  });
}

/** Update details, replace rows, verify, or delete a chart. */
export function useChartActions(id: number) {
  const qc = useQueryClient();
  const refresh = (chart?: SizeChart) => {
    if (chart) qc.setQueryData(["size-chart", id], chart);
    qc.invalidateQueries({ queryKey: ["size-charts"] });
  };
  return {
    update: useMutation({
      mutationFn: (data: { fit_label?: string; notes?: string | null }) =>
        api<SizeChart>(`/size-charts/${id}`, { method: "PATCH", body: data }),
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
