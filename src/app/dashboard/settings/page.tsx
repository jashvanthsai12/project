"use client";

import React, { useState, useEffect } from "react";
import { TEMPLATES, THEME_COLORS, FONTS } from "@/lib/constants";
import { Settings, Save, Check, Sparkles } from "lucide-react";

export default function SettingsPage() {
  const [defaultTemplate, setDefaultTemplate] = useState("modern");
  const [defaultThemeColor, setDefaultThemeColor] = useState("#2563eb");
  const [defaultFontFamily, setDefaultFontFamily] = useState("Inter");
  const [aiTone, setAiTone] = useState("professional");
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("user_profile_settings");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        queueMicrotask(() => {
          setDefaultTemplate(parsed.defaultTemplateId || "modern");
          setDefaultThemeColor(parsed.defaultThemeColor || "#2563eb");
          setDefaultFontFamily(parsed.defaultFontFamily || "Inter");
          setAiTone(parsed.aiTone || "professional");
        });
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => {
      const config = {
        defaultTemplateId: defaultTemplate,
        defaultThemeColor,
        defaultFontFamily,
        aiTone,
      };
      localStorage.setItem("user_profile_settings", JSON.stringify(config));
      setIsSaving(false);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 2000);
    }, 800);
  };

  return (
    <div className="space-y-8 animate-fade-in max-w-4xl">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            Workspace Settings
            <Settings className="h-6 w-6 text-indigo-500" />
          </h1>
          <p className="text-sm text-slate-500 dark:text-zinc-400 mt-1">
            Customize global default templates, styles, accent colors, and AI preferences.
          </p>
        </div>

        <button
          onClick={handleSave}
          disabled={isSaving}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 text-sm font-semibold transition"
        >
          {isSaving ? (
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
          ) : saveSuccess ? (
            <Check className="h-4 w-4" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          Save Settings
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Style Defaults */}
        <div className="p-6 rounded-2xl border border-slate-200 bg-white dark:border-zinc-800 dark:bg-zinc-900 shadow-sm space-y-4">
          <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-1">
            Global Design Defaults
          </h3>
          <p className="text-xs text-slate-400">These will be pre-selected when building new resumes.</p>

          {/* Template Selector */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 uppercase">
              Default Layout Template
            </label>
            <select
              value={defaultTemplate}
              onChange={(e) => setDefaultTemplate(e.target.value)}
              className="w-full rounded-xl border border-slate-200/80 dark:border-zinc-800/80 px-3 py-2 text-xs bg-transparent dark:text-white focus:ring-2 focus:ring-indigo-500"
            >
              {TEMPLATES.map((t) => (
                <option key={t.id} value={t.id} className="dark:bg-zinc-900">
                  {t.name}
                </option>
              ))}
            </select>
          </div>

          {/* Accent Color picker */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 uppercase">
              Default Accent Color
            </label>
            <div className="flex flex-wrap gap-2">
              {THEME_COLORS.map((color) => (
                <button
                  key={color.value}
                  onClick={() => setDefaultThemeColor(color.value)}
                  className="h-7 w-7 rounded-full border border-black/10 flex items-center justify-center transition hover:scale-105"
                  style={{ backgroundColor: color.value }}
                >
                  {defaultThemeColor === color.value && <Check className="h-4 w-4 text-white font-bold" />}
                </button>
              ))}
            </div>
          </div>

          {/* Font Family selector */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 uppercase">
              Default Font Family
            </label>
            <select
              value={defaultFontFamily}
              onChange={(e) => setDefaultFontFamily(e.target.value)}
              className="w-full rounded-xl border border-slate-200/80 dark:border-zinc-800/80 px-3 py-2 text-xs bg-transparent dark:text-white focus:ring-2 focus:ring-indigo-500"
            >
              {FONTS.map((f) => (
                <option key={f.name} value={f.name} className="dark:bg-zinc-900">
                  {f.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* AI Settings */}
        <div className="p-6 rounded-2xl border border-slate-200 bg-white dark:border-zinc-800 dark:bg-zinc-900 shadow-sm space-y-4">
          <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-1">
            AI Co-Pilot Preferences
          </h3>
          <p className="text-xs text-slate-400 font-semibold">Tweak writing tones and prompts context details.</p>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 uppercase">
              Writing Tone
            </label>
            <select
              value={aiTone}
              onChange={(e) => setAiTone(e.target.value)}
              className="w-full rounded-xl border border-slate-200/80 dark:border-zinc-800/80 px-3 py-2 text-xs bg-transparent dark:text-white focus:ring-2 focus:ring-indigo-500"
            >
              <option value="professional" className="dark:bg-zinc-900">Professional & Academic</option>
              <option value="creative" className="dark:bg-zinc-900">Creative & Bold</option>
              <option value="confident" className="dark:bg-zinc-900">Highly Confident / Executive</option>
              <option value="minimal" className="dark:bg-zinc-900">Sparse & Direct</option>
            </select>
          </div>

          <div className="p-4 bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-100/60 dark:border-indigo-950/60 rounded-xl space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-indigo-700 dark:text-indigo-400">
              <Sparkles className="h-4 w-4" /> AI Model Status
            </div>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              Workspace co-pilot is matching using Gemini 2.5 Flash for high-speed content compilation.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
