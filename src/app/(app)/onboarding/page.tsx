"use client";

import clsx from "clsx";
import {
  ArrowLeft,
  ArrowRight,
  BookmarkCheck,
  Check,
  CheckCircle2,
  Ruler,
  Shirt,
  Table2,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { useToast } from "@/components/providers";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorNote,
  Field,
  Input,
  PageHeader,
  Select,
  Spinner,
} from "@/components/ui";
import { cap } from "@/lib/format";
import {
  useAddMeasurement,
  useBrands,
  useCategories,
  useCurrentMeasurements,
  useMe,
  useProfiles,
  useSaveProfile,
  useSizeCharts,
} from "@/lib/hooks";
import {
  cmToIn,
  formatMeasurement,
  getDisplayBounds,
  inToCm,
  readStoredUnit,
  toCanonicalValue,
  writeStoredUnit,
  type LengthUnit,
} from "@/lib/measurement-units";
import { DIMENSION_LABEL, MEASUREMENT_FIELDS } from "@/lib/measurements";
import { ONBOARDING_COPY, type OnboardingLang } from "@/lib/onboarding-copy";
import {
  clearOnboardingState,
  readOnboardingState,
  writeOnboardingState,
  type OnboardingPath,
  type OnboardingState,
  type OnboardingStep,
} from "@/lib/onboarding-storage";
import type { Dimension, FitPref, Gender, MeasurementValues, Profile, SizeChart } from "@/lib/types";

type MeasureStepKey = "chest" | "shoulder" | "waist";

const MEASURE_ORDER: Array<{
  step: MeasureStepKey;
  fieldKey: "chest_cm" | "shoulder_cm" | "waist_cm";
  requiredHint: boolean;
}> = [
  { step: "chest", fieldKey: "chest_cm", requiredHint: true },
  { step: "shoulder", fieldKey: "shoulder_cm", requiredHint: false },
  { step: "waist", fieldKey: "waist_cm", requiredHint: false },
];

const BODY_PROGRESS_INDEX: Record<OnboardingStep, number> = {
  choose: 0,
  profile: 1,
  chest: 2,
  shoulder: 3,
  waist: 4,
  quick_start: 1,
  done: 5,
};

function getFieldMeta(key: "chest_cm" | "shoulder_cm" | "waist_cm") {
  return MEASUREMENT_FIELDS.find((f) => f.key === key)!;
}

