import { CopyPromptButton } from "@/app/prompts/PromptTemplatesClient";
import styles from "@/app/prompts/prompts.module.css";

// ═══════════════════════════════════════════════════════════════════════════
// CORE TECHNIQUES DATA (ALL 9)
// ═══════════════════════════════════════════════════════════════════════════

const coreTechniques = [
  {
    name: "Zero-Shot Prompting",
    difficulty: "Beginner",
    startHere: true,
    useWhen: "you want a quick baseline answer without providing examples",
    definition: "Asks the AI to perform a task without any examples in the prompt. Direct instruction, model responds from general training. Fastest way to get an initial draft.",
    useCase: "Fast definitions, quick contrasts, rapid lists. Use for class prep first passes.",
    whenWhy: "Best for straightforward tasks. If outputs are too generic, move to few-shot or add context.",
    prompts: [
      "Explain the concept of social stratification in simple terms for an intro sociology class (~120 words) and include one concrete, everyday example.",
      "List the three most important differences between photosynthesis and cellular respiration in a single paragraph for first-year students."
    ]
  },
  {
    name: "Few-Shot Prompting",
    difficulty: "Beginner",
    startHere: true,
    useWhen: "the output must match a specific format, tone, or rubric",
    definition: "Includes one or more examples of the task and desired output inside the prompt. The model uses these demonstrations to infer structure, tone, and level.",
    useCase: "Provide example student answer with model feedback, then ask for feedback on new answer. Show quiz item examples and request matching items.",
    whenWhy: "Reach for few-shot when zero-shot was generic, when format is critical, or when you need stable voice. 1-3 concise demos usually enough.",
    prompts: [
      `You are grading short answers.\n\nExample student answer: "[paste]"\n\nExample instructor feedback (tone, length, structure to imitate): "[paste]"\n\nNow provide feedback on the next student answer in the same style: "[paste new answer]"`
    ]
  },
  {
    name: "System & Role Prompts",
    difficulty: "Beginner",
    startHere: true,
    useWhen: "you need consistent behavior, constraints, or a specific persona",
    definition: "System instructions set global ground rules (tone, limits, policies, audience). Role prompts ask the AI to adopt a persona. Together they shape how the model responds across turns.",
    useCase: "Set system message for course TA, add role for writing tutor. Use librarian persona for research support.",
    whenWhy: "Use whenever manner of response matters as much as content — feedback tone, accessibility, policy alignment, simulations.",
    prompts: [
      `System (session-wide): You are a supportive teaching assistant for first-year courses. Use clear, neutral language, avoid full solutions, and flag uncertainty.\n\nRole (this task): Act as an encouraging writing tutor. Give concise feedback on the draft below tied to our rubric.\n\nRubric: "[paste]"\nDraft: "[paste]"`
    ]
  },
  {
    name: "Context Injection",
    difficulty: "Intermediate",
    useWhen: "outputs must follow your local readings, rubrics, or constraints",
    definition: "Supplies the model with background it needs: course level, source material, explicit constraints. Reduces ambiguity, increases alignment to your course.",
    useCase: "Generate study guides from readings, create quiz items from passages, evaluate against your rubric, adapt lessons for online format.",
    whenWhy: "Use whenever 'according to our materials' matters. Pair with few-shot for tone/format.",
    prompts: [
      `Using the rubric below, score the student paragraph and give two specific suggestions tied to criteria.\n\nCourse/Level: Intro Psych (non-majors)\nRubric: "[paste rubric]"\nStudent paragraph: "[paste]"`
    ]
  },
  {
    name: "Step-Back Prompting",
    difficulty: "Intermediate",
    useWhen: "you want the model to identify the problem type and plan before solving",
    definition: "Asks the model to describe the kind of problem it's facing and outline a brief plan before attempting the solution. Promotes meta-cognition.",
    useCase: "Before solving a stats problem, model identifies it as sampling vs inference, lists steps. In philosophy, names whether it's conceptual analysis or argument reconstruction.",
    whenWhy: "Helpful for multi-step or unfamiliar tasks. Surfaces a plan you can critique.",
    prompts: [
      `Identify the type of problem, outline a 3-step plan to solve it, then provide the solution.\n\nProblem: "[paste]"`
    ]
  },
  {
    name: "Chain-of-Thought Prompting",
    difficulty: "Intermediate",
    useWhen: "the reasoning steps themselves are instructional or must be checked",
    definition: "Asks the model to show intermediate reasoning steps rather than only a final answer. You can cap the number of steps.",
    useCase: "In math/logic, explain each step then state result. In history/policy, short evidence chain linking claims to sources.",
    whenWhy: "Use when transparency and pedagogy matter — teaching problem-solving, grading reasoning, verifying claims.",
    prompts: [
      `Solve the problem and explain in numbered steps (max 6). Then give the final answer on a separate line labeled "Answer:".\n\nProblem: "[paste]"`
    ]
  },
  {
    name: "Self-Consistency",
    difficulty: "Advanced",
    useWhen: "single-run outputs vary and you need a more reliable result",
    definition: "Generates multiple independent solutions to the same prompt, then compares and selects the best/most consistent answer.",
    useCase: "For complex calculations, conceptual proofs, or grading rubrics — ask for 3 variants and synthesis.",
    whenWhy: "Useful when correctness is critical or earlier runs felt unstable. Reduces hallucinations.",
    prompts: [
      `Produce three independent answers to the question below. Then summarize points of agreement, note any conflicts, and choose the best answer with a one-sentence justification.\n\nQuestion: "[paste]"`
    ]
  },
  {
    name: "Tree-of-Thought Prompting",
    difficulty: "Advanced",
    useWhen: "there are multiple viable approaches and you want options before deciding",
    definition: "Explores several branches of reasoning or strategy rather than a single linear path. Proposes options, evaluates against criteria, converges on recommendation.",
    useCase: "Lesson design: request 3 approaches to teach a topic with objectives, keystone activity, pros/cons.",
    whenWhy: "Ideal when many paths could work and you want structured exploration. Makes trade-offs explicit.",
    prompts: [
      `Propose 3 distinct approaches to teach [topic] to non-majors. For each: objectives, one keystone activity, pros/cons. Then recommend one approach and explain why given a 50-minute class and 25 students.`
    ]
  },
  {
    name: "ReAct (Reason & Act)",
    difficulty: "Advanced",
    useWhen: "the task benefits from alternating reasoning with actions or questions",
    definition: "Interleaves reasoning with 'actions' (asking questions, requesting info) and continues based on observations. Think-step, act-step, observe-step loop.",
    useCase: "For scoping literature review or project: model restates goal, identifies gaps, asks clarifying questions, proposes action, iterates.",
    whenWhy: "Use for open-ended tasks requiring inquiry and iteration — research planning, stakeholder analysis, design projects.",
    prompts: [
      `Follow a Reason → Action → Observation loop to build a research plan.\nReason: Restate my topic and identify what information is missing.\nAction: Ask me up to 3 clarifying questions.\nObservation: Wait for answers.\nRepeat the loop once. Then output a step-by-step plan with milestones and risks.`
    ]
  }
];

