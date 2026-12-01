import { Metadata } from "next";
import { pageMetadata } from "@/lib/og";
import WavelengthUtilityDocument from "@/components/WavelengthUtilityDocument";

export const metadata: Metadata = pageMetadata({
  title: "Disclaimer | Innovating Higher Ed",
  description: "Disclaimer for Innovating Higher Ed website and services.",
  path: "/disclaimer",
});

const sections = [
  { id: "general-disclaimer", label: "General Disclaimer" },
  { id: "ai-generated-content", label: "AI-Generated Content" },
  { id: "third-party-tools-and-links", label: "Third-Party Tools and Links" },
  { id: "no-professional-relationship", label: "No Professional Relationship" },
  { id: "accuracy-and-currency", label: "Accuracy and Currency" },
  { id: "contact", label: "Contact" },
] as const;

export default function DisclaimerPage() {
  return (
    <WavelengthUtilityDocument category="Legal" title="Disclaimer" deck="Last updated: March 16, 2026" sections={sections}>
      <section id="general-disclaimer" tabIndex={-1}>
        <h2>
          General Disclaimer
        </h2>
        <p>
          The content provided on Innovating Higher Ed, including The Innovation Pulse, Prompt Navigator, AI Directory, Tinker Lab, Educator Tools, and all associated materials, is for educational and informational purposes only. Nothing on this site constitutes professional consulting, legal advice, employment advice, or institutional policy guidance.
        </p>
      </section>

      <section id="ai-generated-content" tabIndex={-1}>
        <h2>
          AI-Generated Content
        </h2>
        <p>
          Portions of this site use artificial intelligence in the content creation process. The Innovation Pulse briefing is produced using AI-assisted curation, writing, and audio generation with human editorial oversight. AI-generated content may contain errors, omissions, or inaccuracies. All content should be independently verified before being used for institutional decision-making.
        </p>
      </section>

      <section id="third-party-tools-and-links" tabIndex={-1}>
        <h2>
          Third-Party Tools and Links
        </h2>
        <p>
          The AI Directory and Educator Tools sections feature third-party products and services. Innovating Higher Ed does not endorse, guarantee, or assume responsibility for any third-party tools, platforms, or services linked from this site. Listings are provided for informational purposes only. Users should conduct their own evaluation before adopting any tool.
        </p>
      </section>

      <section id="no-professional-relationship" tabIndex={-1}>
        <h2>
          No Professional Relationship
        </h2>
        <p>
          Use of this website does not create a consulting, advisory, or professional relationship between you and Innovating Higher Ed or its founders. Workshops, presentations, and podcast content reflect the views and experience of the participants and do not constitute institutional recommendations.
        </p>
      </section>

      <section id="accuracy-and-currency" tabIndex={-1}>
        <h2>
          Accuracy and Currency
        </h2>
        <p>
          While we strive to keep information current and accurate, the rapidly evolving nature of AI in higher education means that tools, policies, and best practices may change. We make no guarantees that all information on this site reflects the most current developments.
        </p>
      </section>

      <section id="contact" tabIndex={-1}>
        <h2>
          Contact
        </h2>
        <p>
          Questions about this disclaimer? Contact us at{" "}
          <a href="mailto:info@innovatinghighered.com">
            info@innovatinghighered.com
          </a>.
        </p>
      </section>
    </WavelengthUtilityDocument>
  );
}