export default function OnboardingPage() {
  const router = useRouter();
  const toast = useToast();
  const me = useMe();
  const profiles = useProfiles();

  const [lang, setLang] = useState<OnboardingLang>("en");
  const [unit, setUnit] = useState<LengthUnit>("cm");
  const [step, setStep] = useState<OnboardingStep>("choose");
  const [path, setPath] = useState<OnboardingPath>(null);
  const [profileId, setProfileId] = useState<number | null>(null);
  const [skippedSteps, setSkippedSteps] = useState<MeasureStepKey[]>([]);
  const [resumeCandidate, setResumeCandidate] = useState<OnboardingState | null>(null);
  const [hydratedUserId, setHydratedUserId] = useState<number | null>(null);

  const copy = ONBOARDING_COPY[lang];
  const userId = me.data?.id ?? null;

  // Load saved display unit and per-user resume state once user session arrives
  useEffect(() => {
    const storedUnit = readStoredUnit();
    setUnit(storedUnit);
  }, []);

  useEffect(() => {
    if (!userId || hydratedUserId === userId) return;
    setHydratedUserId(userId);
    const saved = readOnboardingState(userId);
    if (!saved) return;
    setLang(saved.lang);
    setUnit(saved.unit);
    if (saved.step !== "choose" && saved.step !== "done") {
      setResumeCandidate(saved);
    }
  }, [userId, hydratedUserId]);

  // Reconcile saved profileId if profiles loaded and saved profile was deleted
  useEffect(() => {
    if (!profiles.data || !resumeCandidate?.profileId) return;
    const stillExists = profiles.data.some((p) => p.id === resumeCandidate.profileId);
    if (!stillExists) {
      setResumeCandidate((prev) => (prev ? { ...prev, profileId: null, step: "profile" } : null));
    }
  }, [profiles.data, resumeCandidate?.profileId]);

  function persist(next: {
    profileId?: number | null;
    path?: OnboardingPath;
    step?: OnboardingStep;
    lang?: OnboardingLang;
    unit?: LengthUnit;
    skippedSteps?: MeasureStepKey[];
  }) {
    if (!userId) return;
    writeOnboardingState(userId, {
      profileId: next.profileId !== undefined ? next.profileId : profileId,
      path: next.path !== undefined ? next.path : path,
      step: next.step !== undefined ? next.step : step,
      lang: next.lang !== undefined ? next.lang : lang,
      unit: next.unit !== undefined ? next.unit : unit,
      skippedSteps: next.skippedSteps !== undefined ? next.skippedSteps : skippedSteps,
    });
  }

  function changeLang(next: OnboardingLang) {
    setLang(next);
    persist({ lang: next });
  }

  function changeUnit(next: LengthUnit) {
    setUnit(next);
    writeStoredUnit(next);
    persist({ unit: next });
  }

  function resumeSaved() {
    if (!resumeCandidate) return;
    setPath(resumeCandidate.path);
    setProfileId(resumeCandidate.profileId);
    setSkippedSteps(resumeCandidate.skippedSteps);
    setStep(resumeCandidate.step);
    setLang(resumeCandidate.lang);
    setUnit(resumeCandidate.unit);
    setResumeCandidate(null);
  }

  function startFresh() {
    if (userId) clearOnboardingState(userId);
    setResumeCandidate(null);
    setPath(null);
    setProfileId(null);
    setSkippedSteps([]);
    setStep("choose");
  }

  function chooseBodyPath() {
    setResumeCandidate(null);
    setPath("body");
    setStep("profile");
    persist({ path: "body", step: "profile" });
  }

  function chooseQuickStartPath() {
    setResumeCandidate(null);
    setPath("quick_start");
    setStep("quick_start");
    persist({ path: "quick_start", step: "quick_start" });
  }

  function saveAndFinishLater() {
    persist({});
    toast(lang === "hi" ? "आपकी प्रगति सेव हो गई।" : "Progress saved — come back anytime.");
    router.push("/dashboard");
  }

  function goToStep(next: OnboardingStep, nextProfileId?: number | null, nextSkipped?: MeasureStepKey[]) {
    setStep(next);
    if (nextProfileId !== undefined) setProfileId(nextProfileId);
    if (nextSkipped !== undefined) setSkippedSteps(nextSkipped);
    persist({
      step: next,
      profileId: nextProfileId !== undefined ? nextProfileId : profileId,
      skippedSteps: nextSkipped !== undefined ? nextSkipped : skippedSteps,
    });
  }

  const activeProfile = useMemo(
    () => profiles.data?.find((p) => p.id === profileId) ?? null,
    [profiles.data, profileId],
  );

  const isBodyStep = step === "profile" || step === "chest" || step === "shoulder" || step === "waist" || step === "done";
  const progressCurrent = BODY_PROGRESS_INDEX[step];
  const progressTotal = 5;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        title={copy.pageTitle}
        description={copy.pageDescription}
        actions={
          <>
            <div
              className="inline-flex rounded-md border border-paper-line bg-white p-0.5 text-xs font-semibold"
              role="group"
              aria-label={copy.langLabel}
            >
              {(
                [
                  ["en", "EN"],
                  ["hi", "हिंदी"],
                ] as const
              ).map(([code, label]) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => changeLang(code)}
                  className={clsx(
                    "rounded px-2.5 py-1.5 transition",
                    lang === code ? "bg-brand text-white" : "text-ink-soft hover:text-ink",
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
            <div
              className="inline-flex rounded-md border border-paper-line bg-white p-0.5 text-xs font-semibold"
              role="group"
              aria-label={copy.unitLabel}
            >
              {(["cm", "in"] as const).map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => changeUnit(opt)}
                  className={clsx(
                    "rounded px-2.5 py-1.5 uppercase transition",
                    unit === opt ? "bg-brand text-white" : "text-ink-soft hover:text-ink",
                  )}
                >
                  {opt}
                </button>
              ))}
            </div>
          </>
        }
      />

      <ErrorNote error={me.error ?? profiles.error} />

      {resumeCandidate && step === "choose" && (
        <Card className="flex flex-wrap items-center justify-between gap-4 border-brand/20 bg-brand-soft p-4">
          <div className="flex items-start gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand text-tape">
              <BookmarkCheck className="h-5 w-5" aria-hidden />
            </span>
            <div>
              <p className="font-display text-sm font-bold text-ink">{copy.resumeTitle}</p>
              <p className="mt-0.5 text-xs text-ink-soft">
                {copy.resumeBody(copy.stepLabels[resumeCandidate.step])}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={startFresh}>
              {copy.startFreshCta}
            </Button>
            <Button onClick={resumeSaved}>{copy.resumeCta}</Button>
          </div>
        </Card>
      )}

      {isBodyStep && path === "body" && (
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
            <span className="uppercase tracking-wider text-brand">
              {copy.stepOf(progressCurrent, progressTotal)} · {copy.stepLabels[step]}
            </span>
            {activeProfile && (
              <span className="text-ink-mute">
                {activeProfile.label} · {cap(activeProfile.fit_pref)} fit
              </span>
            )}
          </div>
          <div
            className="h-2 w-full overflow-hidden rounded-full bg-paper-line"
            role="progressbar"
            aria-valuenow={progressCurrent}
            aria-valuemin={1}
            aria-valuemax={progressTotal}
          >
            <div
              className="h-full bg-brand transition-all duration-200"
              style={{ width: `${(progressCurrent / progressTotal) * 100}%` }}
            />
          </div>
        </div>
      )}

      {step === "choose" && (
        <div className="space-y-6">
          <section className="rounded-2xl bg-brand p-6 text-white sm:p-8">
            <p className="text-xs font-bold uppercase tracking-[.18em] text-tape">
              {copy.welcomeEyebrow}
            </p>
            <h2 className="mt-2 font-display text-2xl font-semibold leading-tight tracking-tight sm:text-3xl">
              {copy.welcomeHeading}
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-white/80">{copy.welcomeSub}</p>
            <div className="ruler mt-6 text-tape/50" aria-hidden />
          </section>

          <section className="grid gap-4 md:grid-cols-3">
            <Card className="flex flex-col justify-between p-5">
              <div>
                <div className="grid h-11 w-11 place-items-center rounded-xl bg-brand-soft text-brand">
                  <Ruler className="h-5 w-5" aria-hidden />
                </div>
                <p className="mt-4 text-[10px] font-bold uppercase tracking-[.14em] text-ink-mute">
                  {copy.pathBodyMeta}
                </p>
                <h3 className="mt-1 font-display text-lg font-semibold text-ink">
                  {copy.pathBodyTitle}
                </h3>
                <p className="mt-1.5 text-sm leading-6 text-ink-soft">{copy.pathBodyDesc}</p>
              </div>
              <Button className="mt-5 w-full" onClick={chooseBodyPath}>
                {copy.pathBodyCta} <ArrowRight className="h-4 w-4" aria-hidden />
              </Button>
            </Card>

            <Card className="flex flex-col justify-between p-5">
              <div>
                <div className="grid h-11 w-11 place-items-center rounded-xl bg-brand-soft text-brand">
                  <Shirt className="h-5 w-5" aria-hidden />
                </div>
                <p className="mt-4 text-[10px] font-bold uppercase tracking-[.14em] text-ink-mute">
                  {copy.pathShirtMeta}
                </p>
                <h3 className="mt-1 font-display text-lg font-semibold text-ink">
                  {copy.pathShirtTitle}
                </h3>
                <p className="mt-1.5 text-sm leading-6 text-ink-soft">{copy.pathShirtDesc}</p>
              </div>
              <Link href="/fits-like-my-shirt" className="mt-5 block">
                <Button variant="secondary" className="w-full">
                  {copy.pathShirtCta} <ArrowRight className="h-4 w-4" aria-hidden />
                </Button>
              </Link>
            </Card>

            <Card className="flex flex-col justify-between p-5">
              <div>
                <div className="grid h-11 w-11 place-items-center rounded-xl bg-tape-wash text-ink">
                  <Table2 className="h-5 w-5" aria-hidden />
                </div>
                <p className="mt-4 text-[10px] font-bold uppercase tracking-[.14em] text-ink-mute">
                  {copy.pathQuickMeta}
                </p>
                <h3 className="mt-1 font-display text-lg font-semibold text-ink">
                  {copy.pathQuickTitle}
                </h3>
                <p className="mt-1.5 text-sm leading-6 text-ink-soft">{copy.pathQuickDesc}</p>
              </div>
              <Button variant="secondary" className="mt-5 w-full" onClick={chooseQuickStartPath}>
                {copy.pathQuickCta} <ArrowRight className="h-4 w-4" aria-hidden />
              </Button>
            </Card>
          </section>

          <p className="rounded-lg border border-paper-line bg-white px-4 py-3 text-xs leading-5 text-ink-mute">
            {copy.privacyNote}
          </p>
        </div>
      )}

      {step === "profile" && (
        <ProfileStep
          copy={copy}
          lang={lang}
          profiles={profiles.data ?? []}
          profilesLoading={profiles.isLoading}
          selectedProfileId={profileId}
          onBack={() => goToStep("choose")}
          onSaveLater={saveAndFinishLater}
          onProfileReady={(id) => goToStep("chest", id)}
        />
      )}

      {(step === "chest" || step === "shoulder" || step === "waist") && profileId && (
        <MeasureStep
          key={`${profileId}-${step}`}
          copy={copy}
          stepKey={step}
          profileId={profileId}
          unit={unit}
          onUnitChange={changeUnit}
          onBack={() => {
            if (step === "chest") goToStep("profile");
            else if (step === "shoulder") goToStep("chest");
            else goToStep("shoulder");
          }}
          onSaveLater={saveAndFinishLater}
          onSaved={() => {
            const cleanedSkipped = skippedSteps.filter((s) => s !== step);
            toast(
              lang === "hi"
                ? `${copy.dimLabels[MEASURE_ORDER.find((m) => m.step === step)!.fieldKey]} सेव हो गया।`
                : `${copy.dimLabels[MEASURE_ORDER.find((m) => m.step === step)!.fieldKey]} saved.`,
            );
            if (step === "chest") goToStep("shoulder", profileId, cleanedSkipped);
            else if (step === "shoulder") goToStep("waist", profileId, cleanedSkipped);
            else goToStep("done", profileId, cleanedSkipped);
          }}
          onSkip={() => {
            const nextSkipped = skippedSteps.includes(step)
              ? skippedSteps
              : [...skippedSteps, step];
            if (step === "chest") goToStep("shoulder", profileId, nextSkipped);
            else if (step === "shoulder") goToStep("waist", profileId, nextSkipped);
            else goToStep("done", profileId, nextSkipped);
          }}
        />
      )}

      {step === "quick_start" && (
        <QuickStartStep
          copy={copy}
          unit={unit}
          onBack={() => goToStep("choose")}
          onMeasureBody={chooseBodyPath}
        />
      )}

      {step === "done" && profileId && (
        <SummaryStep
          copy={copy}
          profileId={profileId}
          unit={unit}
          onBackToMeasure={() => goToStep("chest", profileId)}
          onStartFresh={startFresh}
          onClearResume={() => {
            if (userId) clearOnboardingState(userId);
          }}
        />
      )}
    </div>
  );
}

