'use client';

import Link from 'next/link';
import PageTransition from '@/components/PageTransition';
import styles from './educator-tools.module.css';
import { paletteFor } from '@/lib/palette';
import {
  Sparkles,
  FileText,
  CheckCircle,
  GraduationCap,
  ClipboardCheck,
  Shield,
  Scale,
  ListChecks,
} from 'lucide-react';

/* ============================================
   Educator Tools - Peer-built tools for faculty
   ============================================ */

interface EducatorTool {
  id: string;
  title: string;
  description: string;
  features: string[];
  platform?: string;
  platformUrl: string;
  cta: string;
  icon: typeof FileText;
  attribution?: string;
}

const educatorTools: EducatorTool[] = [
  // Innovating Higher Ed / Cyber Doctor tools first
  {
    id: 'canvas-quiz-builder',
    title: 'Canvas Quiz Builder (QTI Export)',
    description:
      'Build quiz question packages that import directly into Canvas New Quizzes. Paste your questions, choose from five question types — Multiple Choice, True/False, Multiple Answer, Fill in the Blank, and Essay — then export a single QTI 2.1 ZIP file ready for Canvas import. No software to install, no account needed. Everything runs in your browser.',
    features: [
      '5 question types supported',
      'QTI 2.1 Canvas-compatible export',
      'Inline editing and review before export',
      'Set custom point values per question type',
      'No login or install required',
    ],
    platformUrl: '/QTI-quiz-builder.html',
    cta: 'Launch Quiz Builder',
    icon: ListChecks,
    attribution: 'A Cyber Doctor · Norma Jones Build',
  },
  {
    id: 'cor-checker',
    title: 'COR Checker',
    description:
      'Analyze your Course Outline of Record against California Title 5 §55001.5(b) IDEAA compliance requirements. Upload your COR as a PDF and get an instant analysis of 8 sections with keyword detection and discipline-specific suggestions.',
    features: [
      'Checks 8 COR sections',
      'IDEAA keyword detection',
      'Discipline-specific suggestions',
      'No data uploaded (processed locally)',
    ],
    platformUrl: '/cor-checker.html',
    cta: 'Launch COR Checker',
    icon: FileText,
    attribution: 'A Cyber Doctor · Norma Jones Build',
  },
  // PlayLab tools
  {
    id: 'syllabot',
    title: 'Syllabot',
    description:
      'Writing a clear and fair AI policy for your syllabus can be stressful. Syllabot is a guided tool that helps you generate course-ready language in minutes. By answering a short set of questions, you can create a practical, student-friendly policy tailored to your specific course and teaching style.',
    features: [
      'Fast & Easy (5-10 minutes)',
      'Customizable to your subject area',
      'Evidence-Informed',
      'No Login Required',
    ],
    platform: 'PlayLab',
    platformUrl: 'https://www.playlab.ai/project/cmcxiu07005zbm20uf1mawflg',
    cta: 'Launch Syllabot',
    icon: Shield,
  },
  {
    id: 'ai-redesign',
    title: 'AI Redesign',
    description:
      'Struggling to create meaningful, AI-resistant assignments? Assessment Design Assistant is a guided tool that helps transform your existing assessments into authentic learning experiences. The tool guides you through a collaborative redesign process, offering research-backed suggestions tailored to your course and learning objectives.',
    features: [
      'Research-Backed',
      'Collaborative',
      'Comprehensive redesign with rationale',
      'No login required',
    ],
    platform: 'PlayLab',
    platformUrl: 'https://www.playlab.ai/project/cma2sos8l1wkbrgigtms5xuxh',
    cta: 'Launch AI Redesign',
    icon: ClipboardCheck,
  },
  {
    id: 'equigrade-mentor',
    title: 'EquiGrade Mentor',
    description:
      'Grading first-generation students fairly can feel overwhelming. EquiGrade Mentor is your personalized guide to equitable grading. It helps you transform grading practices to empower diverse learners.',
    features: [
      'Start Small (pilot with one assignment)',
      'Clear guides/templates/rubrics',
      'Research-backed strategies',
      'Free and accessible',
    ],
    platform: 'PlayLab',
    platformUrl: 'https://www.playlab.ai/project/cmb1835ju01w3opiglm8j6par',
    cta: 'Launch EquiGrade',
    icon: Scale,
  },
];

/* ============================================
   Tool Card component
   ============================================ */
