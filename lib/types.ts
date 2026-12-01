export type BudgetUnit = "project" | "month" | "video" | "article" | "episode" | "session";

export type Job = {
  id: number;
  slug: string;
  title: string;
  company: string;
  category: string;
  type: string;
  experience: string;
  location: string;
  remote: boolean;
  budgetMin: number;
  budgetMax: number;
  unit: BudgetUnit;
  description: string;
  deliverables: string[];
  skills: string[];
  perks: string[];
  postedAt: string;
  applicants: number;
  featured: boolean;
  urgent: boolean;
  accent: string;
};

export type JobSummary = Omit<Job, "deliverables" | "perks">;

export type SortKey = "newest" | "budget_high" | "budget_low" | "popular" | "relevance";

export type JobQuery = {
  q?: string;
  categories?: string[];
  types?: string[];
  experience?: string[];
  remote?: "remote" | "onsite" | "all";
  ids?: number[];
  minBudget?: number;
  maxBudget?: number;
  sort?: SortKey;
  page?: number;
  limit?: number;
};

export type JobListResponse = {
  jobs: JobSummary[];
  total: number;
  page: number;
  pages: number;
  pageSize: number;
  sort: SortKey;
  tookMs: number;
};

export type Facets = {
  total: number;
  categories: { name: string; count: number }[];
  types: { name: string; count: number }[];
  experience: { name: string; count: number }[];
  remoteCount: number;
  onsiteCount: number;
  budgetFloor: number;
  budgetCeiling: number;
  freshest: string | null;
};

export type ApplicationInput = {
  name: string;
  email: string;
  portfolio: string;
  message: string;
};

/* ---------- accounts & admin ---------- */

export type Role = "admin" | "client";

export type SessionUser = {
  id: number;
  email: string;
  name: string;
  role: Role;
};

export type UserRecord = SessionUser & {
  passwordHash: string;
};

export type ApplicationStatus = "new" | "shortlisted" | "hired" | "rejected";

export type AdminApplication = {
  id: number;
  jobId: number;
  jobTitle: string;
  jobSlug: string;
  company: string;
  name: string;
  email: string;
  portfolio: string;
  message: string;
  createdAt: string;
  status: string;
};

export type AdminJob = {
  id: number;
  slug: string;
  title: string;
  company: string;
  category: string;
  applicants: number;
  postedAt: string;
  budgetMin: number;
  budgetMax: number;
};

export type AdminStats = {
  briefs: number;
  applications: number;
  newApplications: number;
  accounts: number;
};
