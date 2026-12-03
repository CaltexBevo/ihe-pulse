"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import styles from "./prompts.module.css";

interface PromptTemplate {
  id: string;
  title: string;
  description: string;
  difficulty: string;
  category: string;
  isNew?: boolean;
  prompt: string;
  bring: string;
  get: string;
  check: string;
  examples: { input: string; output: string }[];
}

const categories = ["All", "Discussion", "Assessment", "Feedback", "Course Design", "Research", "Writing", "Admin"];
const difficulties = ["All Levels", "Beginner", "Intermediate", "Advanced"];
const inputSlot = /^([^\r\n:]+): \[([^\]\r\n]+)\]$/gm;
type Draft = Record<number, string>;

export function CopyPromptButton({
  text,
  label,
  labelContext,
  className,
  disabled = false,
}: {
  text: string;
  label: string;
  labelContext?: string;
  className: string;
  disabled?: boolean;
}) {
  const [status, setStatus] = useState<"idle" | "copied" | "manual">("idle");
  const reset = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const manualText = useRef<HTMLTextAreaElement>(null);
  const manualHelp = useId();

  useEffect(() => () => clearTimeout(reset.current), []);

  useEffect(() => {
    if (status === "manual") manualText.current?.focus();
  }, [status]);

  async function handleCopy() {
    clearTimeout(reset.current);
    try {
      await navigator.clipboard.writeText(text);
      setStatus("copied");
      reset.current = setTimeout(() => setStatus("idle"), 2000);
    } catch {
      setStatus("manual");
      manualText.current?.focus();
    }
  }

  return (
    <>
      <button
        data-analytics-action="prompt_copy"
        type="button"
        onClick={handleCopy}
        aria-label={status !== "copied" && labelContext ? `${label} ${labelContext}` : undefined}
        className={className}
        disabled={disabled}
      >
        {status === "copied" ? "Copied!" : label}
      </button>
      <span className="sr-only" role="status">{status === "copied" ? "Copied!" : ""}</span>
      {status === "manual" && (
        <div className={styles.copyFallback}>
          <p id={manualHelp}>Automatic copy is unavailable. Copy the selected text using your device’s copy command.</p>
          <textarea
            ref={manualText}
            readOnly
            rows={3}
            value={text}
            aria-label="Copy prompt text manually"
            aria-describedby={manualHelp}
            onFocus={(event) => event.currentTarget.select()}
          />
        </div>
      )}
    </>
  );
}

