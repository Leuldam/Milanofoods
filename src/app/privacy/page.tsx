import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Read how Milano Foods handles contact, delivery, and order information submitted through this website.",
  alternates: { canonical: "/privacy" },
  robots: { index: false, follow: true },
  openGraph: { title: "Milano Foods Privacy Policy", description: "Information about how order and inquiry details are handled.", url: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <main>
      <section className="page-hero">
        <div className="wrap">
          <div className="breadcrumb">Home / Privacy</div>
          <span className="eyebrow">Your information</span>
          <h1>Privacy policy</h1>
          <p>
            This notice explains how Milano Foods uses information submitted through this website.
          </p>
        </div>
      </section>
      <section className="section">
        <article className="wrap content-prose">
          <h2>Information we collect</h2>
          <p>
            When you place an order or contact Milano Foods, we may receive your name, phone
            number, email address, delivery details, order contents, and any notes you provide.
          </p>
          <h2>How we use it</h2>
          <p>
            We use this information to review and confirm orders, arrange delivery or pickup, and
            respond to inquiries. Contact and meeting requests are saved so authorized staff can
            review them and follow up.
          </p>
          <h2>Sharing and storage</h2>
          <p>
            Order details may be shared with staff and service providers involved in handling the
            order. Contact and meeting details are available to authorized staff and may be sent to
            our configured Telegram admin chat for notification.
          </p>
          <h2>Contact</h2>
          <p>
            For questions about this notice, email{" "}
            <a href="mailto:milanofoodprocessing@gmail.com">milanofoodprocessing@gmail.com</a> or
            call <a href="tel:+251980637293">+251 980 637 293</a>.
          </p>
        </article>
      </section>
    </main>
  );
}