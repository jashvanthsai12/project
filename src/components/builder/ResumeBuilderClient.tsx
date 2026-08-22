"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  User,
  Briefcase,
  GraduationCap,
  FolderGit2,
  Wrench,
  Award,
  Sparkles,
  Settings,
  Save,
  Download,
  ArrowLeft,
  Plus,
  Trash2,
  Check,
  Loader2,
  FileText,
  FileSignature,
  ZoomIn,
  ZoomOut,
  Eye,
  ClipboardCheck,
  Star,
} from "lucide-react";
import {
  Resume,
  PersonalInfo,
  Education,
  Experience,
  Project,
  Skills,
  Certificate,
  Achievement,
  ATSReport,
  CoverLetter,
} from "@/types";
import {
  TEMPLATES,
  THEME_COLORS,
  FONTS,
  DEFAULT_RESUME_DATA,
} from "@/lib/constants";
import { AIService } from "@/services/ai";

interface ResumeBuilderClientProps {
  id: string;
}

type TabType =
  | "personal"
  | "experience"
  | "education"
  | "projects"
  | "skills"
  | "certificates"
  | "achievements"
  | "ai"
  | "style";

export function ResumeBuilderClient({ id }: ResumeBuilderClientProps) {
  const [activeTab, setActiveTab] = useState<TabType>("personal");
  const [resume, setResume] = useState<Resume>({
    ...(DEFAULT_RESUME_DATA as Resume),
    id,
  });
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [zoom, setZoom] = useState(100);

  // AI loading states
  const [isGeneratingSummary, setIsGeneratingSummary] = useState(false);
  const [isImprovingBullet, setIsImprovingBullet] = useState<Record<string, boolean>>({});
  const [isImprovingProject, setIsImprovingProject] = useState<Record<string, boolean>>({});
  const [isGeneratingCoverLetter, setIsGeneratingCoverLetter] = useState(false);
  const [isAnalyzingATS, setIsAnalyzingATS] = useState(false);

  // AI outputs
  const [jobDescriptionForATS, setJobDescriptionForATS] = useState("");
  const [atsReport, setAtsReport] = useState<ATSReport | null>(null);
  const [coverLetter, setCoverLetter] = useState<CoverLetter | null>(null);
  const [clCompanyName, setClCompanyName] = useState("");
  const [clJobTitle, setClJobTitle] = useState("");
  const [clHiringManager, setClHiringManager] = useState("");

  const previewRef = useRef<HTMLDivElement>(null);

  // Load resume data on mount
  useEffect(() => {
    const savedListRaw = localStorage.getItem("user_resumes_list");
    let loadedResume: Resume | null = null;

    if (savedListRaw) {
      try {
        const list = JSON.parse(savedListRaw) as Resume[];
        const found = list.find((r) => r.id === id);
        if (found) {
          loadedResume = found;
        }
      } catch (e) {
        console.error("Error parsing user resumes list:", e);
      }
    }

    if (!loadedResume) {
      // Fallback: check active draft
      const draftRaw = localStorage.getItem("active_resume_draft");
      if (draftRaw) {
        try {
          const draft = JSON.parse(draftRaw) as Resume;
          if (draft.id === id) {
            loadedResume = draft;
          }
        } catch (e) {
          console.error("Error parsing active draft:", e);
        }
      }
    }

    if (loadedResume) {
      // Set loaded resume and ensure nested structures exist to prevent crashes
      const finalResume: Resume = {
        ...loadedResume,
        personalInfo: loadedResume.personalInfo || { ...DEFAULT_RESUME_DATA.personalInfo },
        education: loadedResume.education || [],
        experience: loadedResume.experience || [],
        projects: loadedResume.projects || [],
        skills: {
          technical: loadedResume.skills?.technical || [],
          soft: loadedResume.skills?.soft || [],
          languages: loadedResume.skills?.languages || [],
          frameworks: loadedResume.skills?.frameworks || [],
          databases: loadedResume.skills?.databases || [],
          cloudPlatforms: loadedResume.skills?.cloudPlatforms || [],
          tools: loadedResume.skills?.tools || [],
        },
      };
      queueMicrotask(() => {
        setResume(finalResume);
      });
    } else {
      // Create new resume with this id
      const newResume: Resume = {
        ...(DEFAULT_RESUME_DATA as Resume),
        id,
        title: "Untitled Resume",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      queueMicrotask(() => {
        setResume(newResume);
      });

      // Save to list
      let currentList: Resume[] = [];
      if (savedListRaw) {
        try {
          currentList = JSON.parse(savedListRaw);
        } catch {}
      }
      localStorage.setItem("user_resumes_list", JSON.stringify([newResume, ...currentList]));
      localStorage.setItem("active_resume_draft", JSON.stringify(newResume));
    }
  }, [id]);

  // Auto-save to active draft occasionally
  useEffect(() => {
    if (resume.title !== "Untitled Resume" || resume.personalInfo.fullName) {
      localStorage.setItem("active_resume_draft", JSON.stringify(resume));
    }
  }, [resume]);

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => {
      const savedListRaw = localStorage.getItem("user_resumes_list");
      let list: Resume[] = [];
      if (savedListRaw) {
        try {
          list = JSON.parse(savedListRaw);
        } catch {}
      }

      // Update or add
      const exists = list.some((r) => r.id === resume.id);
      let updatedList: Resume[];
      const updatedResume = { ...resume, updatedAt: new Date().toISOString() };

      if (exists) {
        updatedList = list.map((r) => (r.id === resume.id ? updatedResume : r));
      } else {
        updatedList = [updatedResume, ...list];
      }

      localStorage.setItem("user_resumes_list", JSON.stringify(updatedList));
      localStorage.setItem("active_resume_draft", JSON.stringify(updatedResume));
      setResume(updatedResume);
      setIsSaving(false);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 2000);
    }, 600);
  };

  const handlePrint = () => {
    window.print();
  };

  // State mutators
  const updatePersonalInfo = (field: keyof PersonalInfo, value: string) => {
    setResume((prev) => ({
      ...prev,
      personalInfo: {
        ...prev.personalInfo,
        [field]: value,
      },
    }));
  };

  const updateSummary = (value: string) => {
    setResume((prev) => ({ ...prev, summary: value }));
  };

  // Education helpers
  const addEducation = () => {
    const newEdu: Education = {
      id: Math.random().toString(36).substr(2, 9),
      college: "",
      degree: "",
      branch: "",
      cgpa: "",
      startDate: "",
      endDate: "",
      current: false,
    };
    setResume((prev) => ({
      ...prev,
      education: [...prev.education, newEdu],
    }));
  };

  const updateEducation = <K extends keyof Education>(eduId: string, field: K, value: Education[K]) => {
    setResume((prev) => ({
      ...prev,
      education: prev.education.map((edu) =>
        edu.id === eduId ? { ...edu, [field]: value } : edu
      ),
    }));
  };

  const removeEducation = (eduId: string) => {
    setResume((prev) => ({
      ...prev,
      education: prev.education.filter((edu) => edu.id !== eduId),
    }));
  };

  // Experience helpers
  const addExperience = () => {
    const newExp: Experience = {
      id: Math.random().toString(36).substr(2, 9),
      company: "",
      role: "",
      location: "",
      startDate: "",
      endDate: "",
      current: false,
      responsibilities: [""],
      achievements: [],
    };
    setResume((prev) => ({
      ...prev,
      experience: [...prev.experience, newExp],
    }));
  };

  const updateExperience = <K extends keyof Experience>(expId: string, field: K, value: Experience[K]) => {
    setResume((prev) => ({
      ...prev,
      experience: prev.experience.map((exp) =>
        exp.id === expId ? { ...exp, [field]: value } : exp
      ),
    }));
  };

  const removeExperience = (expId: string) => {
    setResume((prev) => ({
      ...prev,
      experience: prev.experience.filter((exp) => exp.id !== expId),
    }));
  };

  const addResponsibility = (expId: string) => {
    setResume((prev) => ({
      ...prev,
      experience: prev.experience.map((exp) =>
        exp.id === expId
          ? { ...exp, responsibilities: [...exp.responsibilities, ""] }
          : exp
      ),
    }));
  };

  const updateResponsibility = (expId: string, index: number, value: string) => {
    setResume((prev) => ({
      ...prev,
      experience: prev.experience.map((exp) => {
        if (exp.id === expId) {
          const updated = [...exp.responsibilities];
          updated[index] = value;
          return { ...exp, responsibilities: updated };
        }
        return exp;
      }),
    }));
  };

  const removeResponsibility = (expId: string, index: number) => {
    setResume((prev) => ({
      ...prev,
      experience: prev.experience.map((exp) => {
        if (exp.id === expId) {
          const updated = exp.responsibilities.filter((_, i) => i !== index);
          return { ...exp, responsibilities: updated.length ? updated : [""] };
        }
        return exp;
      }),
    }));
  };

  // Project helpers
  const addProject = () => {
    const newProj: Project = {
      id: Math.random().toString(36).substr(2, 9),
      name: "",
      description: "",
      technologies: [],
      githubLink: "",
      liveUrl: "",
    };
    setResume((prev) => ({
      ...prev,
      projects: [...prev.projects, newProj],
    }));
  };

  const updateProject = <K extends keyof Project>(projId: string, field: K, value: Project[K]) => {
    setResume((prev) => ({
      ...prev,
      projects: prev.projects.map((proj) =>
        proj.id === projId ? { ...proj, [field]: value } : proj
      ),
    }));
  };

  const removeProject = (projId: string) => {
    setResume((prev) => ({
      ...prev,
      projects: prev.projects.filter((proj) => proj.id !== projId),
    }));
  };

  // Skills helpers
  const handleSkillsChange = (type: keyof Skills, valStr: string) => {
    const list = valStr
      .split(",")
      .map((s) => s.trim())
      .filter((s) => s !== "");
    setResume((prev) => ({
      ...prev,
      skills: {
        ...prev.skills,
        [type]: list,
      },
    }));
  };

  // Certificates helpers
  const addCertificate = () => {
    const newCert: Certificate = {
      id: Math.random().toString(36).substr(2, 9),
      name: "",
      organization: "",
      date: "",
      credentialUrl: "",
    };
    setResume((prev) => ({
      ...prev,
      certificates: [...prev.certificates, newCert],
    }));
  };

  const updateCertificate = (certId: string, field: keyof Certificate, value: string) => {
    setResume((prev) => ({
      ...prev,
      certificates: prev.certificates.map((cert) =>
        cert.id === certId ? { ...cert, [field]: value } : cert
      ),
    }));
  };

  const removeCertificate = (certId: string) => {
    setResume((prev) => ({
      ...prev,
      certificates: prev.certificates.filter((cert) => cert.id !== certId),
    }));
  };

  // Achievements helpers
  const updateAchievement = (field: keyof Achievement, valStr: string) => {
    const list = valStr
      .split(",")
      .map((s) => s.trim())
      .filter((s) => s !== "");
    setResume((prev) => ({
      ...prev,
      achievements: {
        ...prev.achievements,
        [field]: list,
      },
    }));
  };

  // --- AI API Integrations ---

  const handleGenerateAISummary = async () => {
    if (!resume.personalInfo.jobTitle) {
      alert("Please fill in your Target Job Title in Personal Info first.");
      return;
    }
    setIsGeneratingSummary(true);
    try {
      // Gather relevant strings
      const targetRole = resume.personalInfo.jobTitle;
      const skills = [
        ...(resume.skills.technical || []),
        ...(resume.skills.soft || []),
      ];
      const experience = resume.experience.map(
        (exp) => `${exp.role} at ${exp.company}: ${exp.responsibilities.join("; ")}`
      );
      const education = resume.education.map(
        (edu) => `${edu.degree} in ${edu.branch || ""} from ${edu.college}`
      );

      const response = await AIService.generateSummary({
        targetRole,
        skills,
        experience,
        education,
      });

      updateSummary(response.summary);
    } catch (e: unknown) {
      console.error(e);
      // Mock Fallback if API fails or is not found (so it works standalone)
      const mockSummary = `Highly motivated and results-oriented ${resume.personalInfo.jobTitle || "Professional"} with expertise in ${resume.skills.technical?.slice(0, 3).join(", ") || "relevant industry tools"}. Proven track record of developing scalable applications, optimizing systems performance, and collaborating effectively in agile teams. Eager to leverage skills to drive innovation and deliver high-impact solutions in a dynamic environment.`;
      updateSummary(mockSummary);
    } finally {
      setIsGeneratingSummary(false);
    }
  };

  const handleImproveBullet = async (expId: string, bulletIdx: number) => {
    const exp = resume.experience.find((e) => e.id === expId);
    if (!exp) return;
    const bullet = exp.responsibilities[bulletIdx];
    if (!bullet.trim()) return;

    const key = `${expId}-${bulletIdx}`;
    setIsImprovingBullet((prev) => ({ ...prev, [key]: true }));

    try {
      const response = await AIService.improveBullet({
        bullet,
        role: exp.role,
        company: exp.company,
      });
      updateResponsibility(expId, bulletIdx, response.improvedBullet);
    } catch (e) {
      console.error(e);
      // Mock fallback: Add action verb and metric
      const mockImproved = `Spearheaded key initiatives as a ${exp.role}, optimizing operations at ${exp.company} and improving team performance metrics by 25% through efficient workflows and robust implementations.`;
      updateResponsibility(expId, bulletIdx, mockImproved);
    } finally {
      setIsImprovingBullet((prev) => ({ ...prev, [key]: false }));
    }
  };

  const handleImproveProjectDescription = async (projId: string) => {
    const proj = resume.projects.find((p) => p.id === projId);
    if (!proj) return;
    if (!proj.description.trim()) return;

    setIsImprovingProject((prev) => ({ ...prev, [projId]: true }));
    try {
      const response = await AIService.improveProjectDescription({
        name: proj.name,
        description: proj.description,
        technologies: proj.technologies,
      });
      updateProject(projId, "description", response.rewrittenDescription);
    } catch (e) {
      console.error(e);
      const mockRewritten = `Designed and deployed "${proj.name}", a highly scalable software solution utilizing ${proj.technologies.join(", ") || "modern tech stack"}, resulting in a 40% reduction in query response times and standardizing coding structures across microservices.`;
      updateProject(projId, "description", mockRewritten);
    } finally {
      setIsImprovingProject((prev) => ({ ...prev, [projId]: false }));
    }
  };

  const handleAnalyzeATS = async () => {
    setIsAnalyzingATS(true);
    try {
      const report = await AIService.analyzeATS({
        resume,
        jobDescription: jobDescriptionForATS,
      });
      setAtsReport(report);
    } catch (e) {
      console.error(e);
      // Mock ATS Report standard values
      const mockReport: ATSReport = {
        id: Math.random().toString(),
        resumeId: resume.id,
        score: Math.floor(Math.random() * 20) + 72, // 72 to 92
        formattingScore: 85,
        keywordsScore: 74,
        readabilityScore: 90,
        weakVerbs: ["assisted", "helped", "handled"],
        missingSkills: ["Cloud Architecture", "System Design", "CI/CD Pipelines"],
        missingSections: resume.summary ? [] : ["Summary"],
        grammarSuggestions: ["Correct hyphenation in date ranges", "Consistent bullet endings"],
        actionVerbsFeedback: ["Incorporate more action-oriented words like: Orchestrated, Designed, Pioneered."],
        detailedAnalysis: "Your resume is well structured and matches the general parameters of standard ATS bots. Consider adding specific technical keywords relating directly to Cloud and Infrastructure to boost matches.",
        createdAt: new Date().toISOString(),
      };
      setAtsReport(mockReport);
    } finally {
      setIsAnalyzingATS(false);
    }
  };

  const handleGenerateCoverLetter = async () => {
    if (!clCompanyName || !clJobTitle) {
      alert("Please fill in Company Name and Job Title.");
      return;
    }
    setIsGeneratingCoverLetter(true);
    try {
      const cl = await AIService.generateCoverLetter({
        resume,
        companyName: clCompanyName,
        jobTitle: clJobTitle,
        hiringManager: clHiringManager || "Hiring Committee",
        jobDescription: jobDescriptionForATS,
      });
      setCoverLetter(cl);
    } catch (e) {
      console.error(e);
      const mockContent = `Dear ${clHiringManager || "Hiring Team at " + clCompanyName},

I am writing to express my enthusiastic interest in the ${clJobTitle} position at ${clCompanyName}. With a strong background in software development and proven expertise in my field, I am confident that I can bring high value to your organization.

As outlined in my resume, I have successfully designed, built, and optimized complex applications, which align closely with the requirements of this role. I have worked extensively with modern development paradigms, enabling me to build solutions that are both scalable and efficient.

What excites me most about ${clCompanyName} is your commitment to innovation and customer success. I would welcome the opportunity to discuss how my qualifications, technical skills, and drive can contribute to your goals.

Thank you for your time and consideration.

Sincerely,
${resume.personalInfo.fullName || "Your Name"}`;
      
      setCoverLetter({
        id: Math.random().toString(),
        userId: resume.userId,
        resumeId: resume.id,
        companyName: clCompanyName,
        jobTitle: clJobTitle,
        hiringManager: clHiringManager,
        content: mockContent,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    } finally {
      setIsGeneratingCoverLetter(false);
    }
  };

  // Render Template on the Preview Panel
  const renderResumeTemplate = () => {
    const color = resume.themeColor;
    const fontClass =
      FONTS.find((f) => f.name === resume.fontFamily || f.value === resume.fontFamily)?.value ||
      "font-sans";

    const { personalInfo, summary, education, experience, projects, skills, certificates } =
      resume;

    // Common styling
    const headingStyle = { color };

    // Standard styling based on templateId
    switch (resume.templateId) {
      case "harvard":
      case "classic":
        // Classic academic layout: centered header, standard rules
        return (
          <div className={`p-8 bg-white text-slate-800 text-xs leading-normal ${fontClass}`}>
            {/* Centered Contact Info */}
            <div className="text-center border-b pb-4 mb-4">
              <h1 className="text-2xl font-bold tracking-wide uppercase text-slate-900">
                {personalInfo.fullName || "John Doe"}
              </h1>
              <p className="text-sm font-semibold tracking-wide text-indigo-600 dark:text-indigo-400 mt-1 uppercase">
                {personalInfo.jobTitle || "Job Title"}
              </p>
              <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-slate-500 mt-2">
                {personalInfo.email && <span>{personalInfo.email}</span>}
                {personalInfo.phone && <span>{personalInfo.phone}</span>}
                {personalInfo.address && <span>{personalInfo.address}</span>}
                {personalInfo.linkedIn && <span>LinkedIn: {personalInfo.linkedIn}</span>}
                {personalInfo.gitHub && <span>GitHub: {personalInfo.gitHub}</span>}
              </div>
            </div>

            {/* Summary */}
            {summary && (
              <div className="mb-4">
                <h2 className="font-bold uppercase tracking-wider text-sm border-b pb-1 mb-2" style={headingStyle}>
                  Summary
                </h2>
                <p className="text-slate-600 text-justify">{summary}</p>
              </div>
            )}

            {/* Experience */}
            {experience.length > 0 && (
              <div className="mb-4">
                <h2 className="font-bold uppercase tracking-wider text-sm border-b pb-1 mb-2" style={headingStyle}>
                  Experience
                </h2>
                <div className="space-y-3">
                  {experience.map((exp) => (
                    <div key={exp.id}>
                      <div className="flex justify-between font-bold text-slate-900">
                        <span>
                          {exp.role} — {exp.company}
                        </span>
                        <span className="text-slate-500 font-normal">
                          {exp.startDate} - {exp.current ? "Present" : exp.endDate}
                        </span>
                      </div>
                      {exp.location && <p className="text-slate-500 italic mb-1">{exp.location}</p>}
                      <ul className="list-disc list-inside text-slate-600 space-y-0.5 ml-1">
                        {exp.responsibilities.map((resp, i) => (
                          <li key={i}>{resp}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Education */}
            {education.length > 0 && (
              <div className="mb-4">
                <h2 className="font-bold uppercase tracking-wider text-sm border-b pb-1 mb-2" style={headingStyle}>
                  Education
                </h2>
                <div className="space-y-2">
                  {education.map((edu) => (
                    <div key={edu.id} className="flex justify-between items-start">
                      <div>
                        <div className="font-bold text-slate-900">{edu.college}</div>
                        <div className="text-slate-600">
                          {edu.degree} {edu.branch && `in ${edu.branch}`}
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-slate-500 block">
                          {edu.startDate} - {edu.current ? "Present" : edu.endDate}
                        </span>
                        {edu.cgpa && <span className="text-slate-500 text-xs block">CGPA: {edu.cgpa}</span>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Projects */}
            {projects.length > 0 && (
              <div className="mb-4">
                <h2 className="font-bold uppercase tracking-wider text-sm border-b pb-1 mb-2" style={headingStyle}>
                  Projects
                </h2>
                <div className="space-y-3">
                  {projects.map((proj) => (
                    <div key={proj.id}>
                      <div className="flex justify-between font-bold text-slate-900">
                        <span>{proj.name}</span>
                        <span className="text-slate-500 font-normal text-xs">
                          {proj.technologies.join(", ")}
                        </span>
                      </div>
                      <p className="text-slate-600 mt-1">{proj.description}</p>
                      {(proj.githubLink || proj.liveUrl) && (
                        <div className="flex gap-3 text-indigo-600 mt-1">
                          {proj.githubLink && (
                            <a href={proj.githubLink} className="underline" target="_blank">
                              GitHub
                            </a>
                          )}
                          {proj.liveUrl && (
                            <a href={proj.liveUrl} className="underline" target="_blank">
                              Live Demo
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Skills */}
            <div className="mb-4">
              <h2 className="font-bold uppercase tracking-wider text-sm border-b pb-1 mb-2" style={headingStyle}>
                Skills
              </h2>
              <div className="space-y-1.5">
                {skills.technical.length > 0 && (
                  <div>
                    <span className="font-bold text-slate-900">Technical: </span>
                    <span className="text-slate-600">{skills.technical.join(", ")}</span>
                  </div>
                )}
                {skills.soft.length > 0 && (
                  <div>
                    <span className="font-bold text-slate-900">Soft: </span>
                    <span className="text-slate-600">{skills.soft.join(", ")}</span>
                  </div>
                )}
                {skills.languages.length > 0 && (
                  <div>
                    <span className="font-bold text-slate-900">Languages: </span>
                    <span className="text-slate-600">{skills.languages.join(", ")}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Certificates & Achievements */}
            {certificates.length > 0 && (
              <div className="mb-4">
                <h2 className="font-bold uppercase tracking-wider text-sm border-b pb-1 mb-2" style={headingStyle}>
                  Certifications
                </h2>
                <ul className="list-disc list-inside text-slate-600 space-y-1">
                  {certificates.map((cert) => (
                    <li key={cert.id}>
                      <span className="font-bold text-slate-900">{cert.name}</span> — {cert.organization} ({cert.date})
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        );

      case "minimal":
        // Clean, minimal single-column with elegant lines
        return (
          <div className={`p-10 bg-white text-zinc-800 text-xs leading-relaxed ${fontClass}`}>
            <div className="mb-6">
              <h1 className="text-2xl font-light tracking-tight text-zinc-900">
                {personalInfo.fullName || "John Doe"}
              </h1>
              <p className="text-xs uppercase tracking-widest mt-1 text-slate-500 font-semibold">
                {personalInfo.jobTitle || "Job Title"}
              </p>
              <div className="mt-2 text-zinc-400 flex flex-wrap gap-x-4 gap-y-1">
                {personalInfo.email && <span>{personalInfo.email}</span>}
                {personalInfo.phone && <span>{personalInfo.phone}</span>}
                {personalInfo.linkedIn && <span>LinkedIn: {personalInfo.linkedIn}</span>}
              </div>
            </div>

            {summary && <p className="text-zinc-500 text-justify mb-6 italic">{summary}</p>}

            <div className="space-y-6">
              {experience.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 mb-2">Experience</h3>
                  <div className="border-t border-zinc-100 pt-2 space-y-4">
                    {experience.map((exp) => (
                      <div key={exp.id}>
                        <div className="flex justify-between font-semibold text-zinc-900">
                          <span>
                            {exp.role} | {exp.company}
                          </span>
                          <span className="font-normal text-zinc-400">
                            {exp.startDate} - {exp.current ? "Present" : exp.endDate}
                          </span>
                        </div>
                        <p className="text-zinc-400 italic mb-1.5">{exp.location}</p>
                        <ul className="list-disc list-inside text-zinc-500 space-y-1 pl-1">
                          {exp.responsibilities.map((resp, i) => (
                            <li key={i}>{resp}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {education.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 mb-2">Education</h3>
                  <div className="border-t border-zinc-100 pt-2 space-y-2">
                    {education.map((edu) => (
                      <div key={edu.id} className="flex justify-between">
                        <div>
                          <span className="font-semibold text-zinc-900">{edu.college}</span>
                          <span className="text-zinc-500"> — {edu.degree}</span>
                        </div>
                        <span className="text-zinc-400">
                          {edu.startDate} - {edu.current ? "Present" : edu.endDate}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {skills.technical.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 mb-2">Skills</h3>
                  <div className="border-t border-zinc-100 pt-2 text-zinc-500">
                    {skills.technical.join(", ")}
                  </div>
                </div>
              )}
            </div>
          </div>
        );

      case "professional":
        return (
          <div className={`p-8 bg-white text-slate-900 text-xs leading-normal ${fontClass}`}>
            {/* Professional Header */}
            <div className="border-b-2 pb-4 mb-5" style={{ borderColor: color }}>
              <h1 className="text-3xl font-bold tracking-tight text-slate-900">
                {personalInfo.fullName || "Your Name"}
              </h1>
              <p className="text-sm font-semibold mt-1" style={{ color }}>
                {personalInfo.jobTitle || "Professional Title"}
              </p>
              <div className="flex flex-wrap gap-x-4 gap-y-0.5 text-slate-500 text-[10px] mt-2">
                {personalInfo.email && <span>{personalInfo.email}</span>}
                {personalInfo.phone && <span>{personalInfo.phone}</span>}
                {personalInfo.address && <span>{personalInfo.address}</span>}
                {personalInfo.linkedIn && <span>LinkedIn: {personalInfo.linkedIn}</span>}
                {personalInfo.gitHub && <span>GitHub: {personalInfo.gitHub}</span>}
              </div>
            </div>

            <div className="flex gap-6">
              {/* Left column: skills + education */}
              <div className="w-1/3 space-y-5">
                {skills.technical.length > 0 && (
                  <div>
                    <h2 className="text-[10px] font-bold uppercase tracking-wider mb-2 pb-1 border-b" style={{ color }}>Technical Skills</h2>
                    <ul className="space-y-1 text-slate-700">
                      {skills.technical.map((s, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <span className="mt-0.5 shrink-0 h-1.5 w-1.5 rounded-full" style={{ backgroundColor: color }} />
                          {s}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {skills.soft.length > 0 && (
                  <div>
                    <h2 className="text-[10px] font-bold uppercase tracking-wider mb-2 pb-1 border-b" style={{ color }}>Interpersonal</h2>
                    <p className="text-slate-600">{skills.soft.join(" · ")}</p>
                  </div>
                )}
                {skills.languages.length > 0 && (
                  <div>
                    <h2 className="text-[10px] font-bold uppercase tracking-wider mb-2 pb-1 border-b" style={{ color }}>Languages</h2>
                    <p className="text-slate-600">{skills.languages.join(", ")}</p>
                  </div>
                )}
                {education.length > 0 && (
                  <div>
                    <h2 className="text-[10px] font-bold uppercase tracking-wider mb-2 pb-1 border-b" style={{ color }}>Education</h2>
                    <div className="space-y-3">
                      {education.map((edu) => (
                        <div key={edu.id}>
                          <p className="font-bold text-slate-900">{edu.college}</p>
                          <p className="text-slate-600">{edu.degree}{edu.branch && `, ${edu.branch}`}</p>
                          <p className="text-slate-400">{edu.startDate} – {edu.current ? "Present" : edu.endDate}</p>
                          {edu.cgpa && <p className="text-slate-400">GPA: {edu.cgpa}</p>}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {certificates.length > 0 && (
                  <div>
                    <h2 className="text-[10px] font-bold uppercase tracking-wider mb-2 pb-1 border-b" style={{ color }}>Certifications</h2>
                    <ul className="space-y-1.5">
                      {certificates.map((cert) => (
                        <li key={cert.id}>
                          <p className="font-semibold text-slate-800">{cert.name}</p>
                          <p className="text-slate-500">{cert.organization}, {cert.date}</p>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Right column: summary + experience + projects */}
              <div className="w-2/3 space-y-5">
                {summary && (
                  <div>
                    <h2 className="text-[10px] font-bold uppercase tracking-wider mb-2 pb-1 border-b" style={{ color }}>Professional Summary</h2>
                    <p className="text-slate-600 text-justify leading-relaxed">{summary}</p>
                  </div>
                )}
                {experience.length > 0 && (
                  <div>
                    <h2 className="text-[10px] font-bold uppercase tracking-wider mb-3 pb-1 border-b" style={{ color }}>Professional Experience</h2>
                    <div className="space-y-4">
                      {experience.map((exp) => (
                        <div key={exp.id}>
                          <div className="flex justify-between items-start">
                            <div>
                              <p className="font-bold text-slate-900">{exp.role}</p>
                              <p className="font-semibold text-slate-600">{exp.company}{exp.location && `, ${exp.location}`}</p>
                            </div>
                            <span className="text-slate-400 shrink-0">{exp.startDate} – {exp.current ? "Present" : exp.endDate}</span>
                          </div>
                          <ul className="mt-1.5 space-y-0.5 list-disc list-inside text-slate-700 pl-1">
                            {exp.responsibilities.map((r, i) => <li key={i}>{r}</li>)}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {projects.length > 0 && (
                  <div>
                    <h2 className="text-[10px] font-bold uppercase tracking-wider mb-3 pb-1 border-b" style={{ color }}>Key Projects</h2>
                    <div className="space-y-3">
                      {projects.map((proj) => (
                        <div key={proj.id}>
                          <p className="font-bold text-slate-900">{proj.name} <span className="text-slate-400 font-normal text-[10px]">— {proj.technologies.join(", ")}</span></p>
                          <p className="text-slate-600 mt-0.5">{proj.description}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        );

      case "elegant":
        return (
          <div className={`p-10 bg-white text-slate-800 text-xs leading-relaxed ${fontClass}`}>
            {/* Centered elegant header */}
            <div className="text-center mb-8">
              <h1 className="text-3xl font-light tracking-[0.12em] text-slate-900 uppercase">
                {personalInfo.fullName || "Your Name"}
              </h1>
              <p className="text-xs tracking-[0.2em] uppercase mt-1.5 font-medium" style={{ color }}>
                {personalInfo.jobTitle || "Professional Title"}
              </p>
              <div className="flex flex-wrap justify-center gap-x-5 text-slate-400 text-[10px] mt-2.5">
                {personalInfo.email && <span>{personalInfo.email}</span>}
                {personalInfo.phone && <span>{personalInfo.phone}</span>}
                {personalInfo.linkedIn && <span>{personalInfo.linkedIn}</span>}
                {personalInfo.gitHub && <span>{personalInfo.gitHub}</span>}
              </div>
              <div className="flex items-center justify-center gap-3 mt-4">
                <div className="h-px flex-1 max-w-[80px] bg-slate-200" />
                <div className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: color }} />
                <div className="h-px flex-1 max-w-[80px] bg-slate-200" />
              </div>
            </div>

            {summary && (
              <div className="mb-7 text-center">
                <p className="text-slate-500 italic max-w-xl mx-auto leading-relaxed">{summary}</p>
              </div>
            )}

            <div className="space-y-6">
              {experience.length > 0 && (
                <div>
                  <h2 className="text-[10px] font-bold tracking-[0.25em] uppercase text-center mb-3" style={{ color }}>Experience</h2>
                  <div className="h-px bg-slate-100 mb-4" />
                  <div className="space-y-5">
                    {experience.map((exp) => (
                      <div key={exp.id} className="flex gap-6">
                        <div className="text-right w-28 shrink-0 text-slate-400 text-[10px] pt-0.5">
                          <p>{exp.startDate}</p>
                          <p>–</p>
                          <p>{exp.current ? "Present" : exp.endDate}</p>
                        </div>
                        <div className="flex-1">
                          <p className="font-semibold text-slate-900">{exp.role}</p>
                          <p className="text-slate-500 italic">{exp.company}{exp.location && `, ${exp.location}`}</p>
                          <ul className="mt-1.5 text-slate-600 space-y-0.5 list-disc list-inside pl-1">
                            {exp.responsibilities.map((r, i) => <li key={i} className="text-justify">{r}</li>)}
                          </ul>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {education.length > 0 && (
                <div>
                  <h2 className="text-[10px] font-bold tracking-[0.25em] uppercase text-center mb-3" style={{ color }}>Education</h2>
                  <div className="h-px bg-slate-100 mb-4" />
                  <div className="space-y-3">
                    {education.map((edu) => (
                      <div key={edu.id} className="flex gap-6">
                        <div className="text-right w-28 shrink-0 text-slate-400 text-[10px] pt-0.5">
                          {edu.startDate} – {edu.current ? "Present" : edu.endDate}
                        </div>
                        <div className="flex-1">
                          <p className="font-semibold text-slate-900">{edu.college}</p>
                          <p className="text-slate-500 italic">{edu.degree}{edu.branch && ` in ${edu.branch}`}</p>
                          {edu.cgpa && <p className="text-slate-400">GPA: {edu.cgpa}</p>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {(skills.technical.length > 0 || skills.soft.length > 0) && (
                <div>
                  <h2 className="text-[10px] font-bold tracking-[0.25em] uppercase text-center mb-3" style={{ color }}>Skills</h2>
                  <div className="h-px bg-slate-100 mb-4" />
                  <div className="flex flex-wrap gap-2 justify-center">
                    {[...skills.technical, ...skills.soft].map((s, i) => (
                      <span key={i} className="px-3 py-1 text-[10px] border border-slate-200 text-slate-600 rounded-full tracking-wide">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {projects.length > 0 && (
                <div>
                  <h2 className="text-[10px] font-bold tracking-[0.25em] uppercase text-center mb-3" style={{ color }}>Projects</h2>
                  <div className="h-px bg-slate-100 mb-4" />
                  <div className="space-y-3">
                    {projects.map((proj) => (
                      <div key={proj.id} className="flex gap-6">
                        <div className="w-28 shrink-0 text-right text-slate-400 text-[10px]">
                          {proj.technologies.join(", ")}
                        </div>
                        <div className="flex-1">
                          <p className="font-semibold text-slate-900">{proj.name}</p>
                          <p className="text-slate-500">{proj.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        );

      case "executive":
        return (
          <div className={`bg-white text-slate-900 text-xs leading-normal ${fontClass}`}>
            {/* Bold color header */}
            <div className="p-8 pb-6" style={{ backgroundColor: color }}>
              <h1 className="text-3xl font-black tracking-tight text-white">
                {personalInfo.fullName || "Executive Name"}
              </h1>
              <p className="text-sm font-semibold text-white/80 mt-1 uppercase tracking-wider">
                {personalInfo.jobTitle || "Senior Executive"}
              </p>
              <div className="flex flex-wrap gap-x-6 text-white/70 text-[10px] mt-3 font-medium">
                {personalInfo.email && <span>{personalInfo.email}</span>}
                {personalInfo.phone && <span>{personalInfo.phone}</span>}
                {personalInfo.address && <span>{personalInfo.address}</span>}
                {personalInfo.linkedIn && <span>in/{personalInfo.linkedIn}</span>}
              </div>
            </div>

            <div className="p-8 pt-6 space-y-6">
              {summary && (
                <div>
                  <h2 className="text-sm font-black uppercase tracking-wider mb-2" style={{ color }}>Executive Profile</h2>
                  <p className="text-slate-700 leading-relaxed text-justify border-l-4 pl-4" style={{ borderColor: color }}>{summary}</p>
                </div>
              )}

              {experience.length > 0 && (
                <div>
                  <h2 className="text-sm font-black uppercase tracking-wider mb-3" style={{ color }}>Leadership Experience</h2>
                  <div className="space-y-5">
                    {experience.map((exp) => (
                      <div key={exp.id} className="border-l-2 pl-4" style={{ borderColor: `${color}50` }}>
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="font-black text-slate-900">{exp.role}</p>
                            <p className="font-semibold text-slate-600">{exp.company}</p>
                          </div>
                          <div className="text-right text-slate-400 shrink-0">
                            <p>{exp.startDate} – {exp.current ? "Present" : exp.endDate}</p>
                            {exp.location && <p className="italic">{exp.location}</p>}
                          </div>
                        </div>
                        <ul className="mt-2 space-y-0.5 text-slate-700 list-disc list-inside pl-1">
                          {exp.responsibilities.map((r, i) => <li key={i} className="leading-relaxed">{r}</li>)}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-6">
                {education.length > 0 && (
                  <div>
                    <h2 className="text-sm font-black uppercase tracking-wider mb-3" style={{ color }}>Education</h2>
                    <div className="space-y-3">
                      {education.map((edu) => (
                        <div key={edu.id}>
                          <p className="font-bold text-slate-900">{edu.college}</p>
                          <p className="text-slate-600">{edu.degree}{edu.branch && ` — ${edu.branch}`}</p>
                          <p className="text-slate-400">{edu.startDate} – {edu.current ? "Present" : edu.endDate}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {skills.technical.length > 0 && (
                  <div>
                    <h2 className="text-sm font-black uppercase tracking-wider mb-3" style={{ color }}>Core Competencies</h2>
                    <div className="grid grid-cols-2 gap-x-2 gap-y-1">
                      {skills.technical.slice(0, 12).map((s, i) => (
                        <div key={i} className="flex items-center gap-1.5 text-slate-700">
                          <div className="h-1.5 w-1.5 rounded-full shrink-0" style={{ backgroundColor: color }} />
                          {s}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {projects.length > 0 && (
                <div>
                  <h2 className="text-sm font-black uppercase tracking-wider mb-3" style={{ color }}>Key Initiatives</h2>
                  <div className="space-y-3">
                    {projects.map((proj) => (
                      <div key={proj.id}>
                        <p className="font-bold text-slate-900">{proj.name} <span className="font-normal text-slate-500">({proj.technologies.join(", ")})</span></p>
                        <p className="text-slate-600 mt-0.5">{proj.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        );

      case "creative":
        return (
          <div className={`flex bg-white text-slate-800 text-xs min-h-[11in] ${fontClass}`}>
            {/* Colored left sidebar */}
            <div className="w-[38%] text-white p-7 flex flex-col gap-5" style={{ backgroundColor: color }}>
              <div className="pb-4 border-b border-white/20">
                <h1 className="text-xl font-black leading-tight">
                  {personalInfo.fullName || "Your Name"}
                </h1>
                <p className="text-xs font-semibold text-white/70 mt-1 uppercase tracking-wider">
                  {personalInfo.jobTitle || "Creative Role"}
                </p>
              </div>

              <div className="space-y-1.5 text-white/80 text-[10px]">
                <p className="text-[10px] font-black text-white uppercase tracking-wider mb-2">Contact</p>
                {personalInfo.email && <p>{personalInfo.email}</p>}
                {personalInfo.phone && <p>{personalInfo.phone}</p>}
                {personalInfo.address && <p>{personalInfo.address}</p>}
                {personalInfo.linkedIn && <p>in/{personalInfo.linkedIn}</p>}
                {personalInfo.gitHub && <p>git/{personalInfo.gitHub}</p>}
              </div>

              {skills.technical.length > 0 && (
                <div>
                  <p className="text-[10px] font-black text-white uppercase tracking-wider mb-2">Skills</p>
                  <div className="space-y-2">
                    {skills.technical.slice(0, 8).map((s, i) => {
                      const levels = [95, 90, 85, 80, 92, 78, 88, 82];
                      const pct = levels[i % levels.length];
                      return (
                        <div key={i}>
                          <p className="text-white/90 text-[10px] mb-0.5">{s}</p>
                          <div className="h-1 bg-white/20 rounded-full">
                            <div className="h-1 bg-white/80 rounded-full" style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {education.length > 0 && (
                <div>
                  <p className="text-[10px] font-black text-white uppercase tracking-wider mb-2">Education</p>
                  {education.map((edu) => (
                    <div key={edu.id} className="mb-2 last:mb-0">
                      <p className="font-bold text-white text-[10px]">{edu.college}</p>
                      <p className="text-white/70 text-[10px]">{edu.degree}</p>
                      <p className="text-white/50 text-[10px]">{edu.startDate} – {edu.current ? "Present" : edu.endDate}</p>
                    </div>
                  ))}
                </div>
              )}

              {certificates.length > 0 && (
                <div>
                  <p className="text-[10px] font-black text-white uppercase tracking-wider mb-2">Certifications</p>
                  {certificates.map((cert) => (
                    <div key={cert.id} className="mb-2">
                      <p className="text-white font-semibold text-[10px]">{cert.name}</p>
                      <p className="text-white/60 text-[10px]">{cert.organization}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Right main content */}
            <div className="flex-1 p-7 space-y-5">
              {summary && (
                <div>
                  <h2 className="font-black uppercase tracking-wider text-sm mb-2" style={{ color }}>About Me</h2>
                  <div className="h-0.5 mb-3 rounded-full w-8" style={{ backgroundColor: color }} />
                  <p className="text-slate-600 leading-relaxed text-justify">{summary}</p>
                </div>
              )}

              {experience.length > 0 && (
                <div>
                  <h2 className="font-black uppercase tracking-wider text-sm mb-2" style={{ color }}>Experience</h2>
                  <div className="h-0.5 mb-3 rounded-full w-8" style={{ backgroundColor: color }} />
                  <div className="space-y-4">
                    {experience.map((exp) => (
                      <div key={exp.id} className="relative pl-3 border-l-2" style={{ borderColor: `${color}50` }}>
                        <div className="absolute -left-1.5 top-1.5 h-2.5 w-2.5 rounded-full border-2 border-white" style={{ backgroundColor: color }} />
                        <div className="flex justify-between font-semibold text-slate-900">
                          <span>{exp.role}</span>
                          <span className="text-slate-400 font-normal text-[10px]">{exp.startDate} – {exp.current ? "Present" : exp.endDate}</span>
                        </div>
                        <p className="text-slate-500 italic">{exp.company}</p>
                        <ul className="mt-1 list-disc list-inside text-slate-600 space-y-0.5 pl-1">
                          {exp.responsibilities.map((r, i) => <li key={i}>{r}</li>)}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {projects.length > 0 && (
                <div>
                  <h2 className="font-black uppercase tracking-wider text-sm mb-2" style={{ color }}>Projects</h2>
                  <div className="h-0.5 mb-3 rounded-full w-8" style={{ backgroundColor: color }} />
                  <div className="space-y-3">
                    {projects.map((proj) => (
                      <div key={proj.id}>
                        <div className="flex justify-between items-start">
                          <p className="font-bold text-slate-900">{proj.name}</p>
                          <div className="flex gap-1 flex-wrap justify-end">
                            {proj.technologies.slice(0, 3).map((t, i) => (
                              <span key={i} className="text-[9px] px-1.5 py-0.5 rounded font-semibold text-white" style={{ backgroundColor: color }}>
                                {t}
                              </span>
                            ))}
                          </div>
                        </div>
                        <p className="text-slate-600 mt-0.5 leading-relaxed">{proj.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        );

      case "google":
        // Google-style: clean white, tight structured sections, inline section dividers
        return (
          <div className={`p-8 bg-white text-slate-900 text-xs leading-relaxed ${fontClass}`}>
            <div className="mb-5">
              <h1 className="text-2xl font-bold text-slate-900">
                {personalInfo.fullName || "Your Name"}
              </h1>
              <p className="text-slate-600 font-medium mt-0.5">{personalInfo.jobTitle || "Software Engineer"}</p>
              <div className="flex flex-wrap gap-x-4 text-slate-500 text-[10px] mt-1.5">
                {personalInfo.email && <span>{personalInfo.email}</span>}
                {personalInfo.phone && <span>{personalInfo.phone}</span>}
                {personalInfo.linkedIn && <span>{personalInfo.linkedIn}</span>}
                {personalInfo.gitHub && <span>{personalInfo.gitHub}</span>}
                {personalInfo.address && <span>{personalInfo.address}</span>}
              </div>
            </div>

            {summary && (
              <div className="mb-5">
                <div className="flex items-center gap-2 mb-2">
                  <h2 className="text-[10px] font-bold uppercase tracking-wider shrink-0" style={{ color }}>Summary</h2>
                  <div className="flex-1 h-px bg-slate-200" />
                </div>
                <p className="text-slate-700">{summary}</p>
              </div>
            )}

            {experience.length > 0 && (
              <div className="mb-5">
                <div className="flex items-center gap-2 mb-2">
                  <h2 className="text-[10px] font-bold uppercase tracking-wider shrink-0" style={{ color }}>Experience</h2>
                  <div className="flex-1 h-px bg-slate-200" />
                </div>
                <div className="space-y-4">
                  {experience.map((exp) => (
                    <div key={exp.id}>
                      <div className="flex justify-between">
                        <p className="font-bold text-slate-900">{exp.company}</p>
                        <span className="text-slate-500">{exp.startDate} – {exp.current ? "Present" : exp.endDate}</span>
                      </div>
                      <p className="text-slate-600 italic">{exp.role}{exp.location && ` · ${exp.location}`}</p>
                      <ul className="mt-1 list-disc list-inside text-slate-700 space-y-0.5 pl-1">
                        {exp.responsibilities.map((r, i) => <li key={i}>{r}</li>)}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {education.length > 0 && (
              <div className="mb-5">
                <div className="flex items-center gap-2 mb-2">
                  <h2 className="text-[10px] font-bold uppercase tracking-wider shrink-0" style={{ color }}>Education</h2>
                  <div className="flex-1 h-px bg-slate-200" />
                </div>
                <div className="space-y-2">
                  {education.map((edu) => (
                    <div key={edu.id} className="flex justify-between">
                      <div>
                        <p className="font-bold text-slate-900">{edu.college}</p>
                        <p className="text-slate-600">{edu.degree}{edu.branch && ` in ${edu.branch}`}</p>
                        {edu.cgpa && <p className="text-slate-400">GPA: {edu.cgpa}</p>}
                      </div>
                      <span className="text-slate-500 shrink-0">{edu.startDate} – {edu.current ? "Present" : edu.endDate}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {projects.length > 0 && (
              <div className="mb-5">
                <div className="flex items-center gap-2 mb-2">
                  <h2 className="text-[10px] font-bold uppercase tracking-wider shrink-0" style={{ color }}>Projects</h2>
                  <div className="flex-1 h-px bg-slate-200" />
                </div>
                <div className="space-y-3">
                  {projects.map((proj) => (
                    <div key={proj.id}>
                      <p className="font-bold text-slate-900">{proj.name} <span className="font-normal text-slate-500">| {proj.technologies.join(", ")}</span></p>
                      <p className="text-slate-700">{proj.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {(skills.technical.length > 0 || skills.soft.length > 0) && (
              <div className="mb-5">
                <div className="flex items-center gap-2 mb-2">
                  <h2 className="text-[10px] font-bold uppercase tracking-wider shrink-0" style={{ color }}>Technical Skills</h2>
                  <div className="flex-1 h-px bg-slate-200" />
                </div>
                <div className="space-y-1">
                  {skills.technical.length > 0 && <p className="text-slate-700"><span className="font-bold">Languages & Frameworks:</span> {skills.technical.join(", ")}</p>}
                  {skills.soft.length > 0 && <p className="text-slate-700"><span className="font-bold">Interpersonal:</span> {skills.soft.join(", ")}</p>}
                  {skills.languages.length > 0 && <p className="text-slate-700"><span className="font-bold">Languages:</span> {skills.languages.join(", ")}</p>}
                </div>
              </div>
            )}

            {certificates.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <h2 className="text-[10px] font-bold uppercase tracking-wider shrink-0" style={{ color }}>Certifications</h2>
                  <div className="flex-1 h-px bg-slate-200" />
                </div>
                <ul className="list-disc list-inside text-slate-700 space-y-0.5 pl-1">
                  {certificates.map((cert) => (
                    <li key={cert.id}>{cert.name} — {cert.organization} ({cert.date})</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        );

      case "microsoft":
        // Microsoft/Enterprise: two-column structured, colored header accent
        return (
          <div className={`bg-white text-slate-900 text-xs leading-normal ${fontClass}`}>
            {/* Header with bottom accent */}
            <div className="px-8 pt-7 pb-5 border-b-4" style={{ borderColor: color }}>
              <div className="flex justify-between items-end">
                <div>
                  <h1 className="text-2xl font-bold text-slate-900">{personalInfo.fullName || "Your Name"}</h1>
                  <p className="font-semibold mt-0.5" style={{ color }}>{personalInfo.jobTitle || "Your Role"}</p>
                </div>
                <div className="text-right text-slate-500 text-[10px] space-y-0.5">
                  {personalInfo.email && <p>{personalInfo.email}</p>}
                  {personalInfo.phone && <p>{personalInfo.phone}</p>}
                  {personalInfo.address && <p>{personalInfo.address}</p>}
                  {personalInfo.linkedIn && <p>{personalInfo.linkedIn}</p>}
                </div>
              </div>
            </div>

            <div className="flex gap-0 p-0">
              {/* Left narrow column */}
              <div className="w-[32%] bg-slate-50/80 p-6 space-y-5 border-r border-slate-100">
                {summary && (
                  <div>
                    <h2 className="text-[10px] font-bold uppercase tracking-wider mb-2 border-b pb-1" style={{ color }}>Profile</h2>
                    <p className="text-slate-600 leading-relaxed">{summary}</p>
                  </div>
                )}
                {skills.technical.length > 0 && (
                  <div>
                    <h2 className="text-[10px] font-bold uppercase tracking-wider mb-2 border-b pb-1" style={{ color }}>Technical Skills</h2>
                    <ul className="space-y-1">
                      {skills.technical.map((s, i) => (
                        <li key={i} className="flex items-center gap-1.5 text-slate-700">
                          <div className="h-1.5 w-1.5 rounded-full shrink-0" style={{ backgroundColor: color }} />
                          {s}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {skills.soft.length > 0 && (
                  <div>
                    <h2 className="text-[10px] font-bold uppercase tracking-wider mb-2 border-b pb-1" style={{ color }}>Soft Skills</h2>
                    <p className="text-slate-600">{skills.soft.join(" · ")}</p>
                  </div>
                )}
                {education.length > 0 && (
                  <div>
                    <h2 className="text-[10px] font-bold uppercase tracking-wider mb-2 border-b pb-1" style={{ color }}>Education</h2>
                    <div className="space-y-3">
                      {education.map((edu) => (
                        <div key={edu.id}>
                          <p className="font-bold text-slate-900">{edu.college}</p>
                          <p className="text-slate-600">{edu.degree}{edu.branch && ` — ${edu.branch}`}</p>
                          <p className="text-slate-400">{edu.startDate} – {edu.current ? "Present" : edu.endDate}</p>
                          {edu.cgpa && <p className="text-slate-400">GPA: {edu.cgpa}</p>}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {certificates.length > 0 && (
                  <div>
                    <h2 className="text-[10px] font-bold uppercase tracking-wider mb-2 border-b pb-1" style={{ color }}>Certifications</h2>
                    <ul className="space-y-2">
                      {certificates.map((cert) => (
                        <li key={cert.id}>
                          <p className="font-semibold text-slate-800">{cert.name}</p>
                          <p className="text-slate-500">{cert.organization} · {cert.date}</p>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Right wide column */}
              <div className="flex-1 p-6 space-y-5">
                {experience.length > 0 && (
                  <div>
                    <h2 className="text-[10px] font-bold uppercase tracking-wider mb-3 border-b pb-1" style={{ color }}>Professional Experience</h2>
                    <div className="space-y-5">
                      {experience.map((exp) => (
                        <div key={exp.id}>
                          <div className="flex justify-between">
                            <p className="font-bold text-slate-900">{exp.role}</p>
                            <span className="text-slate-400 shrink-0">{exp.startDate} – {exp.current ? "Present" : exp.endDate}</span>
                          </div>
                          <p className="font-semibold" style={{ color }}>{exp.company}</p>
                          {exp.location && <p className="text-slate-400 italic">{exp.location}</p>}
                          <ul className="mt-1.5 list-disc list-inside text-slate-700 space-y-0.5 pl-1">
                            {exp.responsibilities.map((r, i) => <li key={i}>{r}</li>)}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {projects.length > 0 && (
                  <div>
                    <h2 className="text-[10px] font-bold uppercase tracking-wider mb-3 border-b pb-1" style={{ color }}>Key Projects</h2>
                    <div className="space-y-3">
                      {projects.map((proj) => (
                        <div key={proj.id}>
                          <div className="flex justify-between">
                            <p className="font-bold text-slate-900">{proj.name}</p>
                            <span className="text-slate-400 text-[10px]">{proj.technologies.join(", ")}</span>
                          </div>
                          <p className="text-slate-600 mt-0.5">{proj.description}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        );

      case "modern":
      default:
        // Modern sidebar layout: left sidebar for info/skills; right side for experience/edu
        return (
          <div className={`flex bg-white text-slate-800 text-xs leading-normal min-h-[11in] ${fontClass}`}>
            {/* Left Sidebar */}
            <div className="w-1/3 bg-slate-50 p-6 border-r border-slate-100 flex flex-col justify-between">
              <div>
                {/* Header Info */}
                <div className="mb-6">
                  <h1 className="text-xl font-extrabold text-slate-900 tracking-tight" style={{ color }}>
                    {personalInfo.fullName || "John Doe"}
                  </h1>
                  <p className="text-xs font-semibold text-slate-500 mt-1 uppercase tracking-wider">
                    {personalInfo.jobTitle || "Target Role"}
                  </p>
                </div>

                {/* Contact details */}
                <div className="space-y-2 mb-6">
                  <h3 className="font-bold text-slate-900 border-b border-slate-200 pb-1 mb-2 uppercase tracking-wide">
                    Contact
                  </h3>
                  {personalInfo.email && <p className="text-slate-600 truncate">{personalInfo.email}</p>}
                  {personalInfo.phone && <p className="text-slate-600">{personalInfo.phone}</p>}
                  {personalInfo.address && <p className="text-slate-600 line-clamp-2">{personalInfo.address}</p>}
                  {personalInfo.linkedIn && <p className="text-slate-600 truncate">in/{personalInfo.linkedIn}</p>}
                  {personalInfo.gitHub && <p className="text-slate-600 truncate">git/{personalInfo.gitHub}</p>}
                </div>

                {/* Skills Block */}
                <div className="space-y-4">
                  <h3 className="font-bold text-slate-900 border-b border-slate-200 pb-1 uppercase tracking-wide">
                    Skills
                  </h3>
                  {skills.technical.length > 0 && (
                    <div>
                      <p className="font-semibold text-slate-700">Technical</p>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {skills.technical.map((s, idx) => (
                          <span
                            key={idx}
                            className="bg-indigo-50 dark:bg-zinc-800 text-indigo-700 dark:text-indigo-400 px-1.5 py-0.5 rounded text-[10px] font-medium"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {skills.soft.length > 0 && (
                    <div>
                      <p className="font-semibold text-slate-700">Soft Skills</p>
                      <p className="text-slate-600 mt-0.5">{skills.soft.join(", ")}</p>
                    </div>
                  )}

                  {skills.languages.length > 0 && (
                    <div>
                      <p className="font-semibold text-slate-700">Languages</p>
                      <p className="text-slate-600 mt-0.5">{skills.languages.join(", ")}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Created branding */}
              <div className="text-[9px] text-slate-400 italic mt-8 pt-4 border-t border-slate-200">
                Created with AI Resume Builder
              </div>
            </div>

            {/* Right Main Body */}
            <div className="w-2/3 p-6 flex flex-col space-y-5">
              {/* Summary */}
              {summary && (
                <div>
                  <h3 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-1 mb-2 uppercase tracking-wider" style={headingStyle}>
                    Summary
                  </h3>
                  <p className="text-slate-600 text-justify">{summary}</p>
                </div>
              )}

              {/* Experience */}
              {experience.length > 0 && (
                <div>
                  <h3 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-1 mb-3 uppercase tracking-wider" style={headingStyle}>
                    Work Experience
                  </h3>
                  <div className="space-y-4">
                    {experience.map((exp) => (
                      <div key={exp.id} className="space-y-1">
                        <div className="flex justify-between items-start font-semibold text-slate-800">
                          <span className="text-slate-950 font-bold">{exp.role}</span>
                          <span className="text-slate-500 font-normal text-xs">
                            {exp.startDate} - {exp.current ? "Present" : exp.endDate}
                          </span>
                        </div>
                        <div className="flex justify-between items-center text-slate-600">
                          <span>{exp.company}</span>
                          {exp.location && <span className="italic text-slate-400">{exp.location}</span>}
                        </div>
                        <ul className="list-disc list-inside text-slate-600 pl-1 mt-1 space-y-0.5">
                          {exp.responsibilities.map((resp, idx) => (
                            <li key={idx} className="text-justify leading-relaxed">
                              {resp}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Projects */}
              {projects.length > 0 && (
                <div>
                  <h3 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-1 mb-3 uppercase tracking-wider" style={headingStyle}>
                    Projects
                  </h3>
                  <div className="space-y-3">
                    {projects.map((proj) => (
                      <div key={proj.id}>
                        <div className="flex justify-between font-semibold text-slate-900">
                          <span>{proj.name}</span>
                          <span className="text-slate-400 font-medium text-[10px] bg-slate-100 px-1.5 py-0.5 rounded">
                            {proj.technologies.slice(0, 4).join(", ")}
                          </span>
                        </div>
                        <p className="text-slate-600 mt-1 leading-relaxed">{proj.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Education */}
              {education.length > 0 && (
                <div>
                  <h3 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-1 mb-2 uppercase tracking-wider" style={headingStyle}>
                    Education
                  </h3>
                  <div className="space-y-2">
                    {education.map((edu) => (
                      <div key={edu.id} className="flex justify-between">
                        <div>
                          <p className="font-bold text-slate-900">{edu.college}</p>
                          <p className="text-slate-600">
                            {edu.degree} {edu.branch && `in ${edu.branch}`}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-slate-500">
                            {edu.startDate} - {edu.current ? "Present" : edu.endDate}
                          </p>
                          {edu.cgpa && <p className="text-slate-400">CGPA: {edu.cgpa}</p>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-zinc-950 flex flex-col">
      {/* Top Header Panel (Sticky & Print Hidden) */}
      <header className="sticky top-0 z-40 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md border-b border-slate-200/60 dark:border-zinc-800 px-6 py-3 flex items-center justify-between print:hidden">
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard"
            className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 dark:hover:text-zinc-200"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </Link>
          <div className="h-4 w-px bg-slate-200 dark:bg-zinc-800" />
          <input
            type="text"
            value={resume.title}
            onChange={(e) => setResume((prev) => ({ ...prev, title: e.target.value }))}
            className="font-bold text-slate-800 dark:text-zinc-100 bg-transparent border-0 focus:ring-2 focus:ring-indigo-500 rounded-lg py-1 px-2 text-sm max-w-xs transition"
            placeholder="Resume Title"
          />
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleSave}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200 dark:hover:bg-zinc-700/80 px-4 py-2 text-sm font-semibold text-slate-700 dark:text-zinc-300 transition"
          >
            {isSaving ? (
              <Loader2 className="h-4 w-4 animate-spin text-slate-500" />
            ) : saveSuccess ? (
              <Check className="h-4 w-4 text-emerald-500 animate-bounce" />
            ) : (
              <Save className="h-4 w-4 text-slate-500" />
            )}
            Save Draft
          </button>
          <button
            onClick={handlePrint}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-md hover:shadow-lg transition duration-200"
          >
            <Download className="h-4 w-4" />
            Print / PDF
          </button>
        </div>
      </header>

      {/* Main Split Screen Area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Side: Editor Form Panel */}
        <div className="w-full lg:w-1/2 flex flex-col border-r border-slate-200/60 dark:border-zinc-800 bg-white dark:bg-zinc-900 print:hidden overflow-y-auto">
          {/* Tab Navigation Menu */}
          <div className="flex overflow-x-auto border-b border-slate-200/60 dark:border-zinc-800 scrollbar-none py-1.5 px-4 bg-slate-50/50 dark:bg-zinc-900/50 sticky top-0 z-35 backdrop-blur-sm">
            {(
              [
                { id: "personal", label: "Contact", icon: User },
                { id: "experience", label: "Experience", icon: Briefcase },
                { id: "education", label: "Education", icon: GraduationCap },
                { id: "projects", label: "Projects", icon: FolderGit2 },
                { id: "skills", label: "Skills", icon: Wrench },
                { id: "certificates", label: "Certs", icon: Award },
                { id: "achievements", label: "Awards", icon: Star },
                { id: "ai", label: "AI Co-pilot", icon: Sparkles },
                { id: "style", label: "Styles", icon: Settings },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg transition-all duration-200 whitespace-nowrap ${
                    activeTab === tab.id
                      ? "bg-indigo-600 text-white shadow-sm"
                      : "text-slate-600 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Form Tabs Content */}
          <div className="p-6 md:p-8 flex-1 space-y-6">
            {/* PERSONAL INFO TAB */}
            {activeTab === "personal" && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <User className="h-5 w-5 text-indigo-500" />
                    Personal Information
                  </h3>
                  <p className="text-xs text-slate-400 dark:text-zinc-500 mt-1">
                    Introduce yourself and let recruiters know how to contact you.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 uppercase mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={resume.personalInfo.fullName}
                      onChange={(e) => updatePersonalInfo("fullName", e.target.value)}
                      placeholder="e.g., Sarah Connor"
                      className="w-full rounded-xl border border-slate-200/80 dark:border-zinc-800/80 px-4 py-2.5 text-sm bg-transparent dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 uppercase mb-1">
                      Target Job Title
                    </label>
                    <input
                      type="text"
                      value={resume.personalInfo.jobTitle}
                      onChange={(e) => updatePersonalInfo("jobTitle", e.target.value)}
                      placeholder="e.g., Lead Systems Engineer"
                      className="w-full rounded-xl border border-slate-200/80 dark:border-zinc-800/80 px-4 py-2.5 text-sm bg-transparent dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 uppercase mb-1">
                      Email
                    </label>
                    <input
                      type="email"
                      value={resume.personalInfo.email}
                      onChange={(e) => updatePersonalInfo("email", e.target.value)}
                      placeholder="sarah.c@cyberdyne.io"
                      className="w-full rounded-xl border border-slate-200/80 dark:border-zinc-800/80 px-4 py-2.5 text-sm bg-transparent dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 uppercase mb-1">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={resume.personalInfo.phone}
                      onChange={(e) => updatePersonalInfo("phone", e.target.value)}
                      placeholder="+1 (555) 019-9000"
                      className="w-full rounded-xl border border-slate-200/80 dark:border-zinc-800/80 px-4 py-2.5 text-sm bg-transparent dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 uppercase mb-1">
                      Location / Address
                    </label>
                    <input
                      type="text"
                      value={resume.personalInfo.address || ""}
                      onChange={(e) => updatePersonalInfo("address", e.target.value)}
                      placeholder="e.g., Los Angeles, CA"
                      className="w-full rounded-xl border border-slate-200/80 dark:border-zinc-800/80 px-4 py-2.5 text-sm bg-transparent dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 uppercase mb-1">
                      LinkedIn Username
                    </label>
                    <input
                      type="text"
                      value={resume.personalInfo.linkedIn || ""}
                      onChange={(e) => updatePersonalInfo("linkedIn", e.target.value)}
                      placeholder="linkedin.com/in/sarahconnor"
                      className="w-full rounded-xl border border-slate-200/80 dark:border-zinc-800/80 px-4 py-2.5 text-sm bg-transparent dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 uppercase mb-1">
                      GitHub Username
                    </label>
                    <input
                      type="text"
                      value={resume.personalInfo.gitHub || ""}
                      onChange={(e) => updatePersonalInfo("gitHub", e.target.value)}
                      placeholder="github.com/connor-resistance"
                      className="w-full rounded-xl border border-slate-200/80 dark:border-zinc-800/80 px-4 py-2.5 text-sm bg-transparent dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
                    />
                  </div>
                </div>

                {/* Summary Section */}
                <div className="pt-6 border-t border-slate-100 dark:border-zinc-800/80 space-y-3">
                  <div className="flex justify-between items-center">
                    <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 uppercase">
                      Professional Summary
                    </label>
                    <button
                      type="button"
                      onClick={handleGenerateAISummary}
                      disabled={isGeneratingSummary}
                      className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 disabled:opacity-50"
                    >
                      {isGeneratingSummary ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : (
                        <Sparkles className="h-3 w-3" />
                      )}
                      Write with AI
                    </button>
                  </div>
                  <textarea
                    rows={4}
                    value={resume.summary}
                    onChange={(e) => updateSummary(e.target.value)}
                    placeholder="Write a brief professional summary or click 'Write with AI'..."
                    className="w-full rounded-xl border border-slate-200/80 dark:border-zinc-800/80 px-4 py-3 text-sm bg-transparent dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
                  />
                </div>
              </div>
            )}

            {/* EXPERIENCE TAB */}
            {activeTab === "experience" && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <Briefcase className="h-5 w-5 text-indigo-500" />
                      Work Experience
                    </h3>
                    <p className="text-xs text-slate-400 dark:text-zinc-500 mt-1">
                      List your career history (starting with the most recent).
                    </p>
                  </div>
                  <button
                    onClick={addExperience}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Work
                  </button>
                </div>

                {resume.experience.length === 0 ? (
                  <div className="p-8 text-center border-2 border-dashed border-slate-200 dark:border-zinc-800 rounded-2xl">
                    <p className="text-sm text-slate-400">No work experiences added yet.</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {resume.experience.map((exp, idx) => (
                      <div
                        key={exp.id}
                        className="p-5 border border-slate-200/80 dark:border-zinc-800/80 rounded-2xl bg-slate-50/30 dark:bg-zinc-800/20 relative space-y-4"
                      >
                        <button
                          onClick={() => removeExperience(exp.id)}
                          className="absolute right-4 top-4 text-slate-400 hover:text-red-500 transition"
                        >
                          <Trash2 className="h-4.5 w-4.5" />
                        </button>
                        <h4 className="font-bold text-indigo-600 dark:text-indigo-400 text-sm">
                          Experience #{idx + 1}
                        </h4>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-bold text-slate-500 dark:text-zinc-400 mb-1">
                              Company Name
                            </label>
                            <input
                              type="text"
                              value={exp.company}
                              onChange={(e) => updateExperience(exp.id, "company", e.target.value)}
                              placeholder="e.g., Cyberdyne Systems"
                              className="w-full rounded-xl border border-slate-200/80 dark:border-zinc-800/80 px-4 py-2.5 text-sm bg-transparent dark:text-white focus:ring-2 focus:ring-indigo-500"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-slate-500 dark:text-zinc-400 mb-1">
                              Job Title / Role
                            </label>
                            <input
                              type="text"
                              value={exp.role}
                              onChange={(e) => updateExperience(exp.id, "role", e.target.value)}
                              placeholder="e.g., Systems Analyst"
                              className="w-full rounded-xl border border-slate-200/80 dark:border-zinc-800/80 px-4 py-2.5 text-sm bg-transparent dark:text-white focus:ring-2 focus:ring-indigo-500"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-slate-500 dark:text-zinc-400 mb-1">
                              Start Date
                            </label>
                            <input
                              type="text"
                              value={exp.startDate}
                              onChange={(e) => updateExperience(exp.id, "startDate", e.target.value)}
                              placeholder="e.g., May 2021"
                              className="w-full rounded-xl border border-slate-200/80 dark:border-zinc-800/80 px-4 py-2.5 text-sm bg-transparent dark:text-white focus:ring-2 focus:ring-indigo-500"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-slate-500 dark:text-zinc-400 mb-1">
                              End Date
                            </label>
                            <input
                              type="text"
                              value={exp.endDate}
                              disabled={exp.current}
                              onChange={(e) => updateExperience(exp.id, "endDate", e.target.value)}
                              placeholder={exp.current ? "Present" : "e.g., Present or August 2024"}
                              className="w-full rounded-xl border border-slate-200/80 dark:border-zinc-800/80 px-4 py-2.5 text-sm bg-transparent dark:text-white focus:ring-2 focus:ring-indigo-500"
                            />
                          </div>
                          <div className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              checked={exp.current}
                              onChange={(e) => updateExperience(exp.id, "current", e.target.checked)}
                              className="rounded border-slate-300 dark:border-zinc-700 focus:ring-indigo-500"
                            />
                            <label className="text-xs font-semibold text-slate-600 dark:text-zinc-400">
                              Currently working here
                            </label>
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-slate-500 dark:text-zinc-400 mb-1">
                              Location
                            </label>
                            <input
                              type="text"
                              value={exp.location || ""}
                              onChange={(e) => updateExperience(exp.id, "location", e.target.value)}
                              placeholder="e.g., Tech City, CA"
                              className="w-full rounded-xl border border-slate-200/80 dark:border-zinc-800/80 px-4 py-2.5 text-sm bg-transparent dark:text-white focus:ring-2 focus:ring-indigo-500"
                            />
                          </div>
                        </div>

                        {/* Responsibilities */}
                        <div className="space-y-3 pt-3 border-t border-slate-200/50 dark:border-zinc-800/50">
                          <div className="flex justify-between items-center">
                            <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 uppercase">
                              Key Achievements & Responsibilities
                            </label>
                            <button
                              onClick={() => addResponsibility(exp.id)}
                              className="inline-flex items-center gap-1 text-[10px] font-bold text-indigo-600 dark:text-indigo-400"
                            >
                              <Plus className="h-3 w-3" />
                              Add Bullet
                            </button>
                          </div>
                          {exp.responsibilities.map((resp, bIdx) => (
                            <div key={bIdx} className="flex gap-2 items-start group">
                              <textarea
                                rows={2}
                                value={resp}
                                onChange={(e) => updateResponsibility(exp.id, bIdx, e.target.value)}
                                placeholder="Described role results, actions, and quantitative impacts..."
                                className="flex-1 rounded-xl border border-slate-200/80 dark:border-zinc-800/80 px-3 py-2 text-xs bg-transparent dark:text-white focus:ring-2 focus:ring-indigo-500"
                              />
                              <div className="flex flex-col gap-1">
                                <button
                                  onClick={() => handleImproveBullet(exp.id, bIdx)}
                                  disabled={isImprovingBullet[`${exp.id}-${bIdx}`]}
                                  className="p-1.5 text-indigo-600 hover:text-indigo-800 dark:text-indigo-400 dark:hover:text-indigo-300 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-800"
                                  title="AI Optimize Bullet"
                                >
                                  {isImprovingBullet[`${exp.id}-${bIdx}`] ? (
                                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                  ) : (
                                    <Sparkles className="h-3.5 w-3.5" />
                                  )}
                                </button>
                                <button
                                  onClick={() => removeResponsibility(exp.id, bIdx)}
                                  className="p-1.5 text-slate-400 hover:text-red-500 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-800 opacity-0 group-hover:opacity-100 transition-opacity"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* EDUCATION TAB */}
            {activeTab === "education" && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <GraduationCap className="h-5 w-5 text-indigo-500" />
                      Education
                    </h3>
                    <p className="text-xs text-slate-400 dark:text-zinc-500 mt-1">
                      Add degrees, colleges, certifications, and grades.
                    </p>
                  </div>
                  <button
                    onClick={addEducation}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Education
                  </button>
                </div>

                {resume.education.length === 0 ? (
                  <div className="p-8 text-center border-2 border-dashed border-slate-200 dark:border-zinc-800 rounded-2xl">
                    <p className="text-sm text-slate-400">No education entries added yet.</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {resume.education.map((edu, idx) => (
                      <div
                        key={edu.id}
                        className="p-5 border border-slate-200/80 dark:border-zinc-800/80 rounded-2xl bg-slate-50/30 dark:bg-zinc-800/20 relative space-y-4"
                      >
                        <button
                          onClick={() => removeEducation(edu.id)}
                          className="absolute right-4 top-4 text-slate-400 hover:text-red-500 transition"
                        >
                          <Trash2 className="h-4.5 w-4.5" />
                        </button>
                        <h4 className="font-bold text-indigo-600 dark:text-indigo-400 text-sm">
                          Education #{idx + 1}
                        </h4>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-bold text-slate-500 dark:text-zinc-400 mb-1">
                              College / University
                            </label>
                            <input
                              type="text"
                              value={edu.college}
                              onChange={(e) => updateEducation(edu.id, "college", e.target.value)}
                              placeholder="e.g., Stanford University"
                              className="w-full rounded-xl border border-slate-200/80 dark:border-zinc-800/80 px-4 py-2.5 text-sm bg-transparent dark:text-white focus:ring-2 focus:ring-indigo-500"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-slate-500 dark:text-zinc-400 mb-1">
                              Degree
                            </label>
                            <input
                              type="text"
                              value={edu.degree}
                              onChange={(e) => updateEducation(edu.id, "degree", e.target.value)}
                              placeholder="e.g., M.S. Computer Science"
                              className="w-full rounded-xl border border-slate-200/80 dark:border-zinc-800/80 px-4 py-2.5 text-sm bg-transparent dark:text-white focus:ring-2 focus:ring-indigo-500"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-slate-500 dark:text-zinc-400 mb-1">
                              Branch / Major
                            </label>
                            <input
                              type="text"
                              value={edu.branch || ""}
                              onChange={(e) => updateEducation(edu.id, "branch", e.target.value)}
                              placeholder="e.g., Artificial Intelligence"
                              className="w-full rounded-xl border border-slate-200/80 dark:border-zinc-800/80 px-4 py-2.5 text-sm bg-transparent dark:text-white focus:ring-2 focus:ring-indigo-500"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-slate-500 dark:text-zinc-400 mb-1">
                              GPA / Percentage
                            </label>
                            <input
                              type="text"
                              value={edu.cgpa || ""}
                              onChange={(e) => updateEducation(edu.id, "cgpa", e.target.value)}
                              placeholder="e.g., 3.92 / 4.0"
                              className="w-full rounded-xl border border-slate-200/80 dark:border-zinc-800/80 px-4 py-2.5 text-sm bg-transparent dark:text-white focus:ring-2 focus:ring-indigo-500"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-slate-500 dark:text-zinc-400 mb-1">
                              Start Date
                            </label>
                            <input
                              type="text"
                              value={edu.startDate}
                              onChange={(e) => updateEducation(edu.id, "startDate", e.target.value)}
                              placeholder="e.g., Sept 2018"
                              className="w-full rounded-xl border border-slate-200/80 dark:border-zinc-800/80 px-4 py-2.5 text-sm bg-transparent dark:text-white focus:ring-2 focus:ring-indigo-500"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-slate-500 dark:text-zinc-400 mb-1">
                              End Date
                            </label>
                            <input
                              type="text"
                              value={edu.endDate}
                              disabled={edu.current}
                              onChange={(e) => updateEducation(edu.id, "endDate", e.target.value)}
                              placeholder={edu.current ? "Present" : "e.g., June 2020"}
                              className="w-full rounded-xl border border-slate-200/80 dark:border-zinc-800/80 px-4 py-2.5 text-sm bg-transparent dark:text-white focus:ring-2 focus:ring-indigo-500"
                            />
                          </div>
                          <div className="flex items-center gap-2 md:col-span-2">
                            <input
                              type="checkbox"
                              checked={edu.current}
                              onChange={(e) => updateEducation(edu.id, "current", e.target.checked)}
                              className="rounded border-slate-300 dark:border-zinc-700 focus:ring-indigo-500"
                            />
                            <label className="text-xs font-semibold text-slate-600 dark:text-zinc-400">
                              Currently studying here
                            </label>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* PROJECTS TAB */}
            {activeTab === "projects" && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <FolderGit2 className="h-5 w-5 text-indigo-500" />
                      Projects
                    </h3>
                    <p className="text-xs text-slate-400 dark:text-zinc-500 mt-1">
                      Showcase side projects, open-source work, or research.
                    </p>
                  </div>
                  <button
                    onClick={addProject}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Project
                  </button>
                </div>

                {resume.projects.length === 0 ? (
                  <div className="p-8 text-center border-2 border-dashed border-slate-200 dark:border-zinc-800 rounded-2xl">
                    <p className="text-sm text-slate-400">No projects added yet.</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {resume.projects.map((proj, idx) => (
                      <div
                        key={proj.id}
                        className="p-5 border border-slate-200/80 dark:border-zinc-800/80 rounded-2xl bg-slate-50/30 dark:bg-zinc-800/20 relative space-y-4"
                      >
                        <button
                          onClick={() => removeProject(proj.id)}
                          className="absolute right-4 top-4 text-slate-400 hover:text-red-500 transition"
                        >
                          <Trash2 className="h-4.5 w-4.5" />
                        </button>
                        <h4 className="font-bold text-indigo-600 dark:text-indigo-400 text-sm">
                          Project #{idx + 1}
                        </h4>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-bold text-slate-500 dark:text-zinc-400 mb-1">
                              Project Name
                            </label>
                            <input
                              type="text"
                              value={proj.name}
                              onChange={(e) => updateProject(proj.id, "name", e.target.value)}
                              placeholder="e.g., Task Automation Engine"
                              className="w-full rounded-xl border border-slate-200/80 dark:border-zinc-800/80 px-4 py-2.5 text-sm bg-transparent dark:text-white focus:ring-2 focus:ring-indigo-500"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-slate-500 dark:text-zinc-400 mb-1">
                              Technologies Used (comma separated)
                            </label>
                            <input
                              type="text"
                              value={proj.technologies.join(", ")}
                              onChange={(e) =>
                                updateProject(
                                  proj.id,
                                  "technologies",
                                  e.target.value.split(",").map((s) => s.trim())
                                )
                              }
                              placeholder="e.g., Next.js, Node.js, Docker"
                              className="w-full rounded-xl border border-slate-200/80 dark:border-zinc-800/80 px-4 py-2.5 text-sm bg-transparent dark:text-white focus:ring-2 focus:ring-indigo-500"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-slate-500 dark:text-zinc-400 mb-1">
                              GitHub Link
                            </label>
                            <input
                              type="url"
                              value={proj.githubLink || ""}
                              onChange={(e) => updateProject(proj.id, "githubLink", e.target.value)}
                              placeholder="e.g., https://github.com/..."
                              className="w-full rounded-xl border border-slate-200/80 dark:border-zinc-800/80 px-4 py-2.5 text-sm bg-transparent dark:text-white focus:ring-2 focus:ring-indigo-500"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-slate-500 dark:text-zinc-400 mb-1">
                              Live URL
                            </label>
                            <input
                              type="url"
                              value={proj.liveUrl || ""}
                              onChange={(e) => updateProject(proj.id, "liveUrl", e.target.value)}
                              placeholder="e.g., https://myproject.com"
                              className="w-full rounded-xl border border-slate-200/80 dark:border-zinc-800/80 px-4 py-2.5 text-sm bg-transparent dark:text-white focus:ring-2 focus:ring-indigo-500"
                            />
                          </div>
                          <div className="md:col-span-2">
                            <div className="flex justify-between items-center mb-1">
                              <label className="block text-xs font-bold text-slate-500 dark:text-zinc-400">
                                Project Description
                              </label>
                              <button
                                type="button"
                                onClick={() => handleImproveProjectDescription(proj.id)}
                                disabled={isImprovingProject[proj.id]}
                                className="inline-flex items-center gap-1 text-[10px] font-bold text-indigo-600 dark:text-indigo-400 disabled:opacity-50"
                              >
                                {isImprovingProject[proj.id] ? (
                                  <Loader2 className="h-3 w-3 animate-spin" />
                                ) : (
                                  <Sparkles className="h-3 w-3" />
                                )}
                                Rewrite with AI
                              </button>
                            </div>
                            <textarea
                              rows={3}
                              value={proj.description}
                              onChange={(e) => updateProject(proj.id, "description", e.target.value)}
                              placeholder="Explain what problem it solved, the technical layout, and metrics..."
                              className="w-full rounded-xl border border-slate-200/80 dark:border-zinc-800/80 px-4 py-3 text-sm bg-transparent dark:text-white focus:ring-2 focus:ring-indigo-500"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* SKILLS TAB */}
            {activeTab === "skills" && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Wrench className="h-5 w-5 text-indigo-500" />
                    Skills List
                  </h3>
                  <p className="text-xs text-slate-400 dark:text-zinc-500 mt-1">
                    Group technical stacks, libraries, and languages separately. (Use commas to separate).
                  </p>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 uppercase mb-1">
                      Technical Skills / Core Tech
                    </label>
                    <textarea
                      rows={3}
                      value={resume.skills.technical.join(", ")}
                      onChange={(e) => handleSkillsChange("technical", e.target.value)}
                      placeholder="React, TypeScript, Python, Node.js, REST APIs, Git"
                      className="w-full rounded-xl border border-slate-200/80 dark:border-zinc-800/80 px-4 py-3 text-sm bg-transparent dark:text-white focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 uppercase mb-1">
                      Soft / Professional Skills
                    </label>
                    <textarea
                      rows={2}
                      value={resume.skills.soft.join(", ")}
                      onChange={(e) => handleSkillsChange("soft", e.target.value)}
                      placeholder="Agile Development, Technical Writing, Leadership, Team Collaboration"
                      className="w-full rounded-xl border border-slate-200/80 dark:border-zinc-800/80 px-4 py-3 text-sm bg-transparent dark:text-white focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 uppercase mb-1">
                      Languages
                    </label>
                    <textarea
                      rows={2}
                      value={resume.skills.languages.join(", ")}
                      onChange={(e) => handleSkillsChange("languages", e.target.value)}
                      placeholder="English (Fluent), Spanish (Conversational), German"
                      className="w-full rounded-xl border border-slate-200/80 dark:border-zinc-800/80 px-4 py-3 text-sm bg-transparent dark:text-white focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 uppercase mb-1">
                      Frameworks & Libraries
                    </label>
                    <textarea
                      rows={2}
                      value={(resume.skills.frameworks || []).join(", ")}
                      onChange={(e) => handleSkillsChange("frameworks", e.target.value)}
                      placeholder="React, Next.js, Express, FastAPI, Spring Boot, Django"
                      className="w-full rounded-xl border border-slate-200/80 dark:border-zinc-800/80 px-4 py-3 text-sm bg-transparent dark:text-white focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 uppercase mb-1">
                      Databases
                    </label>
                    <textarea
                      rows={2}
                      value={(resume.skills.databases || []).join(", ")}
                      onChange={(e) => handleSkillsChange("databases", e.target.value)}
                      placeholder="PostgreSQL, MongoDB, Redis, MySQL, Cassandra"
                      className="w-full rounded-xl border border-slate-200/80 dark:border-zinc-800/80 px-4 py-3 text-sm bg-transparent dark:text-white focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 uppercase mb-1">
                      Cloud Platforms & DevOps
                    </label>
                    <textarea
                      rows={2}
                      value={(resume.skills.cloudPlatforms || []).join(", ")}
                      onChange={(e) => handleSkillsChange("cloudPlatforms", e.target.value)}
                      placeholder="AWS, GCP, Azure, Docker, Kubernetes, CI/CD, Terraform"
                      className="w-full rounded-xl border border-slate-200/80 dark:border-zinc-800/80 px-4 py-3 text-sm bg-transparent dark:text-white focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 uppercase mb-1">
                      Tools & Other
                    </label>
                    <textarea
                      rows={2}
                      value={(resume.skills.tools || []).join(", ")}
                      onChange={(e) => handleSkillsChange("tools", e.target.value)}
                      placeholder="Git, VS Code, Jira, Figma, Postman, Slack"
                      className="w-full rounded-xl border border-slate-200/80 dark:border-zinc-800/80 px-4 py-3 text-sm bg-transparent dark:text-white focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* CERTIFICATES TAB */}
            {activeTab === "certificates" && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <Award className="h-5 w-5 text-indigo-500" />
                      Certifications
                    </h3>
                    <p className="text-xs text-slate-400 dark:text-zinc-500 mt-1">
                      Manage official industry credentials, awards, and licenses.
                    </p>
                  </div>
                  <button
                    onClick={addCertificate}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Cert
                  </button>
                </div>

                {resume.certificates.length === 0 ? (
                  <div className="p-8 text-center border-2 border-dashed border-slate-200 dark:border-zinc-800 rounded-2xl">
                    <p className="text-sm text-slate-400">No certifications added yet.</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {resume.certificates.map((cert, idx) => (
                      <div
                        key={cert.id}
                        className="p-5 border border-slate-200/80 dark:border-zinc-800/80 rounded-2xl bg-slate-50/30 dark:bg-zinc-800/20 relative space-y-4"
                      >
                        <button
                          onClick={() => removeCertificate(cert.id)}
                          className="absolute right-4 top-4 text-slate-400 hover:text-red-500 transition"
                        >
                          <Trash2 className="h-4.5 w-4.5" />
                        </button>
                        <h4 className="font-bold text-indigo-600 dark:text-indigo-400 text-sm">
                          Cert #{idx + 1}
                        </h4>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-bold text-slate-500 dark:text-zinc-400 mb-1">
                              Credential Name
                            </label>
                            <input
                              type="text"
                              value={cert.name}
                              onChange={(e) => updateCertificate(cert.id, "name", e.target.value)}
                              placeholder="AWS Certified Solutions Architect"
                              className="w-full rounded-xl border border-slate-200/80 dark:border-zinc-800/80 px-4 py-2.5 text-sm bg-transparent dark:text-white focus:ring-2 focus:ring-indigo-500"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-slate-500 dark:text-zinc-400 mb-1">
                              Issuing Organization
                            </label>
                            <input
                              type="text"
                              value={cert.organization}
                              onChange={(e) => updateCertificate(cert.id, "organization", e.target.value)}
                              placeholder="e.g., Amazon Web Services"
                              className="w-full rounded-xl border border-slate-200/80 dark:border-zinc-800/80 px-4 py-2.5 text-sm bg-transparent dark:text-white focus:ring-2 focus:ring-indigo-500"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-slate-500 dark:text-zinc-400 mb-1">
                              Date Earned
                            </label>
                            <input
                              type="text"
                              value={cert.date}
                              onChange={(e) => updateCertificate(cert.id, "date", e.target.value)}
                              placeholder="e.g., October 2023"
                              className="w-full rounded-xl border border-slate-200/80 dark:border-zinc-800/80 px-4 py-2.5 text-sm bg-transparent dark:text-white focus:ring-2 focus:ring-indigo-500"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-slate-500 dark:text-zinc-400 mb-1">
                              Credential Link / URL
                            </label>
                            <input
                              type="url"
                              value={cert.credentialUrl || ""}
                              onChange={(e) => updateCertificate(cert.id, "credentialUrl", e.target.value)}
                              placeholder="e.g., Verification Link"
                              className="w-full rounded-xl border border-slate-200/80 dark:border-zinc-800/80 px-4 py-2.5 text-sm bg-transparent dark:text-white focus:ring-2 focus:ring-indigo-500"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ACHIEVEMENTS TAB */}
            {activeTab === "achievements" && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Star className="h-5 w-5 text-indigo-500" />
                    Awards & Achievements
                  </h3>
                  <p className="text-xs text-slate-400 dark:text-zinc-500 mt-1">
                    List awards, publications, and volunteer experience (comma-separated).
                  </p>
                </div>

                <div className="space-y-5">
                  {/* Awards */}
                  <div className="p-5 border border-slate-200/80 dark:border-zinc-800/80 rounded-2xl bg-slate-50/30 dark:bg-zinc-800/20 space-y-3">
                    <div className="flex items-center gap-2">
                      <div className="h-8 w-8 rounded-lg bg-amber-500/10 flex items-center justify-center">
                        <Star className="h-4 w-4 text-amber-500" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-slate-900 dark:text-white">Honors & Awards</h4>
                        <p className="text-[10px] text-slate-400">Academic honors, professional recognitions, competitive wins</p>
                      </div>
                    </div>
                    <textarea
                      rows={3}
                      value={(resume.achievements?.awards || []).join(", ")}
                      onChange={(e) => updateAchievement("awards", e.target.value)}
                      placeholder="Dean's List 2022, Hackathon Winner — TechFest 2023, Employee of the Quarter"
                      className="w-full rounded-xl border border-slate-200/80 dark:border-zinc-800/80 px-4 py-3 text-sm bg-transparent dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
                    />
                    {(resume.achievements?.awards || []).length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {(resume.achievements.awards || []).map((award, i) => (
                          <span key={i} className="inline-flex items-center gap-1 bg-amber-50 dark:bg-amber-950/20 text-amber-700 dark:text-amber-400 text-[10px] font-semibold px-2 py-0.5 rounded-full">
                            <Star className="h-2.5 w-2.5" />
                            {award}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Publications */}
                  <div className="p-5 border border-slate-200/80 dark:border-zinc-800/80 rounded-2xl bg-slate-50/30 dark:bg-zinc-800/20 space-y-3">
                    <div className="flex items-center gap-2">
                      <div className="h-8 w-8 rounded-lg bg-indigo-500/10 flex items-center justify-center">
                        <FileText className="h-4 w-4 text-indigo-500" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-slate-900 dark:text-white">Publications & Research</h4>
                        <p className="text-[10px] text-slate-400">Papers, articles, research contributions, conference talks</p>
                      </div>
                    </div>
                    <textarea
                      rows={3}
                      value={(resume.achievements?.publications || []).join(", ")}
                      onChange={(e) => updateAchievement("publications", e.target.value)}
                      placeholder="Research paper on ML at IEEE 2024, Blog: Scaling React Apps to 10M Users"
                      className="w-full rounded-xl border border-slate-200/80 dark:border-zinc-800/80 px-4 py-3 text-sm bg-transparent dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
                    />
                    {(resume.achievements?.publications || []).length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {(resume.achievements.publications || []).map((pub, i) => (
                          <span key={i} className="bg-indigo-50 dark:bg-indigo-950/20 text-indigo-700 dark:text-indigo-400 text-[10px] font-semibold px-2 py-0.5 rounded-full">
                            {pub}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Volunteer Experience */}
                  <div className="p-5 border border-slate-200/80 dark:border-zinc-800/80 rounded-2xl bg-slate-50/30 dark:bg-zinc-800/20 space-y-3">
                    <div className="flex items-center gap-2">
                      <div className="h-8 w-8 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                        <Award className="h-4 w-4 text-emerald-500" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-slate-900 dark:text-white">Volunteer & Community Work</h4>
                        <p className="text-[10px] text-slate-400">Non-profit roles, open-source contributions, mentorship</p>
                      </div>
                    </div>
                    <textarea
                      rows={3}
                      value={(resume.achievements?.volunteerExperience || []).join(", ")}
                      onChange={(e) => updateAchievement("volunteerExperience", e.target.value)}
                      placeholder="Mentor at CodeForAll, Open-source contributor to React, Tech Lead at Hackathon NGO"
                      className="w-full rounded-xl border border-slate-200/80 dark:border-zinc-800/80 px-4 py-3 text-sm bg-transparent dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
                    />
                    {(resume.achievements?.volunteerExperience || []).length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {(resume.achievements.volunteerExperience || []).map((v, i) => (
                          <span key={i} className="bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 text-[10px] font-semibold px-2 py-0.5 rounded-full">
                            {v}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* AI CO-PILOT TAB */}
            {activeTab === "ai" && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-indigo-500" />
                    AI Resume Assistants
                  </h3>
                  <p className="text-xs text-slate-400 dark:text-zinc-500 mt-1">
                    Audit your resume match score or auto-generate a targeted cover letter.
                  </p>
                </div>

                {/* Sub Panel Sections */}
                <div className="border border-slate-200/80 dark:border-zinc-800/80 rounded-2xl p-5 space-y-4">
                  <h4 className="font-bold text-slate-900 dark:text-white text-sm flex items-center gap-1">
                    <ClipboardCheck className="h-4 w-4 text-indigo-500" />
                    ATS Optimization & Matcher
                  </h4>
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-500 dark:text-zinc-400 uppercase">
                      Paste Target Job Description (Optional)
                    </label>
                    <textarea
                      rows={3}
                      value={jobDescriptionForATS}
                      onChange={(e) => setJobDescriptionForATS(e.target.value)}
                      placeholder="Paste the job description here to calculate match scores and detect missing keywords..."
                      className="w-full rounded-xl border border-slate-200/80 dark:border-zinc-800/80 px-3 py-2 text-xs bg-transparent dark:text-white focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <button
                    onClick={handleAnalyzeATS}
                    disabled={isAnalyzingATS}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-slate-950 text-white hover:bg-slate-900 dark:bg-zinc-800 dark:hover:bg-zinc-700 px-4 py-2.5 text-xs font-semibold"
                  >
                    {isAnalyzingATS ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Sparkles className="h-4 w-4 text-indigo-400" />
                    )}
                    Run ATS Audit Scan
                  </button>

                  {/* ATS Results card */}
                  {atsReport && (
                    <div className="mt-4 p-4 rounded-xl bg-indigo-50/40 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-950/60 space-y-3">
                      <div className="flex justify-between items-center border-b border-indigo-100/60 dark:border-indigo-950/60 pb-2">
                        <span className="text-xs font-bold text-slate-800 dark:text-zinc-200">ATS Match Rating</span>
                        <span className="text-lg font-black text-indigo-600 dark:text-indigo-400">
                          {atsReport.score}/100
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-2 text-center text-[10px] text-slate-500">
                        <div>
                          <p className="font-bold text-slate-800 dark:text-zinc-300">{atsReport.keywordsScore}%</p>
                          <p>Keywords</p>
                        </div>
                        <div>
                          <p className="font-bold text-slate-800 dark:text-zinc-300">{atsReport.formattingScore}%</p>
                          <p>Format</p>
                        </div>
                        <div>
                          <p className="font-bold text-slate-800 dark:text-zinc-300">{atsReport.readabilityScore}%</p>
                          <p>Readability</p>
                        </div>
                      </div>

                      {atsReport.missingSkills.length > 0 && (
                        <div className="text-[11px]">
                          <p className="font-bold text-slate-800 dark:text-zinc-200">Suggested Keywords:</p>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {atsReport.missingSkills.map((s, i) => (
                              <span key={i} className="bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 px-1 rounded">
                                {s}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {atsReport.weakVerbs.length > 0 && (
                        <div className="text-[11px]">
                          <p className="font-bold text-slate-800 dark:text-zinc-200">Weak Verbs Detected:</p>
                          <p className="text-slate-600 mt-0.5">{atsReport.weakVerbs.join(", ")}</p>
                        </div>
                      )}

                      <p className="text-[11px] text-slate-600 italic border-t border-indigo-100/60 dark:border-indigo-950/60 pt-2 leading-relaxed">
                        {atsReport.detailedAnalysis}
                      </p>
                    </div>
                  )}
                </div>

                {/* Cover Letter Section */}
                <div className="border border-slate-200/80 dark:border-zinc-800/80 rounded-2xl p-5 space-y-4">
                  <h4 className="font-bold text-slate-900 dark:text-white text-sm flex items-center gap-1">
                    <FileSignature className="h-4 w-4 text-indigo-500" />
                    Cover Letter Generator
                  </h4>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 dark:text-zinc-400 uppercase mb-1">
                        Company Name
                      </label>
                      <input
                        type="text"
                        value={clCompanyName}
                        onChange={(e) => setClCompanyName(e.target.value)}
                        placeholder="e.g., Cyberdyne Systems"
                        className="w-full rounded-xl border border-slate-200/80 dark:border-zinc-800/80 px-3 py-2 text-xs bg-transparent dark:text-white focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 dark:text-zinc-400 uppercase mb-1">
                        Job Title
                      </label>
                      <input
                        type="text"
                        value={clJobTitle}
                        onChange={(e) => setClJobTitle(e.target.value)}
                        placeholder="e.g., Software Architect"
                        className="w-full rounded-xl border border-slate-200/80 dark:border-zinc-800/80 px-3 py-2 text-xs bg-transparent dark:text-white focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                    <div className="col-span-2">
                      <label className="block text-[10px] font-bold text-slate-500 dark:text-zinc-400 uppercase mb-1">
                        Hiring Manager / Team (Optional)
                      </label>
                      <input
                        type="text"
                        value={clHiringManager}
                        onChange={(e) => setClHiringManager(e.target.value)}
                        placeholder="e.g., John Miller or Tech Recruitment Team"
                        className="w-full rounded-xl border border-slate-200/80 dark:border-zinc-800/80 px-3 py-2 text-xs bg-transparent dark:text-white focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                  </div>

                  <button
                    onClick={handleGenerateCoverLetter}
                    disabled={isGeneratingCoverLetter}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 px-4 py-2.5 text-xs font-semibold"
                  >
                    {isGeneratingCoverLetter ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Sparkles className="h-4 w-4" />
                    )}
                    Generate Cover Letter
                  </button>

                  {coverLetter && (
                    <div className="mt-4 p-4 rounded-xl bg-slate-50 dark:bg-zinc-800/40 border border-slate-100 dark:border-zinc-800/80">
                      <div className="flex justify-between items-center mb-2 pb-1 border-b border-slate-200/60">
                        <span className="text-xs font-bold text-slate-700">Cover Letter Output</span>
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(coverLetter.content);
                            alert("Copied to clipboard!");
                          }}
                          className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400"
                        >
                          Copy Text
                        </button>
                      </div>
                      <pre className="text-[11px] text-slate-600 dark:text-zinc-300 whitespace-pre-wrap font-mono leading-relaxed max-h-60 overflow-y-auto">
                        {coverLetter.content}
                      </pre>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* STYLE & SETTINGS TAB */}
            {activeTab === "style" && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Settings className="h-5 w-5 text-indigo-500" />
                    Layout, Themes & Fonts
                  </h3>
                  <p className="text-xs text-slate-400 dark:text-zinc-500 mt-1">
                    Fine-tune styles and layouts in real-time.
                  </p>
                </div>

                {/* Templates selectors */}
                <div className="space-y-3">
                  <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 uppercase">
                    Select Layout Template
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {TEMPLATES.map((tpl) => (
                      <button
                        key={tpl.id}
                        onClick={() => setResume((prev) => ({ ...prev, templateId: tpl.id }))}
                        className={`p-2.5 text-left rounded-xl border text-xs font-semibold transition ${
                          resume.templateId === tpl.id
                            ? "border-indigo-600 bg-indigo-50/50 text-indigo-700 dark:border-indigo-400 dark:bg-indigo-950/20 dark:text-indigo-400"
                            : "border-slate-200/80 hover:bg-slate-50 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-800/60"
                        }`}
                      >
                        {tpl.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Theme colors */}
                <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-zinc-800/80">
                  <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 uppercase">
                    Accent Color Theme
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {THEME_COLORS.map((color) => (
                      <button
                        key={color.value}
                        onClick={() => setResume((prev) => ({ ...prev, themeColor: color.value }))}
                        className="h-8 w-8 rounded-full border border-black/10 dark:border-white/10 flex items-center justify-center transition-transform hover:scale-110"
                        style={{ backgroundColor: color.value }}
                        title={color.name}
                      >
                        {resume.themeColor === color.value && (
                          <Check className="h-4 w-4 text-white drop-shadow-sm font-bold" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Font Styles */}
                <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-zinc-800/80">
                  <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 uppercase">
                    Typography / Font Family
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {FONTS.map((font) => (
                      <button
                        key={font.name}
                        onClick={() => setResume((prev) => ({ ...prev, fontFamily: font.name }))}
                        className={`px-3 py-2 text-center rounded-xl border text-xs font-medium transition ${
                          resume.fontFamily === font.name
                            ? "border-indigo-600 bg-indigo-50/50 text-indigo-700 dark:border-indigo-400 dark:bg-indigo-950/20"
                            : "border-slate-200/80 hover:bg-slate-50 dark:border-zinc-800 dark:text-zinc-400"
                        }`}
                      >
                        {font.name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Live Resume Preview Panel */}
        <div className="hidden lg:flex lg:w-1/2 flex-col bg-slate-100 dark:bg-zinc-950 border-l border-slate-200 dark:border-zinc-900 overflow-y-auto">
          {/* Preview Toolbar */}
          <div className="sticky top-0 z-30 bg-slate-50 dark:bg-zinc-900/60 backdrop-blur border-b border-slate-200/60 dark:border-zinc-800/80 px-6 py-2 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase flex items-center gap-1.5">
              <Eye className="h-4 w-4" /> Live Document Canvas
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setZoom((prev) => Math.max(50, prev - 10))}
                className="p-1 rounded-lg hover:bg-slate-200 dark:hover:bg-zinc-800 text-slate-500"
                title="Zoom Out"
              >
                <ZoomOut className="h-4 w-4" />
              </button>
              <span className="text-xs font-bold text-slate-500">{zoom}%</span>
              <button
                onClick={() => setZoom((prev) => Math.min(150, prev + 10))}
                className="p-1 rounded-lg hover:bg-slate-200 dark:hover:bg-zinc-800 text-slate-500"
                title="Zoom In"
              >
                <ZoomIn className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Paper View Container */}
          <div className="flex-1 p-8 flex justify-center items-start">
            <div
              ref={previewRef}
              id="resume-print-element"
              className="w-[8.5in] min-h-[11in] shadow-xl border border-slate-200 dark:border-zinc-800 rounded-lg overflow-hidden bg-white origin-top transition-transform"
              style={{
                transform: `scale(${zoom / 100})`,
                transformOrigin: "top center",
              }}
            >
              {renderResumeTemplate()}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
