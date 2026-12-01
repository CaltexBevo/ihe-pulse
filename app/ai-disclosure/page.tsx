import { Metadata } from "next";
import { pageMetadata } from "@/lib/og";
import WavelengthUtilityDocument from "@/components/WavelengthUtilityDocument";
import styles from "@/components/wavelength-utility-document.module.css";

export const metadata: Metadata = pageMetadata({
  title: "AI Disclosure | Innovating Higher Ed",
  description: "How human writing, editorial judgment, and AI tools work together at Innovating Higher Ed, including The Innovation Pulse and Grant Portal.",
  path: "/ai-disclosure",
});

const sections = [
  { id: "our-philosophy", label: "Our Philosophy" },
  { id: "how-people-and-ai-work-together", label: "How People and AI Work Together" },
  { id: "what-we-dont-do", label: "What We Don't Do" },
  { id: "ai-tools-we-use", label: "AI Tools We Use" },
  { id: "questions", label: "Questions?" },
] as const;

export default function AIDisclosurePage() {
  return (
    <WavelengthUtilityDocument category="Transparency" title="AI Disclosure" deck="Human writing and editorial judgment, supported by AI" sections={sections}>
      <section id="our-philosophy" tabIndex={-1} className={styles.philosophy}>
        <h2>
          Our Philosophy
        </h2>
        <p>
          Innovating Higher Ed brings human expertise, original writing, and editorial judgment to the ideas and resources we share. Dr. Norma Jones, Brent Jones, and our team shape our direction and contribute writing and analysis. Dr. Jones and Brent oversee the work and make the final decisions about what we publish. We also use AI for research, drafting, revision, illustrations, audio production, and development. Our team guides that work and takes responsibility for the finished publication, so you can understand both the human contribution and the technology behind it.
        </p>
      </section>

      <section id="how-people-and-ai-work-together" tabIndex={-1}>
        <h2>
          How People and AI Work Together
        </h2>

        <div className={styles.practices}>
          <div>
            <h3>
              The Innovation Pulse and Original Features
            </h3>
            <p>
              Our editorial team selects the stories, develops their meaning for higher education, writes and revises coverage, and shapes each weekly edition. Original Features include Dr. Norma Jones&apos;s writing, ideas, and analysis. AI assists with finding sources, organizing research, drafting, and refining language within that editorial process. People determine the final argument, emphasis, and wording before publication. We also use AI to help create illustrations and produce audio, including authorized voice technology based on Dr. Jones&apos;s voice.
            </p>
          </div>

          <div>
            <h3>
              Prompt Navigator
            </h3>
            <p>
              Educators contribute the teaching goals, subject knowledge, and practical situations behind our prompts. Human writing and editorial work shape their instructions and intended use; AI helps refine wording and explore variations. Our editorial assessment focuses on clear instructions and relevance to educators&apos; work, giving you a practical starting point to adapt to your own context.
            </p>
          </div>

          <div>
            <h3>
              AI Directory
            </h3>
            <p>
              Our team guides the research, writes and edits descriptions, and organizes the directory around the questions educators bring to choosing a tool. AI assists with gathering information and drafting within that process. Human editorial decisions shape what we include and how we explain it, with descriptions focused on documented capabilities and potential uses to help you make a more informed choice.
            </p>
          </div>

          <div>
            <h3>
              Grant Portal
            </h3>
            <p>
              Our team sets the Grant Portal&apos;s scope and inclusion standards and shapes the summaries and guidance to help you find opportunities relevant to your work. AI supports grant discovery, source research, drafting, and recurring checks. Published details are checked against official funder sources under our editorial standards. Source links, verification dates, and clearly identified unresolved details help you assess an opportunity&apos;s fit. Human direction and accountability guide both the portal&apos;s design and the standards behind its listings.
            </p>
          </div>

          <div>
            <h3>
              Website Development
            </h3>
            <p>
              Brent Jones directs the website&apos;s design, functionality, and development. AI coding assistants help write code, investigate problems, and run checks. Human decisions guide the experience and release of changes, supported by code review, automated tests, and inspection of the actual website.
            </p>
          </div>
        </div>
      </section>

      <section id="what-we-dont-do" tabIndex={-1}>
        <h2>
          What We Don&apos;t Do
        </h2>
        <ul>
          <li>
            <span>Publish stories or Original Features without human review and editing</span>
          </li>
          <li>
            <span>Present AI opinions as human editorial judgment</span>
          </li>
          <li>
            <span>Use AI to create misleading or deceptive content</span>
          </li>
        </ul>
      </section>

      <section id="ai-tools-we-use" tabIndex={-1}>
        <h2>
          AI Tools We Use
        </h2>
        <p>
          Our workflow includes these AI tools and supporting services:
        </p>
        <ul className={styles.tools}>
          <li>ChatGPT (OpenAI)</li>
          <li>Grok (xAI)</li>
          <li>
            <span className="text-[0.82rem] text-[var(--text)]">Claude (Anthropic)</span>
          </li>
          <li>
            <span className="text-[0.82rem] text-[var(--text)]">Claude Code</span>
          </li>
          <li>ElevenLabs TTS</li>
          <li>Serper API</li>
        </ul>
      </section>

      <section id="questions" tabIndex={-1}>
        <h2>
          Questions?
        </h2>
        <p>
          We welcome questions about our AI practices. Contact us at{" "}
          <a href="mailto:info@innovatinghighered.com">
            info@innovatinghighered.com
          </a>.
        </p>
      </section>
    </WavelengthUtilityDocument>
  );
}
