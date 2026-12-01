import { Metadata } from "next";
import { pageMetadata } from "@/lib/og";
import WavelengthUtilityDocument from "@/components/WavelengthUtilityDocument";

export const metadata: Metadata = pageMetadata({
  title: "Terms of Use | Innovating Higher Ed",
  description: "Terms of use for Innovating Higher Ed website and services.",
  path: "/terms",
});

const sections = [
  { id: "acceptance-of-terms", label: "Acceptance of Terms" },
  { id: "use-of-content", label: "Use of Content" },
  { id: "ai-tools-recommendations", label: "AI Tools & Recommendations" },
  { id: "user-submissions", label: "User Submissions" },
  { id: "intellectual-property", label: "Intellectual Property" },
  { id: "disclaimer-of-warranties", label: "Disclaimer of Warranties" },
  { id: "limitation-of-liability", label: "Limitation of Liability" },
  { id: "changes-to-terms", label: "Changes to Terms" },
  { id: "contact", label: "Contact" },
] as const;

export default function TermsOfUsePage() {
  return (
    <WavelengthUtilityDocument category="Legal" title="Terms of Use" deck="Last updated: February 27, 2026" sections={sections}>
      <section id="acceptance-of-terms" tabIndex={-1}>
        <h2>
          Acceptance of Terms
        </h2>
        <p>
          By accessing and using Innovating Higher Ed (&quot;the Website&quot;), you accept and agree to be bound by these Terms of Use. If you do not agree to these terms, please do not use our website.
        </p>
      </section>

      <section id="use-of-content" tabIndex={-1}>
        <h2>
          Use of Content
        </h2>
        <p>
          All content on this website, including but not limited to articles, podcast editions, AI prompts, and tools directory information, is provided for educational and informational purposes only.
        </p>
        <ul>
          <li>
            <span>You may share links to our content with proper attribution</span>
          </li>
          <li>
            <span>AI prompts may be used and adapted for educational purposes</span>
          </li>
          <li>
            <span>Commercial redistribution of content requires written permission</span>
          </li>
        </ul>
      </section>

      <section id="ai-tools-recommendations" tabIndex={-1}>
        <h2>
          AI Tools & Recommendations
        </h2>
        <p>
          Our AI Directory features third-party tools and services. We provide this information for educational purposes and do not endorse, guarantee, or assume responsibility for any third-party products or services. Users should conduct their own due diligence before adopting any tools mentioned on our site.
        </p>
      </section>

      <section id="user-submissions" tabIndex={-1}>
        <h2>
          User Submissions
        </h2>
        <p>
          By submitting content to us (such as guest applications or feedback), you grant Innovating Higher Ed a non-exclusive, royalty-free license to use, reproduce, and publish such content in connection with our services.
        </p>
      </section>

      <section id="intellectual-property" tabIndex={-1}>
        <h2>
          Intellectual Property
        </h2>
        <p>
          All original content, branding, and design elements on this website are the intellectual property of Innovating Higher Ed. The Innovation Pulse, Prompt Navigator, Tinker Lab, and associated branding are trademarks of Innovating Higher Ed.
        </p>
      </section>

      <section id="disclaimer-of-warranties" tabIndex={-1}>
        <h2>
          Disclaimer of Warranties
        </h2>
        <p>
          The Website is provided &quot;as is&quot; without warranties of any kind. We do not guarantee the accuracy, completeness, or usefulness of any information on the Website. Educational advice and tool recommendations should not be considered professional consulting.
        </p>
      </section>

      <section id="limitation-of-liability" tabIndex={-1}>
        <h2>
          Limitation of Liability
        </h2>
        <p>
          Innovating Higher Ed shall not be liable for any direct, indirect, incidental, or consequential damages arising from your use of the Website or reliance on any information provided.
        </p>
      </section>

      <section id="changes-to-terms" tabIndex={-1}>
        <h2>
          Changes to Terms
        </h2>
        <p>
          We reserve the right to modify these terms at any time. Continued use of the Website after changes constitutes acceptance of the modified terms.
        </p>
      </section>

      <section id="contact" tabIndex={-1}>
        <h2>
          Contact
        </h2>
        <p>
          Questions about these Terms of Use? Contact us at{" "}
          <a href="mailto:info@innovatinghighered.com">
            info@innovatinghighered.com
          </a>.
        </p>
      </section>
    </WavelengthUtilityDocument>
  );
}