// ═══════════════════════════════════════════════════════════════════════════
// COMMON PROBLEMS DATA (ALL 6)
// ═══════════════════════════════════════════════════════════════════════════

const commonProblems = [
  {
    problem: "Too Vague",
    fix: "Include course level, focus, and objectives.",
    example: "Instead of 'Write a quiz', try 'Write 5 multiple-choice questions for Intro Biology covering Chapter 3 (cell structure), aligned to these learning objectives: [paste].'"
  },
  {
    problem: "No Audience Level",
    fix: "Specify the intended audience (e.g., 'first-year non-majors').",
    example: "Add: 'The students are first-year non-majors with no prior statistics background.'"
  },
  {
    problem: "Missing Format or Length",
    fix: "State the format (bullets, table, paragraph) and desired length.",
    example: "Add: 'Respond in bullet points, maximum 150 words.'"
  },
  {
    problem: "Overloaded Prompts",
    fix: "Break requests into smaller, sequential prompts.",
    example: "Instead of one giant prompt, use: Prompt 1 (generate outline) → Prompt 2 (expand section 1) → Prompt 3 (expand section 2)."
  },
  {
    problem: "No Role or Tone",
    fix: "Assign a role (e.g., 'You are a supportive writing tutor…') to anchor the voice.",
    example: "Start with: 'You are a patient, encouraging writing tutor for first-generation college students.'"
  },
  {
    problem: "No Iteration or Verification",
    fix: "Review, refine, and verify before use.",
    example: "After getting output, ask: 'Review your answer for accuracy. Flag any claims you're uncertain about.'"
  }
];

// ═══════════════════════════════════════════════════════════════════════════
// REFINEMENT WORKFLOW (8 STEPS)
// ═══════════════════════════════════════════════════════════════════════════

