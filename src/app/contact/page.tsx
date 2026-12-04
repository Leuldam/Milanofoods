import {
  ArrowUpRight,
  Mail,
  MapPin,
  MessageCircle,
  Music2,
  Phone,
} from "lucide-react";

const summitMapsUrl =
  "https://www.google.com/maps/search/?api=1&query=Summit%2C%20Addis%20Ababa%2C%20Ethiopia";
const summitMapEmbedUrl =
  "https://maps.google.com/maps?q=Summit%2C%20Addis%20Ababa%2C%20Ethiopia&output=embed";

export default function ContactPage() {
  return (
    <main className="contact-page">
      <section className="page-hero contact-page-hero">
        <div className="wrap">
          <div className="breadcrumb">Home / Contact</div>
          <span className="eyebrow">We&apos;re here to help</span>
          <h1>Let&apos;s talk flavor.</h1>
          <p>
            Get in touch with Milano Food Processing in Addis Ababa.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="wrap contact-page-layout">
          <div className="contact-page-details">
            <span className="eyebrow">Get in touch</span>
            <h2>Talk to our team</h2>
            <p>
              Reach us directly by phone, WhatsApp, or email. We&apos;re happy to
              help with product and business inquiries.
            </p>

            <div className="contact-detail-list">
              <a
                className="contact-detail-card"
                href="https://wa.me/251980637293"
                target="_blank"
                rel="noopener noreferrer"
              >
                <span className="contact-detail-icon">
                  <MessageCircle size={19} aria-hidden="true" />
                </span>
                <span className="contact-detail-copy">
                  <span>WhatsApp</span>
                  <strong>+251 980 637 293</strong>
                </span>
                <ArrowUpRight className="contact-detail-arrow" size={16} aria-hidden="true" />
              </a>

              <div className="contact-detail-card">
                <span className="contact-detail-icon">
                  <Phone size={19} aria-hidden="true" />
                </span>
                <span className="contact-detail-copy">
                  <span>Call us</span>
                  <a href="tel:+251980637293">+251 980 637 293</a>
                  <a href="tel:+251933330065">+251 933 330 065</a>
                </span>
              </div>

              <a
                className="contact-detail-card"
                href="mailto:milanofoodprocessing@gmail.com"
              >
                <span className="contact-detail-icon">
                  <Mail size={19} aria-hidden="true" />
                </span>
                <span className="contact-detail-copy">
                  <span>Email</span>
                  <strong>milanofoodprocessing@gmail.com</strong>
                </span>
                <ArrowUpRight className="contact-detail-arrow" size={16} aria-hidden="true" />
              </a>

              <a
                className="contact-detail-card"
                href="https://www.tiktok.com/@milanofoodprocessing?_r=1&_t=ZS-9BvmUQUOYsA"
                target="_blank"
                rel="noopener noreferrer"
              >
                <span className="contact-detail-icon">
                  <Music2 size={19} aria-hidden="true" />
                </span>
                <span className="contact-detail-copy">
                  <span>Follow us on TikTok</span>
                  <strong>@milanofoodprocessing</strong>
                </span>
                <ArrowUpRight className="contact-detail-arrow" size={16} aria-hidden="true" />
              </a>
            </div>
          </div>

          <section className="contact-map-card" aria-labelledby="contact-map-title">
            <div className="contact-map-header">
              <span className="eyebrow">Visit us</span>
              <h2 id="contact-map-title">
                <MapPin size={20} aria-hidden="true" />
                Summit, Addis Ababa
              </h2>
              <p>Milano Food Processing · Addis Ababa, Ethiopia</p>
              <a
                className="contact-map-directions"
                href={summitMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Get directions
                <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            </div>
            <iframe
              className="contact-map-frame"
              title="Map of Summit, Addis Ababa, Ethiopia"
              src={summitMapEmbedUrl}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </section>
        </div>
      </section>
    </main>
  );
}