function ToolCard({ tool, accent }: { tool: EducatorTool; accent: string }) {
  const Icon = tool.icon;

  return (
    <article
      className={styles.tool}
      style={{ '--tool-accent': accent } as React.CSSProperties}
      aria-labelledby={tool.id}
    >
      {/* Accent strip at top */}
      <div className="h-[3px]" style={{ background: accent }} />

      <div className={styles.toolBody}>
        {/* Header: icon + title + platform */}
        <div className={styles.toolHeader}>
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ background: `color-mix(in srgb, ${accent} 12%, transparent)` }}
          >
            <Icon size={24} style={{ color: accent }} />
          </div>
          <div className="flex-1 min-w-0">
            <h2 id={tool.id} className={styles.toolTitle} tabIndex={-1}>
              {tool.title}
            </h2>
            {tool.platform && (
              <span className="text-[0.72rem] font-mono text-[var(--text-muted)] uppercase tracking-wider">
                Built on {tool.platform}
              </span>
            )}
            {tool.attribution && (
              <span className="text-[0.72rem] font-mono text-[var(--text-muted)]">
                {tool.attribution}
              </span>
            )}
          </div>
        </div>

        {/* Description */}
        <p className={styles.description}>
          {tool.description}
        </p>

        {/* Features */}
        <div className={styles.specifications}>
          <div className="text-[0.68rem] font-mono text-[var(--text-muted)] uppercase tracking-wider mb-2">
            Features
          </div>
          <ul className="space-y-2">
            {tool.features.map((feature, i) => (
              <li key={i} className="flex items-start gap-2 text-[0.84rem] text-[var(--text)]">
                <CheckCircle
                  size={16}
                  className="flex-shrink-0 mt-0.5"
                  style={{ color: accent }}
                />
                {feature}
              </li>
            ))}
          </ul>
        </div>

        {/* CTA Button */}
        <a
          href={tool.platformUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={styles.cta}
        >
          {tool.cta}
        </a>
      </div>
    </article>
  );
}

/* ============================================
   Page component
   ============================================ */
export default function EducatorToolsPage() {
  return (
    <PageTransition>
      <div className={styles.page}>
        <div className={styles.container}>

          {/* ==========================================
              Header
              ========================================== */}
          <div className={styles.intro}>
            <div className={styles.kicker}>
              <GraduationCap size={14} className="text-[var(--cyan)]" />
              <span className="text-[0.78rem] font-semibold text-[var(--cyan)] uppercase tracking-[1.8px]">
                Educator Tools
              </span>
            </div>
            <h1 className={styles.title}>
              Practical Tools Built by{' '}
              <span className={styles.titleAccent}>
                Educators
              </span>
              , for Educators
            </h1>
            <p className={styles.deck}>
              These are not just AI tools — they are classroom-tested solutions from your peers. Free, accessible, and built to solve real problems.
            </p>
          </div>

          <nav className={styles.toolLinks} aria-label="Jump to an educator tool">
            <ul>
              {educatorTools.map(tool => (
                <li key={tool.id}><a href={`#${tool.id}`}>{tool.title}</a></li>
              ))}
            </ul>
          </nav>

          {/* ==========================================
              Tool Cards Grid (2x2)
              ========================================== */}
          <section className={styles.toolsSection}>
            <div className={styles.tools}>
              {educatorTools.map((tool, i) => (
                <ToolCard key={tool.id} tool={tool} accent={paletteFor(i)} />
              ))}
            </div>
          </section>

          {/* ==========================================
              CTA Section
              ========================================== */}
          <section className="mb-4">
            <div className={styles.contribute}>
              {/* Gradient accent line */}
              <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-[var(--cyan)] to-[var(--magenta)]" />

              <div className="relative">
                <div className={styles.contributeIcon}>
                  <Sparkles size={24} />
                </div>

                <h2 className={styles.contributeTitle}>
                  Built a tool your peers should know about?
                </h2>

                <p className={styles.contributeDeck}>
                  Innovating Higher Ed features tools created by the higher education community. If you have built something that helps faculty or students navigate AI, we want to hear from you.
                </p>

                <Link
                  href="/be-our-guest"
                  className={styles.cta}
                >
                  Share Your Tool
                </Link>
              </div>
            </div>
          </section>

        </div>
      </div>
    </PageTransition>
  );
}
