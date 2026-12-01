import { pageMetadata } from "@/lib/og";
import styles from "./advertise.module.css";

const contactEmail = "info@innovatinghighered.com";

export const metadata = pageMetadata({
  title: "Media & Advertising | Innovating Higher Ed",
  description:
    "Ask about Innovation Pulse sponsorship or contact Innovating Higher Ed for interviews and other press inquiries.",
  path: "/advertise",
});

export default function AdvertisePage() {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1>
          Media &amp; <em>Advertising</em>
        </h1>
        <p>
          Explore sponsoring Innovation Pulse or get in touch with the Innovating Higher Ed team for a press request.
        </p>
      </header>

      <div className={styles.inquiries}>
        <section>
          <h2>Advertising &amp; sponsorship</h2>
          <p>
            Have a tool, service, or event to share with educators and campus teams? Ask about sponsoring Innovation Pulse, our weekly coverage of AI, teaching, and learning in higher education.
          </p>
          <p>
            Tell us what your organization would like to promote and your preferred dates.
          </p>
          <a
            href={`mailto:${contactEmail}?subject=Advertising%20and%20sponsorship%20inquiry`}
          >
            Ask about sponsorship
          </a>
        </section>

        <section>
          <h2>Media inquiries</h2>
          <p>
            For interviews, quotes, or other press requests, tell us your outlet, your topic, and your deadline.
          </p>
          <a
            href={`mailto:${contactEmail}?subject=Media%20inquiry`}
          >
            Email a media inquiry
          </a>
        </section>
      </div>

      <div className={styles.note}>
        <p>You can also write to <span className="select-all">{contactEmail}</span> from your inbox.</p>
        <p>Any paid placement will be clearly labeled. Innovating Higher Ed makes its own editorial decisions.</p>
      </div>
    </div>
  );
}
