"use client";

import Link from "next/link";
import Image from "next/image";
import { useRef, useState } from "react";
import styles from "./about.module.css";

export default function AboutPage() {
  const [copyStatus, setCopyStatus] = useState("");
  const [copyPending, setCopyPending] = useState(false);
  const address = useRef<HTMLParagraphElement>(null);

  const copyEmail = async () => {
    setCopyPending(true);
    setCopyStatus("");
    try {
      await navigator.clipboard.writeText("info@innovatinghighered.com");
      setCopyStatus("Email address copied.");
    } catch {
      if (address.current) {
        address.current.focus();
        const range = document.createRange();
        range.selectNodeContents(address.current);
        const selection = window.getSelection();
        selection?.removeAllRanges();
        selection?.addRange(range);
      }
      setCopyStatus("Copy unavailable. Select and copy the email address above.");
    } finally {
      setCopyPending(false);
    }
  };

  return (
    <div className={styles.page}>
      <header className={styles.hero}>
        <div>
          <h1>Human Imagination. <em>Shared Progress</em></h1>
          <p>Technology to Enrich Learning and Advance Discovery</p>
          <a href="#founders">Meet the Founders</a>
        </div>
        <figure className={styles.production}>
          <div className={styles.productionArtwork}>
            <Image
              className={styles.finishedFrame}
              src="/images/feature-coverage/my-voice-at-scale-v17/final-keyboard.png"
              alt="Finished teaching-video frame of an illustrated Dr. Norma Jones at her computer."
              width={880}
              height={495}
              sizes="(max-width: 760px) 88vw, 44vw"
              loading="eager"
            />
            <Image
              className={styles.editTimeline}
              src="/images/feature-coverage/my-voice-at-scale-v17/premiere-timeline-detail.png"
              alt="Premiere timeline with separate tracks for text graphics, illustration and narration."
              width={1558}
              height={426}
              sizes="(max-width: 760px) 70vw, 34vw"
            />
          </div>
          <figcaption>
            A finished frame and the edit timeline from <Link href="/feature-coverage/my-voice-at-scale">My Voice at Scale</Link>.
          </figcaption>
        </figure>
      </header>
      <section id="founders" tabIndex={-1} className={styles.founders} aria-labelledby="founders-heading">
        <header className={styles.sectionHeader}>
          <h2 id="founders-heading">Meet the <em>Founders</em></h2>
          <nav aria-label="Founder profiles">
            <a href="#norma">Dr. Norma Jones, Ph.D.</a>
            <a href="#brent">Brent Jones</a>
          </nav>
        </header>
        <article className={styles.profile} id="norma" tabIndex={-1} aria-labelledby="norma-name">
          <div className={styles.identity}>
            <span aria-hidden="true" className={styles.monogram}>NJ</span>
            <h3 id="norma-name">Dr. Norma Jones, Ph.D.</h3>
            <p>Co-Founder &amp; Editor-in-Chief</p>
            <ul>
              <li>Ph.D. Kent State</li>
              <li>CCCCO ChangeMaker</li>
              <li>Rowman &amp; Littlefield Author</li>
            </ul>
          </div>
          <div className={styles.bio}>
            <p className={styles.introduction}>120+ presentations. CCCCO AI ChangeMaker. Published author. The voice of AI in higher ed.</p>
            <p>
              Dr. Norma Jones is one of higher education&apos;s most active voices on AI integration in the classroom. A tenured faculty member in Communication Studies at Antelope Valley College, she founded and leads the college&apos;s AI Workgroup, co-leads its AI + OER/ZTC initiative, and has delivered more than 120 presentations on AI, education, communication, and media, including keynote addresses, conference panels, and faculty development sessions across California and nationwide.
            </p>
            <p>
              Her podcast, <Link href="/podcast">Innovating Higher Ed</Link>, is the only podcast featured on the California Community Colleges Chancellor&apos;s Office &ldquo;GenAI and the Future of Learning&rdquo; resource page. She was selected as a CCCCO AI ChangeMaker, providing expert guidance on the Chancellor&apos;s Office Vision 2030 generative AI strategy, and serves on multiple statewide AI faculty development and policy workgroups shaping how California&apos;s 116 community colleges approach artificial intelligence.
            </p>
            <p>
              Dr. Jones is a published author and editor with Rowman & Littlefield, having co-edited and contributed to multiple volumes on popular culture and media. She created Fearless Public Speaking, an AI-enhanced multimedia OER textbook featuring integrated video, chatbot tutors, and follow-along practice sessions. It is a model for what next-generation open educational resources can look like.
            </p>
            <p>
              Before entering academia, Dr. Jones spent over a decade as a corporate executive in marketing, sales, and business development across telecommunications, international e-commerce, and multimedia industries. That experience gives her a practical, real-world lens on how technology transforms organizations. She holds a Ph.D. in Communication and Information from Kent State University, an M.S. from the University of North Texas, and a B.A. from UC Santa Barbara.
            </p>
          </div>
        </article>
        <article className={styles.profile} id="brent" tabIndex={-1} aria-labelledby="brent-name">
          <div className={styles.identity}>
            <span aria-hidden="true" className={styles.monogram}>BJ</span>
            <h3 id="brent-name">Brent Jones</h3>
            <p>Co-Founder &amp; Chief Technology Officer</p>
            <ul>
              <li>Hollywood Storyteller</li>
              <li>Creative Technologist</li>
              <li>AI Venture Builder</li>
            </ul>
          </div>
          <div className={styles.bio}>
            <p className={styles.introduction}>Hollywood-trained storyteller. Technology builder. Creating ambitious AI ventures for how people learn, work, and perform.</p>
            <p>
              Brent Jones has spent his career at the intersection of creativity, technology, and execution. He began in television at Warner Bros., served as Post Production Supervisor on ABC&apos;s Growing Pains and Just the Ten of Us, and produced and edited more than 100 episodes for Disney, Discovery Channel, History Channel, HGTV, and CBS.
            </p>
            <p>
              Television taught him more than how to tell a compelling story. It taught him how to transform an idea into an experience by uniting creative talent, sophisticated technology, complex operations, and immovable deadlines. Later, as Director of Operations at Matchframe Film and Video, Brent oversaw the complete post-production process, including editing, sound, color, finishing, and large-scale media systems.
            </p>
            <p>
              He now brings that creative and operational foundation to artificial intelligence. As Co-Founder and Chief Technology Officer of Innovating Higher Ed, Brent is helping build more than a publication or website. The vision is a modern AI media and product company that gives educators the intelligence, resources, and practical tools they need to lead through one of the most consequential technological shifts in education.
            </p>
            <p>
              Innovating Higher Ed is only one part of that vision. With two additional AI products in development, Brent is building a portfolio of ventures designed around a common belief: the most powerful technology should feel useful, personal, and deeply human. His focus is not AI for its own sake, but AI capable of changing how people learn, develop, create, and perform.
            </p>
            <p>
              Brent holds a Bachelor of Science in Radio-Television-Film from The University of Texas at Austin.
            </p>
          </div>
        </article>
      </section>
      <section className={styles.contact} aria-labelledby="about-contact">
        <div>
          <h2 id="about-contact">Let&apos;s <em>Connect</em></h2>
          <p>Have questions, feedback, or partnership inquiries? We&apos;d love to hear from you.</p>
        </div>
        <div>
          <div className={styles.actions}>
            <a className={styles.primary} href="mailto:info@innovatinghighered.com">Contact Us</a>
            <Link href="/advertise">Media &amp; Advertising</Link>
          </div>
          <div className={styles.email}>
            <p className="select-all" ref={address} tabIndex={-1}>info@innovatinghighered.com</p>
            <button type="button" onClick={copyEmail} disabled={copyPending} aria-label="Copy email address">
              {copyPending ? "Copying…" : "Copy email address"}
            </button>
          </div>
          <p role="status" aria-live="polite">{copyStatus}</p>
        </div>
      </section>
    </div>
  );
}
