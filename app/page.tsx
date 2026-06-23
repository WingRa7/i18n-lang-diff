"use client";

import {
  AlertCircle,
  Check,
  CornerDownRight,
  Download,
  FileCheck,
  Filter,
  Moon,
  Search,
  Sun,
  Upload,
  X,
} from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useDropzone } from "react-dropzone";

/* ─── Types ─── */

interface FileState {
  file: File | null;
  name: string;
  data: Record<string, string> | null;
  error: string | null;
}

interface TranslationEntry {
  key: string;
  sourceValue: string;
  targetValue: string;
}

/* ─── Utilities ─── */

function flattenObject(
  obj: Record<string, unknown>,
  prefix = "",
): Record<string, string> {
  const result: Record<string, string> = {};
  for (const [key, value] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (typeof value === "object" && value !== null && !Array.isArray(value)) {
      Object.assign(
        result,
        flattenObject(value as Record<string, unknown>, path),
      );
    } else {
      result[path] = String(value);
    }
  }
  return result;
}

function unflattenObject(
  flat: Record<string, string>,
): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const [path, value] of Object.entries(flat)) {
    const keys = path.split(".");
    let current = result;
    for (let i = 0; i < keys.length - 1; i++) {
      const k = keys[i];
      if (
        !(k in current) ||
        typeof current[k] !== "object" ||
        current[k] === null
      ) {
        current[k] = {};
      }
      current = current[k] as Record<string, unknown>;
    }
    current[keys[keys.length - 1]] = value;
  }
  return result;
}

function readFileAsText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsText(file);
  });
}

function parseJSON(
  text: string,
): { ok: true; data: Record<string, unknown> } | { ok: false; error: string } {
  try {
    const parsed = JSON.parse(text);
    if (
      typeof parsed !== "object" ||
      parsed === null ||
      Array.isArray(parsed)
    ) {
      return {
        ok: false,
        error: "File must contain a JSON object (not an array or scalar)",
      };
    }
    return { ok: true, data: parsed as Record<string, unknown> };
  } catch {
    return { ok: false, error: "Invalid JSON — check for syntax errors" };
  }
}

/* ─── Upload Zone Component ─── */

function UploadZone({
  label,
  subtitle,
  placeholder,
  accent,
  fileState,
  onFile,
  badge,
}: {
  label: string;
  subtitle: string;
  placeholder: string;
  accent?: boolean;
  fileState: FileState;
  onFile: (file: File) => void;
  badge?: string;
}) {
  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (acceptedFiles.length > 0) onFile(acceptedFiles[0]);
    },
    [onFile],
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "application/json": [".json"] },
    multiple: false,
  });

  const hasFile = fileState.file !== null;
  const hasError = fileState.error !== null;

  return (
    <div className="flex flex-col">
      {badge && (
        <span className="mb-1.5 inline-block rounded-md border border-zinc-200 bg-zinc-100 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-widest text-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400">
          {badge}
        </span>
      )}
      <div
        {...getRootProps()}
        className={[
          "group relative flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-8 transition-all duration-200",
        hasError
          ? "border-red-300 bg-red-50/50 dark:border-red-800 dark:bg-red-950/40"
          : hasFile
            ? "border-emerald-300 bg-emerald-50/50 dark:border-emerald-700 dark:bg-emerald-950/40"
            : isDragActive
              ? "border-zinc-500 bg-zinc-200 dark:border-zinc-700 dark:bg-zinc-800/60"
              : accent
                ? "border-zinc-300 hover:border-zinc-500 hover:bg-zinc-200/50 dark:border-zinc-700 dark:hover:border-zinc-700 dark:hover:bg-zinc-800/40"
                : "border-zinc-300 hover:border-zinc-400 hover:bg-zinc-50 dark:border-zinc-700 dark:hover:border-zinc-600 dark:hover:bg-zinc-900/60",
      ].join(" ")}
    >
      <input {...getInputProps()} />

      {hasFile ? (
        <div className="flex flex-col items-center gap-2">
          <div className="rounded-full bg-emerald-100 p-2.5 dark:bg-emerald-900/60">
            <FileCheck className="h-5 w-5 text-emerald-600 dark:text-emerald-300" />
          </div>
          <p className="font-medium text-emerald-800 dark:text-emerald-300">
            {fileState.name}
          </p>
          <p className="text-sm text-emerald-600 dark:text-emerald-400">
            {Object.keys(fileState.data ?? {}).length} keys loaded
          </p>
          <p className="mt-1 text-xs text-zinc-400 dark:text-zinc-500">
            Click or drag to replace
          </p>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3">
          <div
            className={`rounded-full p-3 ${
              accent
                ? "bg-zinc-200 dark:bg-zinc-800/60"
                : "bg-zinc-100 dark:bg-zinc-800"
            }`}
          >
            <Upload
              className={`h-5 w-5 ${
                accent
                  ? "text-zinc-600 dark:text-zinc-500"
                  : "text-zinc-400 dark:text-zinc-500"
              }`}
            />
          </div>
          <div className="text-center">
            <p className="font-medium text-zinc-700 dark:text-zinc-300">
              {label}
            </p>
            <p className="mt-0.5 text-sm text-zinc-500 dark:text-zinc-400">
              {subtitle}
            </p>
          </div>
          <p className="text-xs text-zinc-400 dark:text-zinc-500">
            {isDragActive ? "Drop file here…" : placeholder}
          </p>
        </div>
      )}

      {hasError && (
        <div className="absolute inset-0 flex items-center justify-center rounded-xl bg-red-50/90 backdrop-blur-[1px] dark:bg-red-950/80">
          <div className="flex items-center gap-2 text-sm text-red-600 dark:text-red-400">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{fileState.error}</span>
          </div>
        </div>
      )}
    </div>
    </div>
  );
}

