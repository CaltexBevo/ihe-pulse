'use client';

import { useRef, useState, type KeyboardEvent } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import styles from './HomepagePulse.module.css';

const prompt = 'Write 5 multiple-choice questions for Intro Biology covering Chapter 3 (cell structure), aligned to these learning objectives: [paste].';

const resources = [
  {
    id: 'prompts', label: 'Top Prompts', href: '/prompts#problems', description: 'Explore prompts by task.',
    title: 'Fix a vague quiz prompt',
  },
  {
    id: 'grants', label: 'Grant Portal', href: '/innovation-grants', description: 'Find funding by purpose and deadline.',
    title: 'Find teaching and learning grants',
    examples: [
      { title: 'Teaching & Learning opportunities', href: '/innovation-grants/directory?area=teaching-learning', description: 'Find grants for course redesign, active learning and pedagogy.' },
    ],
  },
  {
    id: 'directory', label: 'AI Directory', href: '/ai-directory', description: 'Browse AI tools for teaching and learning.',
    title: 'Compare tools for your work',
    examples: [
      { title: 'Gradescope', href: '/ai-directory/gradescope', description: 'Apply rubrics and coordinate grading.' },
      { title: 'Elicit', href: '/ai-directory/elicit', description: 'Screen papers and organize evidence.' },
    ],
  },
  {
    id: 'tools', label: 'Educator Tools', href: '/educator-tools', description: 'Find guides and practical resources.',
    title: 'Build a quiz or a course policy',
    examples: [
      { title: 'Canvas Quiz Builder (QTI Export)', href: '/QTI-quiz-builder.html', description: 'Turn pasted questions into a Canvas-compatible QTI 2.1 ZIP.' },
      { title: 'Syllabot', href: 'https://www.playlab.ai/project/cmcxiu07005zbm20uf1mawflg', description: 'Generate course-specific syllabus AI policy language through guided questions.' },
    ],
  },
  {
    id: 'podcast', label: 'Podcast', href: '/podcast', description: 'Listen to higher ed conversations.',
    title: 'Hear how educators use AI',
    examples: [
      { title: 'Human-Centered AI Strategy: Empathy, Trust, Access', href: '/podcast/chesa-caparas', description: 'Chesa Caparas discusses a people-first approach to AI adoption.' },
      { title: 'Assistive AI Tools: Transform Course Design & Assessment', href: '/podcast/scott-james', description: 'Scott James discusses custom bots, course materials and rubrics.' },
    ],
  },
];

export default function HomepageResources() {
  const [active, setActive] = useState(0);
  const [status, setStatus] = useState('');
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const promptField = useRef<HTMLTextAreaElement>(null);
  const choose = (index: number) => {
    setActive(index);
    setStatus('');
  };
  const navigate = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const count = resources.length;
    let next = index;
    switch (event.key) {
      case 'ArrowDown': case 'ArrowRight': next = (index + 1) % count; break;
      case 'ArrowUp': case 'ArrowLeft': next = (index + count - 1) % count; break;
      case 'Home': next = 0; break;
      case 'End': next = count - 1; break;
      default: return;
    }
    event.preventDefault();
    choose(next);
    tabs.current[next]?.focus();
  };
  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(prompt);
      setStatus('Prompt copied.');
    } catch {
      promptField.current?.select();
      setStatus('Prompt selected. Use your device’s copy command.');
    }
  }

  const resource = resources[active];
  return (
    <section className={styles.resources} id="resources" aria-labelledby="explore-more-heading">
      <header className={styles.sectionHeader}>
        <h2 id="explore-more-heading">More from <em>Innovating Higher Ed</em></h2>
        <Link href="#topics">Explore stories by topic</Link>
      </header>
      <div className={styles.resourceGrid}>
        <div className={styles.resourceTabs} role="tablist" aria-label="Tools and resources">
          {resources.map((item, index) => (
            <button ref={node => { tabs.current[index] = node; }} type="button" id={`home-tool-${item.id}`} key={item.id} role="tab"
              aria-selected={active === index} aria-controls="homepage-resource-panel" tabIndex={active === index ? 0 : -1}
              onClick={() => choose(index)} onKeyDown={event => navigate(event, index)}>
              <span>{item.label}</span>
              <span>{item.description}</span>
            </button>
          ))}
        </div>
        <div className={styles.resourceStage} id="homepage-resource-panel" role="tabpanel" aria-labelledby={`home-tool-${resource.id}`}>
          <Image src="/images/wavelength/home/studio-table.webp" alt="" fill sizes="(max-width: 680px) 96vw, 62vw" />
          <div className={styles.resourceContent}>
            <p className={styles.resourceLabel}>{resource.label}</p>
            <h3>{resource.title}</h3>
            {!resource.examples ? <>
              <textarea ref={promptField} readOnly rows={3} aria-label="Intro Biology quiz prompt" value={prompt} />
              <button type="button" onClick={copyPrompt}>Copy prompt</button>
              {status && <p className={styles.copyStatus} role="status">{status}</p>}
            </> : <ul>{resource.examples.map(example => (
              <li key={example.href}><Link href={example.href}>{example.title}</Link><p>{example.description}</p></li>
            ))}</ul>}
            <Link className={styles.resourceRoute} href={resource.href}>Open {resource.label}</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