const refinementSteps = [
  { step: 1, title: "Define Your Goal", desc: "What specific outcome do you need? Be concrete." },
  { step: 2, title: "Add Context", desc: "Course level, audience, constraints, source materials." },
  { step: 3, title: "Draft Clearly", desc: "Write the prompt with explicit instructions and format." },
  { step: 4, title: "Test", desc: "Run the prompt and examine the output critically." },
  { step: 5, title: "Spot Gaps", desc: "Where did it miss? What was vague or wrong?" },
  { step: 6, title: "Refine", desc: "Adjust wording, add examples, clarify constraints." },
  { step: 7, title: "Iterate", desc: "Repeat until output consistently meets your needs." },
  { step: 8, title: "Document", desc: "Save successful prompts for reuse and sharing." }
];

// ═══════════════════════════════════════════════════════════════════════════
// TUNING CHECKLIST (7 ITEMS)
// ═══════════════════════════════════════════════════════════════════════════

const tuningChecklist = [
  { item: "Clarity", question: "Is the task unambiguous? Would another instructor interpret it the same way?" },
  { item: "Context", question: "Have I included course level, audience, and any necessary background?" },
  { item: "Format", question: "Did I specify the output structure (bullets, table, paragraph, length)?" },
  { item: "Tone & Style", question: "Is the expected voice clear (formal, conversational, encouraging)?" },
  { item: "Cognitive Level", question: "Does my prompt target the right Bloom's level (recall vs. analysis vs. synthesis)?" },
  { item: "Academic Fit", question: "Will the output align with my discipline's conventions and expectations?" },
  { item: "Inclusivity", question: "Is the prompt free of assumptions that could exclude or disadvantage some students?" }
];

// ═══════════════════════════════════════════════════════════════════════════
// REFERENCES (19 SOURCES)
// ═══════════════════════════════════════════════════════════════════════════

const references = [
  { category: "Foundational Research", items: [
    { author: "Brown et al.", title: "Language Models are Few-Shot Learners", year: "2020", note: "GPT-3 paper introducing few-shot prompting" },
    { author: "Wei et al.", title: "Chain-of-Thought Prompting Elicits Reasoning in Large Language Models", year: "2022", note: "Foundational CoT paper" },
    { author: "Kojima et al.", title: "Large Language Models are Zero-Shot Reasoners", year: "2022", note: "'Let's think step by step' discovery" },
    { author: "Yao et al.", title: "Tree of Thoughts: Deliberate Problem Solving with Large Language Models", year: "2023", note: "ToT framework" },
    { author: "Yao et al.", title: "ReAct: Synergizing Reasoning and Acting in Language Models", year: "2022", note: "ReAct framework" },
  ]},
  { category: "Prompt Engineering Guides", items: [
    { author: "OpenAI", title: "Best Practices for Prompt Engineering", year: "2023", note: "Official OpenAI guide" },
    { author: "Anthropic", title: "Prompt Engineering Guide", year: "2024", note: "Claude-specific techniques" },
    { author: "Google", title: "Introduction to Prompt Design", year: "2023", note: "Gemini/PaLM guidance" },
    { author: "Giray, L.", title: "Prompt Engineering with ChatGPT: A Guide for Academic Writers", year: "2023", note: "Academic focus" },
  ]},
  { category: "Higher Education Applications", items: [
    { author: "Mollick, E. & Mollick, L.", title: "Assigning AI: Seven Approaches for Students, with Prompts", year: "2023", note: "Wharton faculty guide" },
    { author: "Bowen, J. & Watson, C.E.", title: "Teaching with AI: A Practical Guide", year: "2024", note: "Comprehensive teaching guide" },
    { author: "Stanford HAI", title: "AI in Education: Promises and Implications", year: "2023", note: "Policy perspective" },
    { author: "EDUCAUSE", title: "2024 Horizon Report: Teaching and Learning Edition", year: "2024", note: "Trends in ed-tech" },
  ]},
  { category: "Ethics & Policy", items: [
    { author: "UNESCO", title: "Guidance for Generative AI in Education and Research", year: "2023", note: "International framework" },
    { author: "Eaton, S.E.", title: "Academic Integrity and Artificial Intelligence", year: "2023", note: "Integrity considerations" },
    { author: "MLA-CCCC", title: "Working Paper on AI Writing Tools", year: "2023", note: "Disciplinary guidance" },
  ]},
  { category: "Practical Technique Guides", items: [
    { author: "Saravia, E.", title: "Prompt Engineering Guide", year: "2024", note: "Comprehensive open-source resource" },
    { author: "Shieh, J.", title: "Best Practices for Prompt Engineering", year: "2023", note: "Microsoft patterns" },
    { author: "White et al.", title: "A Prompt Pattern Catalog", year: "2023", note: "Systematic pattern language" },
  ]}
];


const techniqueLevels = ["Beginner", "Intermediate", "Advanced"];