/* ─── Translation Row Component ─── */

function TranslationRow({
  entry,
  isFocused,
  onChange,
  onFocus,
  onKeyDown,
}: {
  entry: TranslationEntry;
  isFocused: boolean;
  onChange: (value: string) => void;
  onFocus: () => void;
  onKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const isEmpty = entry.targetValue.trim() === "";

  useEffect(() => {
    if (isFocused && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isFocused]);

  return (
    <div
      className={[
        "group grid grid-cols-12 gap-3 rounded-lg border px-4 py-3 transition-all duration-150",
        isEmpty
          ? "border-amber-200 bg-amber-50/40 dark:border-amber-800 dark:bg-amber-950/30"
          : "border-transparent bg-white hover:border-zinc-200 hover:bg-zinc-50/50 dark:bg-zinc-900 dark:hover:border-zinc-700 dark:hover:bg-zinc-800/50",
        isFocused
          ? "border-zinc-400 bg-zinc-200/50 shadow-sm dark:border-zinc-800 dark:bg-zinc-800/60 dark:shadow-none"
          : "",
      ].join(" ")}
    >
      {/* Left side: key + source */}
      <div className="col-span-5 flex min-w-0 flex-col justify-center gap-0.5">
        <code className="truncate text-xs font-medium text-zinc-400 dark:text-zinc-500">
          {entry.key}
        </code>
        <span className="truncate text-sm text-zinc-800 dark:text-zinc-200">
          {entry.sourceValue}
        </span>
      </div>

      {/* Right side: target input */}
      <div className="col-span-7 flex items-center gap-2">
        <div className="relative flex-1">
          <input
            ref={inputRef}
            type="text"
            value={entry.targetValue}
            onChange={(e) => onChange(e.target.value)}
            onFocus={onFocus}
            onKeyDown={onKeyDown}
            placeholder={isEmpty ? "Enter translation…" : "Edit translation…"}
            className={[
              "w-full rounded-md border bg-white px-3 py-2 text-sm text-zinc-800 outline-none transition-all",
              "placeholder:text-zinc-400 dark:placeholder:text-zinc-500",
              "dark:bg-zinc-800 dark:text-zinc-200",
              isEmpty
                ? "border-amber-300 focus:border-zinc-600 focus:ring-2 focus:ring-zinc-600/20 dark:border-amber-700 dark:focus:border-zinc-500 dark:focus:ring-zinc-500/20"
                : "border-zinc-200 focus:border-zinc-600 focus:ring-2 focus:ring-zinc-600/20 dark:border-zinc-700 dark:focus:border-zinc-500 dark:focus:ring-zinc-500/20",
            ].join(" ")}
          />
        </div>

        {!isEmpty && (
          <div className="shrink-0 rounded-full bg-emerald-100 p-1 dark:bg-emerald-900/50">
            <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── Main Page ─── */

export default function Home() {
  /* ── State ── */

  const [source, setSource] = useState<FileState>({
    file: null,
    name: "",
    data: null,
    error: null,
  });
  const [target, setTarget] = useState<FileState>({
    file: null,
    name: "",
    data: null,
    error: null,
  });
  const [editedValues, setEditedValues] = useState<Record<string, string>>({});
  const [searchQuery, setSearchQuery] = useState("");
  const [showMissingOnly, setShowMissingOnly] = useState(false);
  const [focusedKey, setFocusedKey] = useState<string | null>(null);
  const [isDark, setIsDark] = useState(false);

  /* ── Dark mode ── */

  useEffect(() => {
    const stored = localStorage.getItem("theme");
    if (stored === "dark") {
      setIsDark(true);
      document.documentElement.classList.add("dark");
    } else if (stored === "light") {
      setIsDark(false);
      document.documentElement.classList.remove("dark");
    } else {
      const prefersDark = window.matchMedia(
        "(prefers-color-scheme: dark)",
      ).matches;
      setIsDark(prefersDark);
      if (prefersDark) {
        document.documentElement.classList.add("dark");
      }
    }
  }, []);

  const toggleDark = useCallback(() => {
    setIsDark((prev) => {
      const next = !prev;
      if (next) {
        document.documentElement.classList.add("dark");
        localStorage.setItem("theme", "dark");
      } else {
        document.documentElement.classList.remove("dark");
        localStorage.setItem("theme", "light");
      }
      return next;
    });
  }, []);

  /* ── File handling ── */

  const handleSourceFile = useCallback(async (file: File) => {
    setSource((s) => ({ ...s, file, name: file.name, error: null }));
    try {
      const text = await readFileAsText(file);
      const result = parseJSON(text);
      if (!result.ok) {
        setSource((s) => ({ ...s, error: result.error }));
        return;
      }
      const flat = flattenObject(result.data);
      setSource((s) => ({ ...s, data: flat, error: null }));
    } catch {
      setSource((s) => ({
        ...s,
        error: "Failed to read file — please try again",
      }));
    }
  }, []);

  const handleTargetFile = useCallback(async (file: File) => {
    setTarget((s) => ({ ...s, file, name: file.name, error: null }));
    try {
      const text = await readFileAsText(file);
      const result = parseJSON(text);
      if (!result.ok) {
        setTarget((s) => ({ ...s, error: result.error }));
        return;
      }
      const flat = flattenObject(result.data);
      setTarget((s) => ({ ...s, data: flat, error: null }));
    } catch {
      setTarget((s) => ({
        ...s,
        error: "Failed to read file — please try again",
      }));
    }
  }, []);

  /* ── Merge target into edited values when target loads ── */

  useEffect(() => {
    if (!source.data) return;

    if (target.data) {
      const merged: Record<string, string> = {};
      for (const key of Object.keys(source.data)) {
        merged[key] = target.data[key] ?? "";
      }
      setEditedValues(merged);
    } else {
      const empty: Record<string, string> = {};
      for (const key of Object.keys(source.data)) {
        empty[key] = "";
      }
      setEditedValues(empty);
    }
  }, [source.data, target.data]);

  /* ── Import/Replace target values from a newly loaded target ── */

  const handleReplaceTarget = useCallback(
    (file: File) => {
      handleTargetFile(file);
    },
    [handleTargetFile],
  );

  /* ── Computed values ── */

  const entries: TranslationEntry[] = useMemo(() => {
    if (!source.data) return [];

    return Object.entries(source.data).map(([key, sourceValue]) => ({
      key,
      sourceValue,
      targetValue: editedValues[key] ?? "",
    }));
  }, [source.data, editedValues]);

  const filteredEntries = useMemo(() => {
    let result = entries;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (e) =>
          e.key.toLowerCase().includes(q) ||
          e.sourceValue.toLowerCase().includes(q),
      );
    }

    if (showMissingOnly) {
      result = result.filter((e) => e.targetValue.trim() === "");
    }

    return result;
  }, [entries, searchQuery, showMissingOnly]);

  const totalCount = entries.length;
  const completedCount = entries.filter(
    (e) => e.targetValue.trim() !== "",
  ).length;
  const progressPct =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  const missingCount = totalCount - completedCount;

  const editorVisible = source.data !== null;

  /* ── Editing ── */

  const handleEdit = useCallback((key: string, value: string) => {
    setEditedValues((prev) => ({ ...prev, [key]: value }));
  }, []);

  /* ── Keyboard shortcut ── */

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>, currentKey: string) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
        e.preventDefault();

        const currentIdx = filteredEntries.findIndex(
          (e) => e.key === currentKey,
        );
        if (currentIdx === -1) return;

        // Find the next entry that is empty/missing
        for (let i = currentIdx + 1; i < filteredEntries.length; i++) {
          if (!filteredEntries[i].targetValue.trim()) {
            setFocusedKey(filteredEntries[i].key);
            return;
          }
        }
        // Wrap around: find the first missing from the top
        for (let i = 0; i < currentIdx; i++) {
          if (!filteredEntries[i].targetValue.trim()) {
            setFocusedKey(filteredEntries[i].key);
            return;
          }
        }
      }
    },
    [filteredEntries],
  );

  /* ── Export ── */

  const handleExport = useCallback(() => {
    if (!source.data) return;

    const exportFlat: Record<string, string> = {};
    for (const key of Object.keys(source.data)) {
      exportFlat[key] = editedValues[key] ?? "";
    }

    const reconstructed = unflattenObject(exportFlat);
    const json = JSON.stringify(reconstructed, null, 2);
    const blob = new Blob([`${json}\n`], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = target.name
      ? target.name.replace(/\.json$/, "-updated.json")
      : "translations-updated.json";
    a.click();
    URL.revokeObjectURL(url);
  }, [source.data, editedValues, target.name]);

  /* ── Render ── */

  return (
    <div className="mx-auto min-h-dvh max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      {/* ── Header ── */}
      <header className="mb-8 text-center sm:text-left">
        <div className="flex items-center justify-center gap-3 sm:justify-start">
          <Image
            src={isDark ? "/logo-dark.svg" : "/logo.svg"}
            alt="i18n-lang-diff logo"
            width={34}
            height={36}
            className="h-9 w-auto shrink-0"
            priority
          />
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-white">
            i18n-lang-diff
          </h1>

          <div className="ml-auto">
            <button
              type="button"
              onClick={toggleDark}
              className="rounded-lg border border-zinc-200 bg-white p-2 text-zinc-500 shadow-sm transition-all hover:bg-zinc-100 hover:text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400 dark:shadow-none dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
              aria-label={
                isDark ? "Switch to light mode" : "Switch to dark mode"
              }
            >
              {isDark ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>
        <p className="mt-1.5 text-sm text-zinc-500 dark:text-zinc-400">
          Upload two locale JSON files, translate side-by-side, and export
          without breaking structure.
        </p>
        <p className="mt-1 flex items-center gap-1.5 text-[11px] text-zinc-400 dark:text-zinc-500">
          <svg
            viewBox="0 0 24 24"
            className="h-3 w-3"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
          100% client-side — your files never leave your browser
        </p>
      </header>

      {/* ── File Upload Zone ── */}
      <section className="mb-8 grid gap-4 sm:grid-cols-2">
        <UploadZone
          badge="Source"
          label="1. Upload Source JSON"
          subtitle="Your default locale (e.g. en-HK)"
          placeholder=".json file"
          accent
          fileState={source}
          onFile={handleSourceFile}
        />

        <UploadZone
          badge="Target"
          label="2. Upload Target JSON"
          subtitle="Locale to translate (e.g. zh-HK)"
          placeholder="Optional — blank fields will be generated"
          fileState={target}
          onFile={handleReplaceTarget}
        />
      </section>

      {/* ── Editor Workspace ── */}
      {editorVisible && (
        <div className="animate-slide-up">
          {/* Top Bar: progress + search + filter */}
          <div className="mb-4 space-y-3">
            {/* Progress bar */}
            <div className="flex items-center gap-3">
              <div className="flex-1">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-zinc-700 dark:text-zinc-300">
                    Translations completed
                  </span>
                  <span className="text-zinc-500 dark:text-zinc-400">
                    {completedCount}
                    <span className="text-zinc-400 dark:text-zinc-500">
                      {" "}
                      / {totalCount}
                    </span>
                  </span>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
                  <div
                    className="h-full rounded-full bg-zinc-700 transition-all duration-500 ease-out"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>

              {missingCount > 0 && (
                <div className="hidden shrink-0 items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-700 dark:bg-amber-950/50 dark:text-amber-300 sm:flex">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {missingCount} remaining
                </div>
              )}

              {progressPct === 100 && (
                <div className="hidden shrink-0 items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300 sm:flex">
                  <Check className="h-3.5 w-3.5" />
                  All done
                </div>
              )}
            </div>

            {/* Search + filter row */}
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400 dark:text-zinc-500" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search keys or values…"
                  className="w-full rounded-lg border border-zinc-200 bg-white py-2 pl-10 pr-3 text-sm text-zinc-700 outline-none placeholder:text-zinc-400 focus:border-zinc-600 focus:ring-2 focus:ring-zinc-600/20 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:placeholder:text-zinc-500 dark:focus:border-zinc-500 dark:focus:ring-zinc-500/20"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-zinc-400 hover:text-zinc-600 dark:text-zinc-500 dark:hover:text-zinc-300"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowMissingOnly(!showMissingOnly)}
                  className={[
                    "flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-all",
                    showMissingOnly
                      ? "border-zinc-300 bg-zinc-200 text-zinc-800 dark:border-zinc-700 dark:bg-zinc-800/60 dark:text-zinc-400"
                      : "border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:border-zinc-600 dark:hover:bg-zinc-800",
                  ].join(" ")}
                >
                  <Filter className="h-4 w-4" />
                  Missing only
                  {showMissingOnly && (
                    <span className="rounded-full bg-zinc-300 px-1.5 py-0.5 text-xs font-semibold text-zinc-800 dark:bg-zinc-700 dark:text-zinc-300">
                      {
                        entries.filter((e) => e.targetValue.trim() === "")
                          .length
                      }
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setShowMissingOnly(true);
                    setFocusedKey(null);
                  }}
                  className="flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm font-medium text-zinc-600 transition-all hover:border-zinc-300 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:border-zinc-600 dark:hover:bg-zinc-800"
                  title="Jump to first missing translation"
                >
                  <CornerDownRight className="h-4 w-4" />
                  <span className="hidden sm:inline">Next missing</span>
                </button>
              </div>
            </div>
          </div>

          {/* ── Translation Grid ── */}
          {filteredEntries.length > 0 ? (
            <div className="space-y-2">
              {/* Column headers */}
              <div className="hidden grid-cols-12 gap-3 px-4 text-xs font-medium uppercase tracking-wider text-zinc-400 dark:text-zinc-500 sm:grid">
                <div className="col-span-5">Key / Source</div>
                <div className="col-span-7">Target</div>
              </div>

              {filteredEntries.map((entry) => (
                <TranslationRow
                  key={entry.key}
                  entry={entry}
                  isFocused={focusedKey === entry.key}
                  onChange={(value) => handleEdit(entry.key, value)}
                  onFocus={() => setFocusedKey(entry.key)}
                  onKeyDown={(e) => handleKeyDown(e, entry.key)}
                />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-zinc-300 py-16 dark:border-zinc-700">
              <Search className="mb-2 h-8 w-8 text-zinc-300 dark:text-zinc-600" />
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                {showMissingOnly
                  ? "No missing translations — you're all done!"
                  : "No entries match your search"}
              </p>
            </div>
          )}

          {/* ── Keyboard shortcut hint ── */}
          <div className="mt-4 flex items-center justify-center gap-4 text-xs text-zinc-400 dark:text-zinc-500">
            <span className="flex items-center gap-1">
              <kbd className="rounded border border-zinc-200 bg-white px-1.5 py-0.5 font-mono text-[11px] text-zinc-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400">
                {navigator?.platform?.includes("Mac") ? "⌘" : "Ctrl"}
              </kbd>
              <span>+</span>
              <kbd className="rounded border border-zinc-200 bg-white px-1.5 py-0.5 font-mono text-[11px] text-zinc-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400">
                Enter
              </kbd>
              <span>Next empty translation</span>
            </span>
          </div>
        </div>
      )}

      {/* ── Sticky Footer ── */}
      {editorVisible && (
        <footer className="sticky bottom-4 z-10 mt-8">
          <div className="mx-auto max-w-5xl">
            <div className="flex items-center justify-between rounded-xl border border-zinc-200 bg-white/95 px-5 py-3 shadow-lg backdrop-blur-sm dark:border-zinc-800 dark:bg-zinc-900/95 dark:shadow-none">
              <div className="hidden text-sm text-zinc-500 dark:text-zinc-400 sm:block">
                {completedCount === totalCount
                  ? "All translations complete — ready to export"
                  : `${completedCount} of ${totalCount} translations done`}
              </div>

              <button
                type="button"
                onClick={handleExport}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-zinc-700 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-zinc-600 active:scale-[0.98] dark:shadow-none sm:w-auto"
              >
                <Download className="h-4 w-4" />
                Export Updated Target JSON
              </button>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}
