export interface PersonalInfo {
  fullName: string;
  jobTitle: string;
  email: string;
  phone: string;
  address?: string;
  linkedIn?: string;
  gitHub?: string;
  portfolio?: string;
  website?: string;
  profilePhoto?: string;
}

export interface Summary {
  text: string;
}

export interface Education {
  id: string;
  college: string;
  degree: string;
  branch?: string;
  cgpa?: string;
  startDate: string;
  endDate: string;
  current: boolean;
}

export interface Experience {
  id: string;
  company: string;
  role: string;
  location?: string;
  startDate: string;
  endDate: string;
  current: boolean;
  responsibilities: string[];
  achievements: string[];
}

export interface Project {
  id: string;
  name: string;
  description: string;
  technologies: string[];
  githubLink?: string;
  liveUrl?: string;
}

export interface Skills {
  technical: string[];
  soft: string[];
  languages: string[];
  frameworks?: string[];
  databases?: string[];
  cloudPlatforms?: string[];
  tools?: string[];
}

export interface Certificate {
  id: string;
  name: string;
  organization: string;
  date: string;
  credentialUrl?: string;
}

export interface Achievement {
  id: string;
  awards?: string[];
  publications?: string[];
  volunteerExperience?: string[];
}

export interface Resume {
  id: string;
  userId: string;
  title: string;
  templateId: string;
  themeColor: string;
  fontFamily: string;
  personalInfo: PersonalInfo;
  summary: string;
  education: Education[];
  experience: Experience[];
  projects: Project[];
  skills: Skills;
  certificates: Certificate[];
  achievements: Achievement;
  createdAt: string;
  updatedAt: string;
}

export interface CoverLetter {
  id: string;
  userId: string;
  resumeId?: string;
  companyName: string;
  jobTitle: string;
  hiringManager?: string;
  jobDescription?: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface ATSReport {
  id: string;
  resumeId: string;
  score: number;
  formattingScore: number;
  keywordsScore: number;
  readabilityScore: number;
  weakVerbs: string[];
  missingSkills: string[];
  missingSections: string[];
  grammarSuggestions: string[];
  actionVerbsFeedback: string[];
  jobMatchScore?: number;
  detailedAnalysis: string;
  createdAt: string;
}

export interface UserProfile {
  id: string;
  email: string;
  fullName?: string;
  imageUrl?: string;
  defaultTemplateId?: string;
  defaultThemeColor?: string;
  defaultFontFamily?: string;
  aiPreferences?: Record<string, unknown>;
}
