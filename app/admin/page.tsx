"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  Edit3,
  Eye,
  FolderKanban,
  Image as ImageIcon,
  Lock,
  LogOut,
  Plus,
  Save,
  Sparkles,
  Trash2,
  Upload,
  User,
  Briefcase,
  X,
  ExternalLink,
} from "lucide-react";
import type {
  CmsData,
  ExperienceItem,
  ProjectItem,
  TestimonialItem,
} from "@/lib/cms-types";
import { ProjectThumbnail } from "@/components/ProjectThumbnail";
import { LivePreviewModal } from "@/components/LivePreviewModal";

type AdminTab = "projects" | "profile" | "experience";

const ADMIN_PASSCODE = "admin123";

export default function AdminDashboardPage() {
  const [authed, setAuthed] = useState(false);
  const [passInput, setPassInput] = useState("");
  const [authError, setAuthError] = useState("");

  const [data, setData] = useState<CmsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<AdminTab>("projects");
  const [previewProject, setPreviewProject] = useState<ProjectItem | null>(
    null
  );

  // Project editor state
  const [editingProject, setEditingProject] = useState<ProjectItem | null>(
    null
  );
  const [isNewProject, setIsNewProject] = useState(false);
  const [tagsText, setTagsText] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);

  useEffect(() => {
    const savedAuth = sessionStorage.getItem("revan_cms_auth");
    if (savedAuth === "1") {
      setAuthed(true);
    }
    fetchCms();
  }, []);

  async function fetchCms() {
    setLoading(true);
    try {
      const res = await fetch("/api/cms", { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to load");
      const json = (await res.json()) as CmsData;
      setData(json);
    } catch {
      showToast("Failed to load CMS data");
    } finally {
      setLoading(false);
    }
  }

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  }

  async function persistCms(nextData: CmsData, successMsg = "Changes saved!") {
    setSaving(true);
    try {
      const res = await fetch("/api/cms", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nextData),
      });
      if (!res.ok) throw new Error("Save failed");
      const saved = (await res.json()) as CmsData;
      setData(saved);
      showToast(successMsg);
    } catch {
      showToast("Error saving changes");
    } finally {
      setSaving(false);
    }
  }

  async function handleImageUpload(
    file: File,
    onSuccess: (url: string) => void
  ) {
    setUploadingImage(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const json = await res.json();
      if (!res.ok) {
        showToast(json.error || "Upload failed");
        return;
      }
      onSuccess(json.url);
      showToast("Image uploaded!");
    } catch {
      showToast("Upload failed");
    } finally {
      setUploadingImage(false);
    }
  }

  function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    if (passInput === ADMIN_PASSCODE) {
      sessionStorage.setItem("revan_cms_auth", "1");
      setAuthed(true);
      setAuthError("");
    } else {
      setAuthError("Invalid passcode. Try: admin123");
    }
  }

  function openNewProjectModal() {
    const newProj: ProjectItem = {
      id: `proj-${Date.now()}`,
      title: "",
      slug: `project-${Date.now()}`,
      description: "",
      tags: ["Product Design"],
      thumbnailUrl: "",
      livePreviewUrl: "https://example.com",
      featuredInCollage: false,
      year: String(new Date().getFullYear()),
      client: "",
      accentColor: "#84CC16",
    };
    setIsNewProject(true);
    setEditingProject(newProj);
    setTagsText("Product Design, Web App");
  }

  function openEditProjectModal(project: ProjectItem) {
    setIsNewProject(false);
    setEditingProject({ ...project });
    setTagsText(project.tags.join(", "));
  }

  async function saveProjectForm(e: React.FormEvent) {
    e.preventDefault();
    if (!data || !editingProject) return;

    const cleanTags = tagsText
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    const slug =
      editingProject.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "") || editingProject.slug;

    const finalProject: ProjectItem = {
      ...editingProject,
      slug,
      tags: cleanTags.length ? cleanTags : ["Design"],
    };

    const nextProjects = isNewProject
      ? [finalProject, ...data.projects]
      : data.projects.map((p) => (p.id === finalProject.id ? finalProject : p));

    const nextData = { ...data, projects: nextProjects };
    await persistCms(
      nextData,
      isNewProject ? "Project added!" : "Project updated!"
    );
    setEditingProject(null);
  }

  async function deleteProject(id: string) {
    if (!data) return;
    const nextData = {
      ...data,
      projects: data.projects.filter((p) => p.id !== id),
    };
    await persistCms(nextData, "Project deleted");
  }

  async function toggleCollage(id: string) {
    if (!data) return;
    const nextData = {
      ...data,
      projects: data.projects.map((p) =>
        p.id === id ? { ...p, featuredInCollage: !p.featuredInCollage } : p
      ),
    };
    await persistCms(nextData, "Collage selection updated");
  }

  if (!authed) {
    return (
      <div className="min-h-screen bg-[#F5F5F4] flex items-center justify-center p-4">
        <div className="w-full max-w-sm bg-white rounded-3xl p-8 shadow-xl border border-black/5">
          <div className="w-12 h-12 rounded-2xl bg-[#98F83B] flex items-center justify-center mb-5">
            <Lock className="w-5 h-5 text-neutral-900" />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-neutral-900">
            Portfolio CMS Admin
          </h1>
          <p className="text-xs text-neutral-500 mt-1">
            Sign in to manage projects, thumbnails, live previews, and profile
            content.
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-medium text-neutral-700 mb-1.5">
                Admin Passcode
              </label>
              <input
                type="password"
                value={passInput}
                onChange={(e) => setPassInput(e.target.value)}
                placeholder="Enter passcode (admin123)"
                className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#98F83B]"
              />
              {authError && (
                <p className="text-xs text-rose-600 mt-1.5">{authError}</p>
              )}
            </div>
            <button
              type="submit"
              className="w-full py-3 rounded-full bg-[#1C1C1C] text-white text-sm font-medium hover:bg-neutral-800 transition cursor-pointer"
            >
              Unlock Dashboard
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-neutral-100 flex items-center justify-between text-xs text-neutral-500">
            <span>Demo passcode: admin123</span>
            <Link href="/" className="text-neutral-900 font-medium underline">
              Back to Site
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F5F4] text-[#141414]">
      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 px-4 py-3 rounded-full bg-[#181818] text-white text-xs font-medium shadow-xl">
          <Check className="w-4 h-4 text-[#98F83B]" />
          {toast}
        </div>
      )}

      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-white/85 backdrop-blur-md border-b border-black/[0.06]">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="p-2 rounded-full bg-neutral-100 hover:bg-neutral-200 transition"
              title="Back to Portfolio"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div>
              <h1 className="text-sm sm:text-base font-semibold tracking-tight">
                Portfolio CMS Dashboard
              </h1>
              <p className="text-[11px] text-neutral-500 hidden sm:block">
                Edit projects, live previews, thumbnails &amp; site copy
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#98F83B] text-neutral-900 text-xs font-semibold hover:brightness-95 transition"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              View Live Site
            </Link>
            <button
              type="button"
              onClick={() => {
                sessionStorage.removeItem("revan_cms_auth");
                setAuthed(false);
              }}
              className="p-2 rounded-full border border-neutral-200 text-neutral-600 hover:bg-neutral-100 transition cursor-pointer"
              title="Lock Dashboard"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-8 py-8">
        {/* Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div className="inline-flex p-1 rounded-full bg-white border border-black/[0.06] shadow-xs">
            <button
              type="button"
              onClick={() => setActiveTab("projects")}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium transition cursor-pointer ${
                activeTab === "projects"
                  ? "bg-[#181818] text-white"
                  : "text-neutral-600 hover:text-neutral-900"
              }`}
            >
              <FolderKanban className="w-3.5 h-3.5" />
              Projects &amp; Previews
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("profile")}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium transition cursor-pointer ${
                activeTab === "profile"
                  ? "bg-[#181818] text-white"
                  : "text-neutral-600 hover:text-neutral-900"
              }`}
            >
              <User className="w-3.5 h-3.5" />
              Profile &amp; Hero
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("experience")}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium transition cursor-pointer ${
                activeTab === "experience"
                  ? "bg-[#181818] text-white"
                  : "text-neutral-600 hover:text-neutral-900"
              }`}
            >
              <Briefcase className="w-3.5 h-3.5" />
              Experience &amp; Quotes
            </button>
          </div>

          {activeTab === "projects" && (
            <button
              type="button"
              onClick={openNewProjectModal}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1C1C1C] text-white text-xs font-medium hover:bg-neutral-800 transition shadow-sm cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add New Project
            </button>
          )}
        </div>

        {loading || !data ? (
          <div className="py-20 text-center text-sm text-neutral-500">
            Loading CMS data...
          </div>
        ) : (
          <>
            {/* TAB 1: PROJECTS */}
            {activeTab === "projects" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {data.projects.map((project) => (
                  <div
                    key={project.id}
                    className="bg-white rounded-3xl border border-black/[0.06] overflow-hidden shadow-xs flex flex-col"
                  >
                    <div className="relative aspect-[16/10] bg-neutral-100 border-b border-black/5 overflow-hidden group">
                      <ProjectThumbnail project={project} />
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/35 transition-colors flex items-center justify-center">
                        <button
                          type="button"
                          onClick={() => setPreviewProject(project)}
                          className="opacity-0 group-hover:opacity-100 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white text-neutral-900 text-xs font-medium shadow-md cursor-pointer transition"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          Live Preview
                        </button>
                      </div>
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="font-semibold text-base text-neutral-900">
                              {project.title}
                            </h3>
                            {project.featuredInCollage && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#98F83B] text-neutral-900 text-[10px] font-semibold">
                                <Sparkles className="w-2.5 h-2.5" />
                                Collage
                              </span>
                            )}
                          </div>
                          <span className="text-xs font-mono text-neutral-400">
                            {project.year}
                          </span>
                        </div>
                        <p className="text-xs text-neutral-500 mt-1 line-clamp-2">
                          {project.description}
                        </p>
                        <div className="flex flex-wrap gap-1.5 mt-3">
                          {project.tags.map((tag) => (
                            <span
                              key={tag}
                              className="px-2.5 py-0.5 rounded-full bg-neutral-100 text-[11px] text-neutral-600"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="pt-3 border-t border-neutral-100 flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => toggleCollage(project.id)}
                          className={`text-[11px] font-medium px-3 py-1.5 rounded-full border transition cursor-pointer ${
                            project.featuredInCollage
                              ? "border-lime-400 bg-lime-50 text-lime-900"
                              : "border-neutral-200 text-neutral-600 hover:bg-neutral-50"
                          }`}
                        >
                          {project.featuredInCollage
                            ? "Featured in Collage"
                            : "Add to Collage"}
                        </button>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditProjectModal(project)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-neutral-100 hover:bg-neutral-200 text-xs font-medium text-neutral-800 transition cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteProject(project.id)}
                            className="p-2 rounded-full text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                            title="Delete project"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* TAB 2: PROFILE & HERO SETTINGS */}
            {activeTab === "profile" && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  persistCms(data, "Profile & Hero updated!");
                }}
                className="bg-white rounded-3xl border border-black/[0.06] p-6 sm:p-8 shadow-xs space-y-6"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-medium text-neutral-700 mb-1.5">
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={data.settings.name}
                      onChange={(e) =>
                        setData({
                          ...data,
                          settings: {
                            ...data.settings,
                            name: e.target.value,
                            shortName: e.target.value,
                          },
                        })
                      }
                      className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-neutral-700 mb-1.5">
                      Role Title (Italic Serif)
                    </label>
                    <input
                      type="text"
                      value={data.settings.roleTitle}
                      onChange={(e) =>
                        setData({
                          ...data,
                          settings: {
                            ...data.settings,
                            roleTitle: e.target.value,
                          },
                        })
                      }
                      className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-neutral-700 mb-1.5">
                      Award Badge
                    </label>
                    <input
                      type="text"
                      value={data.settings.awardBadge}
                      onChange={(e) =>
                        setData({
                          ...data,
                          settings: {
                            ...data.settings,
                            awardBadge: e.target.value,
                          },
                        })
                      }
                      className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-neutral-700 mb-1.5">
                      Availability Pill Text
                    </label>
                    <input
                      type="text"
                      value={data.settings.availabilityText}
                      onChange={(e) =>
                        setData({
                          ...data,
                          settings: {
                            ...data.settings,
                            availabilityText: e.target.value,
                          },
                        })
                      }
                      className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 text-sm"
                    />
                  </div>
                </div>

                {/* Portrait Upload */}
                <div className="p-4 rounded-2xl bg-neutral-50 border border-neutral-200/70 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <img
                      src={data.settings.portraitUrl}
                      alt="Portrait"
                      className="w-16 h-16 rounded-2xl object-cover bg-white border border-black/10 grayscale"
                    />
                    <div>
                      <div className="text-xs font-semibold text-neutral-900">
                        Hero &amp; About Portrait
                      </div>
                      <div className="text-[11px] text-neutral-500 font-mono">
                        {data.settings.portraitUrl}
                      </div>
                    </div>
                  </div>
                  <label className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-neutral-200 text-xs font-medium hover:bg-neutral-100 transition cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    {uploadingImage ? "Uploading..." : "Upload New Photo"}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) {
                          handleImageUpload(f, (url) =>
                            setData({
                              ...data,
                              settings: { ...data.settings, portraitUrl: url },
                            })
                          );
                        }
                      }}
                    />
                  </label>
                </div>

                <div>
                  <label className="block text-xs font-medium text-neutral-700 mb-1.5">
                    Hero Right Bio
                  </label>
                  <textarea
                    rows={2}
                    value={data.settings.heroBio}
                    onChange={(e) =>
                      setData({
                        ...data,
                        settings: { ...data.settings, heroBio: e.target.value },
                      })
                    }
                    className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-neutral-700 mb-1.5">
                    Intro Statement (Scroll Reveal Text)
                  </label>
                  <textarea
                    rows={2}
                    value={data.settings.introStatement}
                    onChange={(e) =>
                      setData({
                        ...data,
                        settings: {
                          ...data.settings,
                          introStatement: e.target.value,
                        },
                      })
                    }
                    className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-neutral-700 mb-1.5">
                    About Bio
                  </label>
                  <textarea
                    rows={3}
                    value={data.settings.aboutBio}
                    onChange={(e) =>
                      setData({
                        ...data,
                        settings: {
                          ...data.settings,
                          aboutBio: e.target.value,
                        },
                      })
                    }
                    className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-medium text-neutral-700 mb-1.5">
                      Contact Email
                    </label>
                    <input
                      type="email"
                      value={data.settings.contactEmail}
                      onChange={(e) =>
                        setData({
                          ...data,
                          settings: {
                            ...data.settings,
                            contactEmail: e.target.value,
                          },
                        })
                      }
                      className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-neutral-700 mb-1.5">
                      CTA Heading
                    </label>
                    <input
                      type="text"
                      value={data.settings.ctaHeading}
                      onChange={(e) =>
                        setData({
                          ...data,
                          settings: {
                            ...data.settings,
                            ctaHeading: e.target.value,
                          },
                        })
                      }
                      className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 text-sm"
                    />
                  </div>
                </div>

                <div className="pt-4 flex justify-end">
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#1C1C1C] text-white text-sm font-medium hover:bg-neutral-800 transition cursor-pointer disabled:opacity-50"
                  >
                    <Save className="w-4 h-4" />
                    {saving ? "Saving..." : "Save Profile Settings"}
                  </button>
                </div>
              </form>
            )}

            {/* TAB 3: EXPERIENCE & TESTIMONIALS */}
            {activeTab === "experience" && (
              <div className="space-y-8">
                {/* Experience Section */}
                <div className="bg-white rounded-3xl border border-black/[0.06] p-6 sm:p-8 shadow-xs">
                  <div className="flex items-center justify-between mb-5">
                    <h2 className="text-lg font-semibold">Work Experience</h2>
                    <button
                      type="button"
                      onClick={() => {
                        const nextExp: ExperienceItem = {
                          id: `exp-${Date.now()}`,
                          role: "New Role",
                          company: "Company Name",
                          period: "2025 → Now",
                        };
                        setData({
                          ...data,
                          experiences: [nextExp, ...data.experiences],
                        });
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-neutral-100 hover:bg-neutral-200 text-xs font-medium cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add Role
                    </button>
                  </div>

                  <div className="space-y-3">
                    {data.experiences.map((exp, idx) => (
                      <div
                        key={exp.id}
                        className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center p-3 rounded-2xl bg-neutral-50 border border-neutral-200/60"
                      >
                        <input
                          type="text"
                          value={exp.role}
                          onChange={(e) => {
                            const updated = [...data.experiences];
                            updated[idx] = { ...exp, role: e.target.value };
                            setData({ ...data, experiences: updated });
                          }}
                          placeholder="Role"
                          className="sm:col-span-4 px-3 py-2 rounded-xl bg-white border border-neutral-200 text-xs"
                        />
                        <input
                          type="text"
                          value={exp.company}
                          onChange={(e) => {
                            const updated = [...data.experiences];
                            updated[idx] = { ...exp, company: e.target.value };
                            setData({ ...data, experiences: updated });
                          }}
                          placeholder="Company"
                          className="sm:col-span-4 px-3 py-2 rounded-xl bg-white border border-neutral-200 text-xs"
                        />
                        <input
                          type="text"
                          value={exp.period}
                          onChange={(e) => {
                            const updated = [...data.experiences];
                            updated[idx] = { ...exp, period: e.target.value };
                            setData({ ...data, experiences: updated });
                          }}
                          placeholder="Period"
                          className="sm:col-span-3 px-3 py-2 rounded-xl bg-white border border-neutral-200 text-xs font-mono"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setData({
                              ...data,
                              experiences: data.experiences.filter(
                                (item) => item.id !== exp.id
                              ),
                            })
                          }
                          className="sm:col-span-1 p-2 rounded-full text-rose-600 hover:bg-rose-100/60 justify-self-end cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Testimonials Section */}
                <div className="bg-white rounded-3xl border border-black/[0.06] p-6 sm:p-8 shadow-xs">
                  <div className="flex items-center justify-between mb-5">
                    <h2 className="text-lg font-semibold">Testimonials</h2>
                    <button
                      type="button"
                      onClick={() => {
                        const nextTest: TestimonialItem = {
                          id: `test-${Date.now()}`,
                          quote: "Amazing product design collaboration!",
                          author: "Client Name",
                          role: "Founder",
                        };
                        setData({
                          ...data,
                          testimonials: [...data.testimonials, nextTest],
                        });
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-neutral-100 hover:bg-neutral-200 text-xs font-medium cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add Quote
                    </button>
                  </div>

                  <div className="space-y-4">
                    {data.testimonials.map((t, idx) => (
                      <div
                        key={t.id}
                        className="p-4 rounded-2xl bg-neutral-50 border border-neutral-200/60 space-y-3"
                      >
                        <textarea
                          rows={2}
                          value={t.quote}
                          onChange={(e) => {
                            const updated = [...data.testimonials];
                            updated[idx] = { ...t, quote: e.target.value };
                            setData({ ...data, testimonials: updated });
                          }}
                          className="w-full px-3 py-2 rounded-xl bg-white border border-neutral-200 text-xs"
                        />
                        <div className="flex flex-wrap items-center gap-3">
                          <input
                            type="text"
                            value={t.author}
                            onChange={(e) => {
                              const updated = [...data.testimonials];
                              updated[idx] = { ...t, author: e.target.value };
                              setData({ ...data, testimonials: updated });
                            }}
                            placeholder="Author"
                            className="flex-1 min-w-[140px] px-3 py-2 rounded-xl bg-white border border-neutral-200 text-xs"
                          />
                          <input
                            type="text"
                            value={t.role}
                            onChange={(e) => {
                              const updated = [...data.testimonials];
                              updated[idx] = { ...t, role: e.target.value };
                              setData({ ...data, testimonials: updated });
                            }}
                            placeholder="Role / Company"
                            className="flex-1 min-w-[140px] px-3 py-2 rounded-xl bg-white border border-neutral-200 text-xs"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setData({
                                ...data,
                                testimonials: data.testimonials.filter(
                                  (item) => item.id !== t.id
                                ),
                              })
                            }
                            className="p-2 rounded-full text-rose-600 hover:bg-rose-100/60 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() =>
                      persistCms(data, "Experience & testimonials saved!")
                    }
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#1C1C1C] text-white text-sm font-medium hover:bg-neutral-800 transition cursor-pointer disabled:opacity-50"
                  >
                    <Save className="w-4 h-4" />
                    {saving ? "Saving..." : "Save Experience & Quotes"}
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </main>

      {/* PROJECT EDITOR MODAL */}
      {editingProject && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4"
          onClick={() => setEditingProject(null)}
        >
          <div
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-black/5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold">
                {isNewProject ? "Add New Project" : "Edit Project"}
              </h2>
              <button
                type="button"
                onClick={() => setEditingProject(null)}
                className="p-2 rounded-full bg-neutral-100 hover:bg-neutral-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={saveProjectForm} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-neutral-700 mb-1">
                    Project Title *
                  </label>
                  <input
                    required
                    type="text"
                    value={editingProject.title}
                    onChange={(e) =>
                      setEditingProject({
                        ...editingProject,
                        title: e.target.value,
                      })
                    }
                    placeholder="e.g. Finvera Dashboard"
                    className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-700 mb-1">
                    Tags (comma separated)
                  </label>
                  <input
                    type="text"
                    value={tagsText}
                    onChange={(e) => setTagsText(e.target.value)}
                    placeholder="Fintech, Product Design"
                    className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-neutral-700 mb-1">
                    Client
                  </label>
                  <input
                    type="text"
                    value={editingProject.client || ""}
                    onChange={(e) =>
                      setEditingProject({
                        ...editingProject,
                        client: e.target.value,
                      })
                    }
                    placeholder="Client / Company"
                    className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-700 mb-1">
                    Year
                  </label>
                  <input
                    type="text"
                    value={editingProject.year}
                    onChange={(e) =>
                      setEditingProject({
                        ...editingProject,
                        year: e.target.value,
                      })
                    }
                    placeholder="2025"
                    className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-700 mb-1">
                  Live Preview URL
                </label>
                <input
                  type="url"
                  value={editingProject.livePreviewUrl}
                  onChange={(e) =>
                    setEditingProject({
                      ...editingProject,
                      livePreviewUrl: e.target.value,
                    })
                  }
                  placeholder="https://your-live-project.com"
                  className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 text-sm font-mono"
                />
              </div>

              {/* Thumbnail Upload + URL */}
              <div className="p-4 rounded-2xl bg-neutral-50 border border-neutral-200/70 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-neutral-800 flex items-center gap-1.5">
                    <ImageIcon className="w-4 h-4" />
                    Project Thumbnail / Screenshot
                  </span>
                  <label className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-neutral-200 text-xs font-medium hover:bg-neutral-100 cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    {uploadingImage ? "Uploading..." : "Upload File"}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) {
                          handleImageUpload(f, (url) =>
                            setEditingProject((prev) =>
                              prev ? { ...prev, thumbnailUrl: url } : prev
                            )
                          );
                        }
                      }}
                    />
                  </label>
                </div>

                <input
                  type="text"
                  value={editingProject.thumbnailUrl}
                  onChange={(e) =>
                    setEditingProject({
                      ...editingProject,
                      thumbnailUrl: e.target.value,
                    })
                  }
                  placeholder="Or paste image URL (/uploads/... or https://...)"
                  className="w-full px-3.5 py-2 rounded-xl bg-white border border-neutral-200 text-xs font-mono"
                />

                <div className="aspect-[16/9] rounded-xl overflow-hidden border border-black/10 bg-white">
                  <ProjectThumbnail project={editingProject} />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-700 mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={editingProject.description}
                  onChange={(e) =>
                    setEditingProject({
                      ...editingProject,
                      description: e.target.value,
                    })
                  }
                  placeholder="Describe the challenge, solution, and impact..."
                  className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 text-sm"
                />
              </div>

              <label className="flex items-center gap-2.5 text-xs font-medium text-neutral-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editingProject.featuredInCollage}
                  onChange={(e) =>
                    setEditingProject({
                      ...editingProject,
                      featuredInCollage: e.target.checked,
                    })
                  }
                  className="w-4 h-4 rounded accent-[#84CC16]"
                />
                Feature this project in the Green Hero Collage (&ldquo;Seen
                Recent Works&rdquo;)
              </label>

              <div className="pt-3 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditingProject(null)}
                  className="px-5 py-2.5 rounded-full border border-neutral-200 text-xs font-medium hover:bg-neutral-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#1C1C1C] text-white text-xs font-medium hover:bg-neutral-800 cursor-pointer disabled:opacity-50"
                >
                  <Save className="w-3.5 h-3.5" />
                  {saving ? "Saving..." : "Save Project"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* LIVE PREVIEW MODAL */}
      <LivePreviewModal
        project={previewProject}
        onClose={() => setPreviewProject(null)}
      />
    </div>
  );
}
