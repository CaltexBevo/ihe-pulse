import promptTemplates from "@/lib/data/prompt-navigator.json";
import PromptNavigatorSections from "@/components/PromptNavigatorSections";
import PromptTemplatesClient, { CopyPromptButton } from "./PromptTemplatesClient";
import PromptOutline from "./PromptOutline";
import styles from "./prompts.module.css";
import { pageMetadata } from "@/lib/og";

export const metadata = pageMetadata({
  title: "Prompt Navigator | Innovating Higher Ed",
  description:
    "AI prompts built for higher education. Every prompt is designed for a specific teaching or administrative task. Supply your context and check the result.",
  path: "/prompts",
});

const featuredPrompt = promptTemplates[0];

const outline = [
  { id: "templates", title: "Prompt Templates", detail: `${promptTemplates.length} prompts` },
  { id: "techniques", title: "Core Techniques", detail: "9 techniques" },
  { id: "problems", title: "Common Problems", detail: "6 fixes" },
  { id: "workflow", title: "Refinement Workflow", detail: "8 steps" },
  { id: "references", title: "References", detail: "Further reading" },
];

export default function PromptsPage() {
  return (
    <div className={styles.page}>
      <header className={styles.masthead}>
        <div>
          <p className={styles.eyebrow}>Prompt Navigator</p>
          <h1>AI Prompts Built for <em>Higher Education</em></h1>
          <p className={styles.deck}>
            Every prompt is designed for a specific teaching or administrative
            task. Supply your context and check the result.
          </p>
        </div>
        <div className={styles.featured}>
          <p className={styles.eyebrow}>Featured</p>
          <h2>{featuredPrompt.title}</h2>
          <p>{featuredPrompt.description}</p>
          <CopyPromptButton
            text={featuredPrompt.prompt}
            label="Copy prompt"
            ariaLabel="Copy featured prompt to clipboard"
            className={styles.primaryButton}
          />
        </div>
      </header>

      <PromptOutline sections={outline} />

      <section id="templates" className={styles.section} aria-labelledby="prompt-template-title" tabIndex={-1}>
        <div className={styles.sectionHeading}>
          <h2 id="prompt-template-title">Prompt Templates</h2>
          <p>Complete prompts for teaching, research and campus work. Copy, customize, and review the result.</p>
        </div>
        <PromptTemplatesClient prompts={promptTemplates} featuredId={featuredPrompt.id} />
      </section>

      <PromptNavigatorSections />

      <section className={styles.submit} aria-labelledby="prompt-submit-title">
        <div>
          <h2 id="prompt-submit-title">Share Your Best Prompts</h2>
          <p>
            Built a prompt that works great in your classroom? Submit it to the
            Navigator with an example and the limitations you found.
          </p>
        </div>
        <a href="mailto:info@innovatinghighered.com?subject=Prompt%20submission%20for%20the%20Prompt%20Navigator" className={styles.primaryButton}>
          Submit a Prompt
        </a>
      </section>
    </div>
  );
}