function ProfileStep({
  copy,
  lang,
  profiles,
  profilesLoading,
  selectedProfileId,
  onBack,
  onSaveLater,
  onProfileReady,
}: {
  copy: (typeof ONBOARDING_COPY)["en"];
  lang: OnboardingLang;
  profiles: Profile[];
  profilesLoading: boolean;
  selectedProfileId: number | null;
  onBack: () => void;
  onSaveLater: () => void;
  onProfileReady: (profileId: number) => void;
}) {
  const save = useSaveProfile();
  const defaultExisting =
    selectedProfileId ?? profiles.find((p) => p.is_default)?.id ?? profiles[0]?.id ?? null;

  const [mode, setMode] = useState<"existing" | "new">(profiles.length > 0 ? "existing" : "new");
  const [chosenId, setChosenId] = useState<string>(defaultExisting ? String(defaultExisting) : "");
  const [label, setLabel] = useState(lang === "hi" ? "मैं" : "Me");
  const [gender, setGender] = useState<Gender>("male");
  const [birthYear, setBirthYear] = useState("");
  const [fitPref, setFitPref] = useState<FitPref>("regular");
  const [isDefault, setIsDefault] = useState(profiles.length === 0);
  const [clientError, setClientError] = useState<string | null>(null);

  useEffect(() => {
    if (profiles.length > 0 && !chosenId) {
      const def = profiles.find((p) => p.is_default)?.id ?? profiles[0].id;
      setChosenId(String(def));
      setMode("existing");
    }
  }, [profiles, chosenId]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setClientError(null);
    if (mode === "existing" && chosenId) {
      onProfileReady(Number(chosenId));
      return;
    }
    const trimmed = label.trim();
    if (!trimmed) {
      setClientError(copy.profileNameRequired);
      return;
    }
    save.mutate(
      {
        label: trimmed,
        gender,
        birth_year: birthYear.trim() ? Number(birthYear) : null,
        fit_pref: fitPref,
        is_default: isDefault,
      },
      {
        onSuccess: (created) => onProfileReady(created.id),
      },
    );
  }

  if (profilesLoading) return <Spinner />;

  return (
    <Card className="p-5 sm:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden /> {copy.back}
        </button>
        <button
          type="button"
          onClick={onSaveLater}
          className="text-xs font-medium text-ink-mute hover:text-brand hover:underline"
        >
          {copy.saveLater}
        </button>
      </div>

      <h2 className="font-display text-2xl font-semibold text-ink">{copy.profileTitle}</h2>
      <p className="mt-1 text-sm text-ink-soft">{copy.profileDesc}</p>

      {profiles.length > 0 && (
        <div className="mt-5 inline-flex rounded-xl border border-paper-line bg-paper p-1" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={mode === "existing"}
            onClick={() => setMode("existing")}
            className={clsx(
              "rounded-lg px-3.5 py-2 text-xs font-semibold transition",
              mode === "existing" ? "bg-brand text-white" : "text-ink-soft hover:text-ink",
            )}
          >
            {copy.useExistingProfile}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "new"}
            onClick={() => setMode("new")}
            className={clsx(
              "rounded-lg px-3.5 py-2 text-xs font-semibold transition",
              mode === "new" ? "bg-brand text-white" : "text-ink-soft hover:text-ink",
            )}
          >
            {copy.createNewProfile}
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <ErrorNote error={clientError ? new Error(clientError) : save.error} />

        {mode === "existing" && profiles.length > 0 ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {profiles.map((p) => {
              const selected = String(p.id) === chosenId;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setChosenId(String(p.id))}
                  className={clsx(
                    "flex items-center gap-3 rounded-card border p-4 text-left transition",
                    selected
                      ? "border-brand bg-brand-soft"
                      : "border-paper-line bg-white hover:border-brand/50",
                  )}
                >
                  <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand text-sm font-bold text-tape">
                    {p.label.slice(0, 1).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <p className="truncate font-semibold text-ink">{p.label}</p>
                      {p.is_default && <Badge tone="warn">Default</Badge>}
                    </div>
                    <p className="mt-0.5 text-xs text-ink-mute">
                      {cap(p.gender)} · {cap(p.fit_pref)} fit
                    </p>
                  </div>
                  {selected && <CheckCircle2 className="h-5 w-5 shrink-0 text-brand" aria-hidden />}
                </button>
              );
            })}
          </div>
        ) : (
          <div className="space-y-4">
            <Field label={copy.profileLabel} hint={copy.profileLabelHint}>
              <Input
                required
                maxLength={50}
                value={label}
                onChange={(e) => setLabel(e.target.value)}
              />
            </Field>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label={copy.genderLabel}>
                <Select value={gender} onChange={(e) => setGender(e.target.value as Gender)}>
                  <option value="male">{copy.genderMale}</option>
                  <option value="female">{copy.genderFemale}</option>
                  <option value="other">{copy.genderOther}</option>
                </Select>
              </Field>
              <Field label={copy.birthYearLabel} hint={copy.optional}>
                <Input
                  type="number"
                  min={1900}
                  max={2100}
                  value={birthYear}
                  onChange={(e) => setBirthYear(e.target.value)}
                />
              </Field>
            </div>
            <Field label={copy.fitPrefLabel}>
              <Select value={fitPref} onChange={(e) => setFitPref(e.target.value as FitPref)}>
                <option value="slim">{copy.fitSlim}</option>
                <option value="regular">{copy.fitRegular}</option>
                <option value="relaxed">{copy.fitRelaxed}</option>
              </Select>
            </Field>
            <label className="flex items-center gap-2 text-sm text-ink">
              <input
                type="checkbox"
                checked={isDefault}
                onChange={(e) => setIsDefault(e.target.checked)}
                className="h-4 w-4 accent-brand"
              />
              {copy.defaultProfileLabel}
            </label>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
          <Button type="submit" loading={save.isPending}>
            {mode === "existing" ? copy.continue : copy.profileSaveCta}{" "}
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Button>
        </div>
      </form>
    </Card>
  );
}

function MeasureStep({
  copy,
  stepKey,
  profileId,
  unit,
  onUnitChange,
  onBack,
  onSaveLater,
  onSaved,
  onSkip,
}: {
  copy: (typeof ONBOARDING_COPY)["en"];
  stepKey: MeasureStepKey;
  profileId: number;
  unit: LengthUnit;
  onUnitChange: (u: LengthUnit) => void;
  onBack: () => void;
  onSaveLater: () => void;
  onSaved: () => void;
  onSkip: () => void;
}) {
  const current = useCurrentMeasurements(profileId);
  const add = useAddMeasurement(profileId);

  const cfg = MEASURE_ORDER.find((m) => m.step === stepKey)!;
  const fieldMeta = getFieldMeta(cfg.fieldKey);
  const existingCm = current.data?.[cfg.fieldKey] ?? null;

  const [value, setValue] = useState("");
  const [initialized, setInitialized] = useState(false);
  const [clientError, setClientError] = useState<string | null>(null);

  // Pre-populate ONLY from the user's own real saved measurement (never from a chart)
  useEffect(() => {
    if (initialized || current.isLoading) return;
    setInitialized(true);
    if (existingCm != null) {
      setValue(String(unit === "in" ? cmToIn(existingCm) : Number(existingCm.toFixed(1))));
    }
  }, [initialized, current.isLoading, existingCm, unit]);

  function switchUnitInline(next: LengthUnit) {
    if (next === unit) return;
    const trimmed = value.trim();
    if (trimmed) {
      const n = Number(trimmed);
      if (!Number.isNaN(n)) {
        const cm = unit === "in" ? inToCm(n) : n;
        setValue(String(next === "in" ? cmToIn(cm) : Number(cm.toFixed(1))));
      }
    }
    setClientError(null);
    onUnitChange(next);
  }

  const title =
    stepKey === "chest"
      ? copy.measureChestTitle
      : stepKey === "shoulder"
        ? copy.measureShoulderTitle
        : copy.measureWaistTitle;
  const desc =
    stepKey === "chest"
      ? copy.measureChestDesc
      : stepKey === "shoulder"
        ? copy.measureShoulderDesc
        : copy.measureWaistDesc;
  const tip =
    stepKey === "chest"
      ? copy.measureChestTip
      : stepKey === "shoulder"
        ? copy.measureShoulderTip
        : copy.measureWaistTip;

  const nextLabel =
    stepKey === "chest"
      ? copy.dimLabels.shoulder_cm
      : stepKey === "shoulder"
        ? copy.dimLabels.waist_cm
        : null;

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setClientError(null);
    const trimmed = value.trim();
    if (!trimmed) {
      if (existingCm != null) {
        onSaved();
        return;
      }
      setClientError(copy.measureEnterValid(copy.dimLabels[cfg.fieldKey]));
      return;
    }
    const n = Number(trimmed);
    if (Number.isNaN(n)) {
      setClientError(copy.measureEnterValid(copy.dimLabels[cfg.fieldKey]));
      return;
    }
    const canonical = toCanonicalValue(n, fieldMeta.unit, unit);
    if (canonical <= fieldMeta.min || canonical >= fieldMeta.max) {
      const bounds = getDisplayBounds(fieldMeta.min, fieldMeta.max, fieldMeta.unit, unit);
      setClientError(
        copy.measureRangeError(copy.dimLabels[cfg.fieldKey], bounds.min, bounds.max, bounds.unit),
      );
      return;
    }
    const payload: MeasurementValues = { [cfg.fieldKey]: canonical };
    add.mutate(payload, { onSuccess: onSaved });
  }

  return (
    <Card className="p-5 sm:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden /> {copy.back}
        </button>
        <button
          type="button"
          onClick={onSaveLater}
          className="text-xs font-medium text-ink-mute hover:text-brand hover:underline"
        >
          {copy.saveLater}
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <h2 className="font-display text-2xl font-semibold text-ink">{title}</h2>
        <Badge tone={cfg.requiredHint ? "warn" : "neutral"}>
          {cfg.requiredHint ? copy.recommended : copy.optional}
        </Badge>
        {existingCm != null && (
          <Badge tone="good">
            <Check className="mr-1 h-3 w-3" aria-hidden />
            {copy.saved}: {formatMeasurement(existingCm, "cm", unit)}
          </Badge>
        )}
      </div>

      <p className="mt-2 max-w-prose text-sm leading-6 text-ink-soft">{desc}</p>

      <div className="mt-4 rounded-xl border border-paper-line bg-paper p-3.5 text-xs leading-5 text-ink-soft">
        {tip}
      </div>

      <form onSubmit={onSubmit} className="mt-5 space-y-4">
        <ErrorNote error={clientError ? new Error(clientError) : current.error ?? add.error} />

        <div className="flex flex-wrap items-end gap-3">
          <div className="min-w-[200px] flex-1">
            <Field label={`${copy.dimLabels[cfg.fieldKey]} (${unit})`}>
              <Input
                type="number"
                inputMode="decimal"
                step="0.1"
                className="py-3 text-lg font-semibold tabular-nums"
                placeholder={
                  unit === "in"
                    ? stepKey === "chest"
                      ? "38.0"
                      : stepKey === "shoulder"
                        ? "17.5"
                        : "32.0"
                    : stepKey === "chest"
                      ? "96.5"
                      : stepKey === "shoulder"
                        ? "44.5"
                        : "81.0"
                }
                value={value}
                onChange={(e) => {
                  setValue(e.target.value);
                  setClientError(null);
                }}
              />
            </Field>
          </div>
          <div
            className="inline-flex rounded-md border border-paper-line bg-white p-0.5 text-xs font-semibold"
            role="group"
            aria-label={copy.unitLabel}
          >
            {(["cm", "in"] as const).map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => switchUnitInline(opt)}
                className={clsx(
                  "rounded px-3 py-2.5 uppercase transition",
                  unit === opt ? "bg-brand text-white" : "text-ink-soft hover:text-ink",
                )}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <Button type="button" variant="secondary" onClick={onSkip}>
            {copy.skip}
          </Button>
          <Button type="submit" loading={add.isPending}>
            {nextLabel ? copy.measureSaveNext(nextLabel) : copy.measureSaveFinish}
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Button>
        </div>
      </form>
    </Card>
  );
}