function TechniqueCard({ technique }: { technique: (typeof coreTechniques)[number] }) {
  return (
    <details className={styles.technique}>
      <summary>
        <span className={styles.techniqueTitle}>{technique.name}</span>
        {technique.startHere && <span className={styles.startHere}>Start Here</span>}
        <span className={styles.useWhen}><strong>Use when:</strong> {technique.useWhen}</span>
      </summary>
      <div className={styles.techniqueContent}>
        <dl className={styles.techniqueTerms}>
          <div><dt>Definition</dt><dd>{technique.definition}</dd></div>
          <div><dt>Use Case (Higher Ed)</dt><dd>{technique.useCase}</dd></div>
          <div><dt>When &amp; Why</dt><dd>{technique.whenWhy}</dd></div>
        </dl>
        <h4>Example Prompts</h4>
        {technique.prompts.map((prompt, index) => (
          <div className={styles.techniqueExample} key={prompt}>
            <p className={styles.promptText}>
              {prompt.replaceAll(" → ", "; ").split(/(\[[^\]]+\])/).map((part, partIndex) => (
                part.startsWith("[") && part.endsWith("]") ? <strong key={partIndex}>{part}</strong> : part
              ))}
            </p>
            <CopyPromptButton
              text={prompt}
              label="Copy"
              ariaLabel={`Copy ${technique.name} example ${index + 1}`}
              className={styles.secondaryButton}
            />
          </div>
        ))}
      </div>
    </details>
  );
}

export default function PromptNavigatorSections() {
  return (
    <>
      <section id="techniques" className={styles.section} aria-labelledby="prompt-techniques-title" tabIndex={-1}>
        <div className={styles.sectionHeading}>
          <h2 id="prompt-techniques-title">Core Prompting Techniques</h2>
          <p>
            Master these 9 techniques to unlock the full potential of AI in your teaching.
            Start with the basics, then progress to advanced strategies.
          </p>
        </div>
        <div className={styles.techniques}>
          {techniqueLevels.map((level) => (
            <div key={level} className={styles.techniqueLevel}>
              <h3>{level}</h3>
              {coreTechniques.filter(({ difficulty }) => difficulty === level).map((technique) => (
                <TechniqueCard key={technique.name} technique={technique} />
              ))}
            </div>
          ))}
        </div>
      </section>

      <section id="problems" className={styles.section} aria-labelledby="prompt-problems-title" tabIndex={-1}>
        <div className={styles.sectionHeading}>
          <h2 id="prompt-problems-title">Common Prompt Problems (And How to Fix Them)</h2>
          <p>Most prompt failures come from these 6 common mistakes. Learn to recognize and fix them.</p>
        </div>
        <div className={styles.problemGrid}>
          {commonProblems.map(({ problem, fix, example }) => (
            <article className={styles.problem} key={problem}>
              <h3>{problem}</h3>
              <p><strong>Fix:</strong> {fix}</p>
              <blockquote>{example.replaceAll(" → ", "; ")}</blockquote>
            </article>
          ))}
        </div>
      </section>

      <section id="workflow" className={styles.section} aria-labelledby="prompt-workflow-title" tabIndex={-1}>
        <div className={styles.sectionHeading}>
          <h2 id="prompt-workflow-title">Refinement Workflow &amp; Tuning Checklist</h2>
        </div>
        <div className={styles.workflow}>
          <div>
            <h3>8-Step Refinement Workflow</h3>
            <ol>
              {refinementSteps.map(({ step, title, desc }) => (
                <li key={step}><strong>{title}</strong><p>{desc}</p></li>
              ))}
            </ol>
          </div>
          <div>
            <h3>7-Point Tuning Checklist</h3>
            <ul>
              {tuningChecklist.map(({ item, question }) => (
                <li key={item}>
                  <label>
                    <input type="checkbox" />
                    <span><strong>{item}</strong><span>{question}</span></span>
                  </label>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section id="references" className={styles.section} aria-labelledby="prompt-references-title" tabIndex={-1}>
        <div className={styles.sectionHeading}>
          <h2 id="prompt-references-title">References &amp; Further Reading</h2>
          <p>19 sources across foundational research, guides, and higher ed applications</p>
        </div>
        <details className={styles.references}>
          <summary>View sources</summary>
          <div className={styles.referenceGrid}>
            {references.map(({ category, items }) => (
              <div key={category}>
                <h3>{category}</h3>
                <ul>
                  {items.map(({ author, title, year, note }) => (
                    <li key={title}>
                      <strong>{author}</strong> · <cite>{title}</cite> ({year})<br />
                      {note}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </details>
      </section>
    </>
  );
}
