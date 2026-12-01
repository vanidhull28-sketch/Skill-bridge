export const CATEGORIES = [
  "Video Editing",
  "Motion Design",
  "Graphic Design",
  "Thumbnail Design",
  "Brand Design",
  "Content Writing",
  "Social Media",
  "Photo & Retouch",
  "Audio & Podcast",
  "3D & CGI",
  "UI/UX Design",
  "Illustration",
];

export const TYPES = ["Project", "Retainer", "Part-time", "Full-time", "Contract"];

export const EXPERIENCE = ["Beginner", "Intermediate", "Expert"];

export const UNITS = [
  { value: "project", label: "per project" },
  { value: "month", label: "per month" },
  { value: "video", label: "per video" },
  { value: "article", label: "per article" },
  { value: "episode", label: "per episode" },
  { value: "session", label: "per session" },
];

export const SORTS = [
  { value: "newest", label: "Newest first" },
  { value: "relevance", label: "Best match" },
  { value: "budget_high", label: "Budget: high to low" },
  { value: "budget_low", label: "Budget: low to high" },
  { value: "popular", label: "Most applied" },
];

export const BUDGET_BANDS = [
  { label: "Any budget", min: 0, max: 0 },
  { label: "Under ₹10k", min: 0, max: 10000 },
  { label: "₹10k – ₹30k", min: 10000, max: 30000 },
  { label: "₹30k – ₹75k", min: 30000, max: 75000 },
  { label: "₹75k +", min: 75000, max: 0 },
];