function QuickStartStep({
  copy,
  unit,
  onBack,
  onMeasureBody,
}: {
  copy: (typeof ONBOARDING_COPY)["en"];
  unit: LengthUnit;
  onBack: () => void;
  onMeasureBody: () => void;
}) {
  const brands = useBrands();
  const categories = useCategories();
  const [brandId, setBrandId] = useState("");
  const [categoryId, setCategoryId] = useState("");

  const chartsQuery = useSizeCharts({
    status: "verified",
    brand_id: brandId ? Number(brandId) : undefined,
    category_id: categoryId ? Number(categoryId) : undefined,
  });

  const selectionComplete = Boolean(brandId && categoryId);
  const matchingCharts = useMemo<SizeChart[]>(() => {
    if (!selectionComplete || !chartsQuery.data) return [];
    return chartsQuery.data.filter(
      (c) =>
        c.status === "verified" &&
        c.brand.id === Number(brandId) &&
        c.category.id === Number(categoryId),
    );
  }, [selectionComplete, chartsQuery.data, brandId, categoryId]);

  return (
    <div className="space-y-5">
      <Card className="p-5 sm:p-6">
        <div className="mb-4 flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden /> {copy.back}
          </button>
          <Badge tone="warn">{copy.pathQuickMeta}</Badge>
        </div>

        <h2 className="font-display text-2xl font-semibold text-ink">{copy.quickTitle}</h2>
        <p className="mt-1 max-w-prose text-sm leading-6 text-ink-soft">{copy.quickDesc}</p>

        <ErrorNote error={brands.error ?? categories.error} />
        {(brands.isLoading || categories.isLoading) && <Spinner />}

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Field label={copy.quickBrandLabel}>
            <Select value={brandId} onChange={(e) => setBrandId(e.target.value)}>
              <option value="">{copy.quickChooseBrand}</option>
              {(brands.data ?? []).map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label={copy.quickCategoryLabel}>
            <Select value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
              <option value="">{copy.quickChooseCategory}</option>
              {(categories.data ?? []).map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          </Field>
        </div>

        <p className="mt-4 rounded-lg border border-tape-deep/40 bg-tape-wash px-3.5 py-2.5 text-xs font-medium leading-5 text-ink">
          {copy.quickReferenceBanner}
        </p>
      </Card>

      {selectionComplete && chartsQuery.isLoading && <Spinner />}
      {selectionComplete && chartsQuery.error && <ErrorNote error={chartsQuery.error} />}

      {selectionComplete && !chartsQuery.isLoading && !chartsQuery.error && matchingCharts.length === 0 && (
        <EmptyState
          title={copy.quickNoChartTitle}
          body={copy.quickNoChartBody}
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <Button onClick={onMeasureBody}>{copy.quickMeasureCta}</Button>
              <Link href="/fits-like-my-shirt">
                <Button variant="secondary">{copy.quickShirtCta}</Button>
              </Link>
            </div>
          }
        />
      )}

      {selectionComplete &&
        matchingCharts.map((chart) => {
          const isGarment = chart.measurement_basis === "garment";
          const dims = Array.from(
            new Set(chart.rows.flatMap((row) => Object.keys(row.ranges) as Dimension[])),
          );

          return (
            <Card key={chart.id} className="overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-paper-line bg-brand-soft px-5 py-4">
                <div>
                  <h3 className="font-display text-lg font-semibold text-ink">
                    {chart.brand.name} · {chart.category.name}
                  </h3>
                  <p className="text-xs text-ink-soft">
                    {cap(chart.fit_label)} fit · {cap(chart.gender)} · v{chart.revision}
                  </p>
                </div>
                <Badge tone={isGarment ? "warn" : "good"}>
                  {isGarment ? copy.quickBasisGarment : copy.quickBasisBody}
                </Badge>
              </div>
              <div className="space-y-4 p-5">
                <p className="text-xs leading-5 text-ink-soft">
                  {isGarment ? copy.quickBasisGarmentNote : copy.quickBasisBodyNote}
                </p>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[360px] border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-paper-line text-xs uppercase tracking-wider text-ink-mute">
                        <th className="py-2 pr-4 font-semibold">{copy.quickSizeCol}</th>
                        {dims.map((dim) => (
                          <th key={dim} className="py-2 pr-4 font-semibold">
                            {DIMENSION_LABEL[dim] ?? dim}
                            {chart.dimension_modes?.[dim] === "flat_width" && (
                              <span className="ml-1 font-normal lowercase">
                                ({copy.quickFlatNote})
                              </span>
                            )}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-paper-line tabular-nums">
                      {[...chart.rows]
                        .sort((a, b) => a.sort_order - b.sort_order || a.id - b.id)
                        .map((row) => (
                        <tr key={row.id}>
                          <td className="py-2.5 pr-4 font-display font-bold text-ink">
                            {row.size_label}
                          </td>
                          {dims.map((dim) => {
                            const r = row.ranges[dim];
                            return (
                              <td key={dim} className="py-2.5 pr-4 text-ink-soft">
                                {r
                                  ? `${formatMeasurement(r.min, "cm", unit)} – ${formatMeasurement(r.max, "cm", unit)}`
                                  : "—"}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="flex flex-wrap gap-2 border-t border-paper-line pt-4">
                  <Button onClick={onMeasureBody}>
                    {copy.quickMeasureCta} <ArrowRight className="h-4 w-4" aria-hidden />
                  </Button>
                  <Link href="/fits-like-my-shirt">
                    <Button variant="secondary">{copy.quickShirtCta}</Button>
                  </Link>
                </div>
              </div>
            </Card>
          );
        })}
    </div>
  );
}

function SummaryStep({
  copy,
  profileId,
  unit,
  onBackToMeasure,
  onStartFresh,
  onClearResume,
}: {
  copy: (typeof ONBOARDING_COPY)["en"];
  profileId: number;
  unit: LengthUnit;
  onBackToMeasure: () => void;
  onStartFresh: () => void;
  onClearResume: () => void;
}) {
  const current = useCurrentMeasurements(profileId);
  const savedEntries = useMemo(() => {
    if (!current.data) return [];
    return MEASUREMENT_FIELDS.filter((f) => current.data?.[f.key] != null).map((f) => ({
      key: f.key,
      label: f.label,
      value: current.data![f.key] as number,
      unit: f.unit,
    }));
  }, [current.data]);

  const clearedRef = useRef(false);
  useEffect(() => {
    if (!clearedRef.current && current.data && savedEntries.length > 0) {
      clearedRef.current = true;
      onClearResume();
    }
  }, [current.data, savedEntries.length, onClearResume]);

  if (current.isLoading) return <Spinner />;
  if (current.error) return <ErrorNote error={current.error} />;

  if (savedEntries.length === 0) {
    return (
      <EmptyState
        title={copy.doneEmptyTitle}
        body={copy.doneEmptySub}
        action={
          <div className="flex flex-wrap justify-center gap-2">
            <Button onClick={onBackToMeasure}>{copy.doneBackToMeasure}</Button>
            <Link href="/fits-like-my-shirt">
              <Button variant="secondary">{copy.doneShirtLink}</Button>
            </Link>
          </div>
        }
      />
    );
  }

  return (
    <div className="space-y-5">
      <section className="rounded-2xl bg-brand p-6 text-white sm:p-8">
        <div className="flex items-center gap-2 text-tape">
          <CheckCircle2 className="h-5 w-5" aria-hidden />
          <p className="text-xs font-bold uppercase tracking-[.18em]">{copy.saved}</p>
        </div>
        <h2 className="mt-2 font-display text-2xl font-semibold sm:text-3xl">{copy.doneTitle}</h2>
        <p className="mt-2 max-w-xl text-sm leading-6 text-white/80">{copy.doneSub}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href={`/recommend?profile=${profileId}`}
            className="inline-flex items-center gap-2 rounded-xl bg-tape px-5 py-2.5 text-sm font-bold text-ink transition hover:bg-tape-deep"
          >
            {copy.donePrimaryCta} <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
          <Link
            href={`/profiles/${profileId}`}
            className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20"
          >
            <Users className="h-4 w-4" aria-hidden /> {copy.doneViewProfile}
          </Link>
        </div>
        <div className="ruler mt-7 text-tape/50" aria-hidden />
      </section>

      <Card className="p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-lg font-semibold text-ink">{copy.doneSavedHeading}</h3>
          <button
            type="button"
            onClick={onBackToMeasure}
            className="text-xs font-semibold text-brand hover:underline"
          >
            {copy.doneMeasureMore}
          </button>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {savedEntries.map((entry) => (
            <div
              key={entry.key}
              className="rounded-card border border-paper-line bg-paper p-3.5"
            >
              <p className="text-xs text-ink-mute">{entry.label}</p>
              <p className="mt-0.5 font-display text-xl font-semibold tabular-nums text-ink">
                {formatMeasurement(entry.value, entry.unit, unit)}
              </p>
            </div>
          ))}
        </div>
        <p className="mt-4 text-xs leading-5 text-ink-mute">{copy.doneNoGuessNote}</p>
        <div className="mt-4 flex flex-wrap gap-3 border-t border-paper-line pt-4">
          <Link href="/fits-like-my-shirt" className="text-xs font-semibold text-brand hover:underline">
            {copy.doneShirtLink} →
          </Link>
          <button
            type="button"
            onClick={onStartFresh}
            className="text-xs font-medium text-ink-mute hover:text-ink hover:underline"
          >
            {copy.startFreshCta}
          </button>
        </div>
      </Card>
    </div>
  );
}
