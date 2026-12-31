export const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

export const fmtDateTime = (iso: string) =>
  new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1).replaceAll("_", " ");

export const fitSignalLabel = (value: "high" | "medium" | "low") => {
  if (value === "high") return "Strong range match";
  if (value === "medium") return "Moderate range match";
  return "Weak range match";
};
