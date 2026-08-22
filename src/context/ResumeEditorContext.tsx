"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { Resume, PersonalInfo, Education, Experience, Project, Skills, Certificate, Achievement } from "@/types";
import { DEFAULT_RESUME_DATA } from "@/lib/constants";

interface ResumeEditorContextType {
  resumeData: Resume;
  setResumeData: React.Dispatch<React.SetStateAction<Resume>>;
  currentStep: number;
  setCurrentStep: (step: number) => void;
  updatePersonalInfo: (info: Partial<PersonalInfo>) => void;
  updateSummary: (summary: string) => void;
  addEducation: (edu: Omit<Education, "id">) => void;
  updateEducation: (id: string, edu: Partial<Education>) => void;
  deleteEducation: (id: string) => void;
  addExperience: (exp: Omit<Experience, "id">) => void;
  updateExperience: (id: string, exp: Partial<Experience>) => void;
  deleteExperience: (id: string) => void;
  addProject: (proj: Omit<Project, "id">) => void;
  updateProject: (id: string, proj: Partial<Project>) => void;
  deleteProject: (id: string) => void;
  updateSkills: (skills: Partial<Skills>) => void;
  addCertificate: (cert: Omit<Certificate, "id">) => void;
  updateCertificate: (id: string, cert: Partial<Certificate>) => void;
  deleteCertificate: (id: string) => void;
  updateAchievements: (achievements: Partial<Achievement>) => void;
  updateTemplateAndTheme: (templateId: string, themeColor: string, fontFamily: string) => void;
  isSaving: boolean;
  saveDraft: () => Promise<void>;
}

const ResumeEditorContext = createContext<ResumeEditorContextType | undefined>(undefined);

export const ResumeEditorProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [resumeData, setResumeData] = useState<Resume>(DEFAULT_RESUME_DATA as Resume);
  const [currentStep, setCurrentStepState] = useState<number>(1);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  // Load from local storage on mount (temporary client-side draft persistence)
  useEffect(() => {
    const saved = localStorage.getItem("active_resume_draft");
    if (saved) {
      try {
        const data = JSON.parse(saved);
        setTimeout(() => {
          setResumeData(data);
        }, 0);
      } catch (e) {
        console.error("Error loading resume draft from localStorage:", e);
      }
    }
  }, []);

  // Sync to local storage on change
  useEffect(() => {
    if (resumeData.id || resumeData.title !== "Untitled Resume" || resumeData.personalInfo.fullName) {
      localStorage.setItem("active_resume_draft", JSON.stringify(resumeData));
    }
  }, [resumeData]);

  const setCurrentStep = (step: number) => {
    if (step >= 1 && step <= 8) {
      setCurrentStepState(step);
    }
  };

  const updatePersonalInfo = (info: Partial<PersonalInfo>) => {
    setResumeData((prev) => ({
      ...prev,
      personalInfo: { ...prev.personalInfo, ...info },
    }));
  };

  const updateSummary = (summary: string) => {
    setResumeData((prev) => ({
      ...prev,
      summary,
    }));
  };

  const addEducation = (edu: Omit<Education, "id">) => {
    const newEdu: Education = {
      ...edu,
      id: Math.random().toString(36).substr(2, 9),
    };
    setResumeData((prev) => ({
      ...prev,
      education: [...prev.education, newEdu],
    }));
  };

  const updateEducation = (id: string, edu: Partial<Education>) => {
    setResumeData((prev) => ({
      ...prev,
      education: prev.education.map((item) => (item.id === id ? { ...item, ...edu } : item)),
    }));
  };

  const deleteEducation = (id: string) => {
    setResumeData((prev) => ({
      ...prev,
      education: prev.education.filter((item) => item.id !== id),
    }));
  };

  const addExperience = (exp: Omit<Experience, "id">) => {
    const newExp: Experience = {
      ...exp,
      id: Math.random().toString(36).substr(2, 9),
    };
    setResumeData((prev) => ({
      ...prev,
      experience: [...prev.experience, newExp],
    }));
  };

  const updateExperience = (id: string, exp: Partial<Experience>) => {
    setResumeData((prev) => ({
      ...prev,
      experience: prev.experience.map((item) => (item.id === id ? { ...item, ...exp } : item)),
    }));
  };

  const deleteExperience = (id: string) => {
    setResumeData((prev) => ({
      ...prev,
      experience: prev.experience.filter((item) => item.id !== id),
    }));
  };

  const addProject = (proj: Omit<Project, "id">) => {
    const newProj: Project = {
      ...proj,
      id: Math.random().toString(36).substr(2, 9),
    };
    setResumeData((prev) => ({
      ...prev,
      projects: [...prev.projects, newProj],
    }));
  };

  const updateProject = (id: string, proj: Partial<Project>) => {
    setResumeData((prev) => ({
      ...prev,
      projects: prev.projects.map((item) => (item.id === id ? { ...item, ...proj } : item)),
    }));
  };

  const deleteProject = (id: string) => {
    setResumeData((prev) => ({
      ...prev,
      projects: prev.projects.filter((item) => item.id !== id),
    }));
  };

  const updateSkills = (skills: Partial<Skills>) => {
    setResumeData((prev) => ({
      ...prev,
      skills: { ...prev.skills, ...skills },
    }));
  };

  const addCertificate = (cert: Omit<Certificate, "id">) => {
    const newCert: Certificate = {
      ...cert,
      id: Math.random().toString(36).substr(2, 9),
    };
    setResumeData((prev) => ({
      ...prev,
      certificates: [...prev.certificates, newCert],
    }));
  };

  const updateCertificate = (id: string, cert: Partial<Certificate>) => {
    setResumeData((prev) => ({
      ...prev,
      certificates: prev.certificates.map((item) => (item.id === id ? { ...item, ...cert } : item)),
    }));
  };

  const deleteCertificate = (id: string) => {
    setResumeData((prev) => ({
      ...prev,
      certificates: prev.certificates.filter((item) => item.id !== id),
    }));
  };

  const updateAchievements = (achievements: Partial<Achievement>) => {
    setResumeData((prev) => ({
      ...prev,
      achievements: { ...prev.achievements, ...achievements },
    }));
  };

  const updateTemplateAndTheme = (templateId: string, themeColor: string, fontFamily: string) => {
    setResumeData((prev) => ({
      ...prev,
      templateId,
      themeColor,
      fontFamily,
    }));
  };

  const saveDraft = async () => {
    setIsSaving(true);
    // Simulating API Save call
    await new Promise((resolve) => setTimeout(resolve, 800));
    localStorage.setItem("active_resume_draft", JSON.stringify(resumeData));
    setIsSaving(false);
  };

  return (
    <ResumeEditorContext.Provider
      value={{
        resumeData,
        setResumeData,
        currentStep,
        setCurrentStep,
        updatePersonalInfo,
        updateSummary,
        addEducation,
        updateEducation,
        deleteEducation,
        addExperience,
        updateExperience,
        deleteExperience,
        addProject,
        updateProject,
        deleteProject,
        updateSkills,
        addCertificate,
        updateCertificate,
        deleteCertificate,
        updateAchievements,
        updateTemplateAndTheme,
        isSaving,
        saveDraft,
      }}
    >
      {children}
    </ResumeEditorContext.Provider>
  );
};

export const useResumeEditor = () => {
  const context = useContext(ResumeEditorContext);
  if (context === undefined) {
    throw new Error("useResumeEditor must be used within a ResumeEditorProvider");
  }
  return context;
};