export default function PromptTemplatesClient({
  prompts,
  featuredId,
}: {
  prompts: PromptTemplate[];
  featuredId: string;
}) {
  const [selectedDifficulty, setSelectedDifficulty] = useState("All Levels");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [query, setQuery] = useState("");
  const [chosenId, setChosenId] = useState(featuredId);
  const [catalogueOpen, setCatalogueOpen] = useState(false);
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const searchField = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return prompts.filter((prompt) => {
      const levelMatches = selectedDifficulty === "All Levels" || prompt.difficulty === selectedDifficulty;
      const categoryMatches = selectedCategory === "All" || prompt.category.startsWith(selectedCategory);
      const searchable = `${prompt.title} ${prompt.description} ${prompt.category} ${prompt.prompt}`.toLowerCase();
      return levelMatches && categoryMatches && searchable.includes(q);
    });
  }, [prompts, selectedDifficulty, selectedCategory, query]);

  const selectedPrompt = filtered.find((prompt) => prompt.id === chosenId) ?? filtered[0];
  const filtersApplied = selectedDifficulty !== "All Levels" || selectedCategory !== "All" || query.length > 0;

  function selectPrompt(id: string) {
    setChosenId(id);
    if (window.matchMedia("(max-width: 700px)").matches) {
      setCatalogueOpen(false);
      window.requestAnimationFrame(() => {
        const sheet = document.getElementById("selected-prompt");
        sheet?.focus({ preventScroll: true });
        sheet?.scrollIntoView({ block: "start" });
      });
    }
  }

  function focusCatalogue() {
    setCatalogueOpen(true);
    window.requestAnimationFrame(() => {
      searchField.current?.focus({ preventScroll: true });
      document.getElementById("prompt-catalogue")?.scrollIntoView({ block: "start" });
    });
  }

  function resetFilters() {
    setQuery("");
    setSelectedDifficulty("All Levels");
    setSelectedCategory("All");
    searchField.current?.focus();
  }

  return (
    <div className={styles.workspace}>
      <div id="prompt-catalogue" className={styles.catalogue} data-catalogue-open={catalogueOpen}>
        <div className={styles.catalogueSearch}>
          <label className={styles.filterLabel} htmlFor="search-prompts">Search prompts</label>
          <div className={styles.search}>
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <circle cx="11" cy="11" r="8" />
              <path d="M21 21l-4.35-4.35" />
            </svg>
            <input
              id="search-prompts"
              ref={searchField}
              type="search"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setCatalogueOpen(true);
              }}
              placeholder="Search by keyword or task"
            />
          </div>
        </div>
        <button
          type="button"
          className={styles.catalogueToggle}
          aria-expanded={catalogueOpen}
          aria-controls="prompt-catalogue-items"
          onClick={() => setCatalogueOpen(!catalogueOpen)}
        >
          Browse templates <small>{filtered.length} {filtered.length === 1 ? "prompt" : "prompts"}</small>
        </button>
        <div id="prompt-catalogue-items" className={styles.catalogueItems}>
          <div className={styles.catalogueFilters}>
            <div className={styles.filters}>
              <div>
                <label className={styles.filterLabel} htmlFor="prompt-difficulty">Difficulty</label>
                <select
                  id="prompt-difficulty"
                  data-analytics-action="prompt_difficulty_filter"
                  value={selectedDifficulty}
                  onChange={(event) => setSelectedDifficulty(event.target.value)}
                >
                  {difficulties.map((difficulty) => <option key={difficulty}>{difficulty}</option>)}
                </select>
              </div>
              <div>
                <label className={styles.filterLabel} htmlFor="prompt-category">Category</label>
                <select
                  id="prompt-category"
                  data-analytics-action="prompt_category_filter"
                  value={selectedCategory}
                  onChange={(event) => setSelectedCategory(event.target.value)}
                >
                  {categories.map((category) => <option key={category}>{category}</option>)}
                </select>
              </div>
            </div>
            <div className={styles.resultsLine}>
              <p role="status">
                {filtered.length} {filtered.length === 1 ? "prompt" : "prompts"}{query.trim() ? ` matching “${query.trim()}”` : ""}
              </p>
              {filtersApplied && <button type="button" onClick={resetFilters}>Clear filters</button>}
            </div>
          </div>
          {filtered.length > 0 && (
            <ul className={styles.promptList} aria-label="Matching prompts">
              {filtered.map((prompt) => (
                <li key={prompt.id}>
                  <button
                    type="button"
                    aria-controls="selected-prompt"
                    aria-pressed={selectedPrompt?.id === prompt.id}
                    onClick={() => selectPrompt(prompt.id)}
                  >
                    <span>{prompt.title}</span>
                    <small>{prompt.category} · {prompt.difficulty}{prompt.isNew ? " · New" : ""}</small>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <article id="selected-prompt" className={styles.promptSheet} aria-labelledby="selected-prompt-title" tabIndex={-1}>
        {selectedPrompt ? (
          <PromptSheet
            key={selectedPrompt.id}
            prompt={selectedPrompt}
            featured={selectedPrompt.id === featuredId}
            draft={drafts[selectedPrompt.id] ?? {}}
            onDraftChange={(index, value) => setDrafts((previous) => ({
              ...previous,
              [selectedPrompt.id]: { ...previous[selectedPrompt.id], [index]: value },
            }))}
            onShowCatalogue={focusCatalogue}
          />
        ) : (
          <div className={styles.empty}>
            <h3 id="selected-prompt-title">No matching prompts</h3>
            <p>No prompts match those filters yet. Try a different category or clear the search.</p>
          </div>
        )}
      </article>
    </div>
  );
}

function PromptSheet({ prompt, featured, draft, onDraftChange, onShowCatalogue }: {
  prompt: PromptTemplate;
  featured: boolean;
  draft: Draft;
  onDraftChange: (index: number, value: string) => void;
  onShowCatalogue: () => void;
}) {
  const promptText = useRef<HTMLParagraphElement>(null);

  function selectText() {
    const element = promptText.current;
    const selection = window.getSelection();
    if (!element || !selection) return;
    const range = document.createRange();
    range.selectNodeContents(element);
    element.focus();
    selection.removeAllRanges();
    selection.addRange(range);
  }

  return (
    <>
      <div className={styles.sheetHeading}>
        <p className={styles.eyebrow}>
          {featured ? "Featured · " : ""}{prompt.category} · {prompt.difficulty}{prompt.isNew ? " · New" : ""}
        </p>
        <h3 id="selected-prompt-title">{prompt.title}</h3>
        <p>{prompt.description}</p>
      </div>
      <dl className={styles.guidance}>
        {([["Bring", prompt.bring], ["Get", prompt.get], ["Check", prompt.check]]).map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <div className={styles.copyRow}>
        <CopyPromptButton text={prompt.prompt} label="Copy prompt" labelContext={`for ${prompt.title}`} className={styles.primaryButton} />
        <button type="button" className={styles.backToList} onClick={onShowCatalogue}>Back to prompt list</button>
      </div>
      <details className={styles.disclosure}>
        <summary>Read full prompt</summary>
        <div className={styles.sourcePrompt}>
          <button type="button" className={styles.secondaryButton} onClick={selectText}>Select text</button>
          <p className={styles.promptText} ref={promptText} tabIndex={0}>{prompt.prompt}</p>
        </div>
      </details>
      <PromptEditor prompt={prompt.prompt} draft={draft} onDraftChange={onDraftChange} />
      {prompt.examples.length > 0 && (
        <details className={styles.disclosure}>
          <summary>Synthetic worked examples</summary>
          <div className={styles.examples}>
            <p>Recorded sample outputs from September 6, 2026. These illustrate review checks, not classroom validation or a guarantee of future results.</p>
            {prompt.examples.map(({ input, output }, index) => (
              <div className={styles.example} key={input}>
                <h4>Example {index + 1}: synthetic input</h4>
                <p>{input}</p>
                <h4>Recorded output</h4>
                <p>{output}</p>
              </div>
            ))}
          </div>
        </details>
      )}
    </>
  );
}

function PromptEditor({ prompt, draft, onDraftChange }: {
  prompt: string;
  draft: Draft;
  onDraftChange: (index: number, value: string) => void;
}) {
  const fields = [...prompt.matchAll(inputSlot)];
  if (fields.length === 0) return null;

  const hasDraft = Object.values(draft).some((value) => value.trim());
  let index = 0;
  const customizedPrompt = prompt.replace(inputSlot, (original: string, label: string) => {
    const value = draft[index++];
    return value?.trim() ? `${label}: ${value}` : original;
  });

  return (
    <details className={styles.disclosure}>
      <summary>Customize this prompt</summary>
      <div className={styles.editor}>
        <p>Use public or synthetic material. Edits stay on this page until you reload.</p>
        {fields.map(([original, label, placeholder], index) => (
          <label key={original}>
            {label}
            <textarea
              rows={2}
              value={draft[index] ?? ""}
              placeholder={placeholder}
              onChange={(event) => onDraftChange(index, event.target.value)}
            />
          </label>
        ))}
        <details className={styles.disclosure}>
          <summary>Preview your prompt</summary>
          <pre className={styles.promptText}>{customizedPrompt}</pre>
        </details>
        <CopyPromptButton
          text={customizedPrompt}
          label="Copy customized prompt"
          className={styles.primaryButton}
          disabled={!hasDraft}
        />
      </div>
    </details>
  );
}
