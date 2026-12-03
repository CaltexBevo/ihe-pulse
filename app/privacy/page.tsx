import { Metadata } from "next";
import { pageMetadata } from "@/lib/og";
import WavelengthUtilityDocument from "@/components/WavelengthUtilityDocument";

export const metadata: Metadata = pageMetadata({
  title: "Privacy Policy | Innovating Higher Ed",
  description: "Privacy policy for Innovating Higher Ed website and services.",
  path: "/privacy",
});

const sections = [
  { id: "information-we-collect", label: "Information We Collect" },
  { id: "how-we-use-your-information", label: "How We Use Your Information" },
  { id: "email-choices-and-grant-alerts", label: "Email choices and grant alerts" },
  { id: "third-party-services", label: "Third-Party Services" },
  { id: "your-rights", label: "Your Rights" },
  { id: "data-security", label: "Data Security" },
  { id: "contact-us", label: "Contact Us" },
] as const;

export default function PrivacyPolicyPage() {
  return (
    <WavelengthUtilityDocument category="Legal" title="Privacy Policy" deck="Last updated: February 27, 2026" sections={sections}>
      <section id="information-we-collect" tabIndex={-1}>
        <h2>
          Information We Collect
        </h2>
        <p>
          Innovating Higher Ed collects information to provide and improve our services to educators and higher education professionals:
        </p>
        <ul>
          <li>
            <span><strong>Email addresses</strong> when you subscribe to our newsletter</span>
          </li>
          <li>
            <span><strong>Contact information</strong> when you submit guest applications</span>
          </li>
          <li>
            <span><strong>Usage data</strong> including pages visited and time spent (via analytics)</span>
          </li>
        </ul>
      </section>

      <section id="how-we-use-your-information" tabIndex={-1}>
        <h2>
          How We Use Your Information
        </h2>
        <p>
          We use collected information to:
        </p>
        <ul>
          <li>
            <span>Send you our Innovation Pulse newsletter and updates</span>
          </li>
          <li>
            <span>Respond to podcast guest applications</span>
          </li>
          <li>
            <span>Improve our website and content based on usage patterns</span>
          </li>
          <li>
            <span>Communicate about new features or content relevant to higher education</span>
          </li>
        </ul>
      </section>

      <section id="email-choices-and-grant-alerts" tabIndex={-1}>
        <h2>Email choices and grant alerts</h2>
        <p>
          When you subscribe, we store your first and last name, email address, email choices, and any grant criteria you provide with Mailchimp. We use your selected institution types, locations, focus areas, and minimum award amount to match newly listed grants for weekly alerts. Use the secure update-preferences link in an email from us to change your choices, or the unsubscribe link to stop emails.
        </p>
      </section>

      <section id="third-party-services" tabIndex={-1}>
        <h2>
          Third-Party Services
        </h2>
        <p>
          We use the following third-party services that may collect information:
        </p>
        <ul>
          <li>
            <span><strong>Mailchimp</strong> for email newsletter delivery</span>
          </li>
          <li>
            <span><strong>Vercel Analytics</strong> for website performance and usage data</span>
          </li>
          <li>
            <span><strong>Unsplash</strong> for imagery (no personal data shared)</span>
          </li>
        </ul>
      </section>

      <section id="your-rights" tabIndex={-1}>
        <h2>
          Your Rights
        </h2>
        <p>
          You have the right to access, correct, or delete your personal information at any time. To unsubscribe from our newsletter, use the unsubscribe link in any email. For other requests, contact us at{" "}
          <a href="mailto:info@innovatinghighered.com">
            info@innovatinghighered.com
          </a>.
        </p>
      </section>

      <section id="data-security" tabIndex={-1}>
        <h2>
          Data Security
        </h2>
        <p>
          We implement appropriate security measures to protect your personal information. Our website uses HTTPS encryption, and we limit access to personal data to authorized personnel only.
        </p>
      </section>

      <section id="contact-us" tabIndex={-1}>
        <h2>
          Contact Us
        </h2>
        <p>
          If you have questions about this Privacy Policy, please contact us at{" "}
          <a href="mailto:info@innovatinghighered.com">
            info@innovatinghighered.com
          </a>.
        </p>
      </section>
    </WavelengthUtilityDocument>
  );
}
