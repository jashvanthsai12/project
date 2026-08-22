export const TEMPLATES = [
  { id: "modern", name: "Modern", description: "Clean and contemporary layout with a sidebar." },
  { id: "professional", name: "Professional", description: "Standard corporate format, ideal for traditional industries." },
  { id: "harvard", name: "Harvard", description: "Classic academic format inspired by Ivy League standards." },
  { id: "minimal", name: "Minimal", description: "Sparse, elegant design that lets your content speak for itself." },
  { id: "elegant", name: "Elegant", description: "Polished styling with refined typography and spacing." },
  { id: "executive", name: "Executive", description: "High-impact layout designed for senior and lead roles." },
  { id: "creative", name: "Creative", description: "Dynamic layout with bold color accents and modern flair." },
  { id: "google", name: "Google Style", description: "Clean, serif-based template matching standard tech resumes." },
  { id: "microsoft", name: "Microsoft Style", description: "Structured columns and clean hierarchy popular in enterprise roles." },
  { id: "classic", name: "Classic", description: "Time-tested black and white format suitable for any field." }
];

export const THEME_COLORS = [
  { name: "Slate", value: "#475569" },
  { name: "Indigo", value: "#4f46e5" },
  { name: "Blue", value: "#2563eb" },
  { name: "Emerald", value: "#059669" },
  { name: "Rose", value: "#e11d48" },
  { name: "Violet", value: "#7c3aed" },
  { name: "Amber", value: "#d97706" },
  { name: "Coal", value: "#18181b" }
];

export const FONTS = [
  { name: "Inter", value: "var(--font-geist-sans)" },
  { name: "Roboto", value: "font-sans" },
  { name: "Lora", value: "font-serif" },
  { name: "Merriweather", value: "font-serif" },
  { name: "Outfit", value: "font-sans" }
];

export const DEFAULT_RESUME_DATA = {
  id: "",
  userId: "",
  title: "Untitled Resume",
  templateId: "modern",
  themeColor: "#2563eb",
  fontFamily: "var(--font-geist-sans)",
  personalInfo: {
    fullName: "",
    jobTitle: "",
    email: "",
    phone: "",
    address: "",
    linkedIn: "",
    gitHub: "",
    portfolio: "",
    website: "",
    profilePhoto: ""
  },
  summary: "",
  education: [],
  experience: [],
  projects: [],
  skills: {
    technical: [],
    soft: [],
    languages: []
  },
  certificates: [],
  achievements: {
    id: "",
    awards: [],
    publications: [],
    volunteerExperience: []
  },
  createdAt: "",
  updatedAt: ""
};
