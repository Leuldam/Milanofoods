import {
  ArrowUpRight,
  Mail,
  MessageCircle,
} from "lucide-react";
import { ContactBookingForm } from "@/components/contact-booking-form";

const summitMapsUrl =
  "https://www.google.com/maps/search/?api=1&query=Summit%2C%20Addis%20Ababa%2C%20Ethiopia";
const summitMapEmbedUrl =
  "https://maps.google.com/maps?q=Summit%2C%20Addis%20Ababa%2C%20Ethiopia&output=embed";

function TikTokIcon() {
  const notePath = "M14 4v10.8a4.2 4.2 0 1 1-3.5-4.15M14 4c.5 2.5 2.2 4 4.8 4.3";

  return (
    <svg viewBox="0 0 24 24" width="27" height="27" aria-hidden="true">
      <path d={notePath} transform="translate(-1 -0.5)" fill="none" stroke="#25f4ee" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d={notePath} transform="translate(1 0.5)" fill="none" stroke="#fe2c55" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d={notePath} fill="none" stroke="#102019" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function ContactPage() {
  return (
    <main className="contact-page contact-redesign">
      <section className="contact-redesign-section">
        <div className="wrap">
          <header className="contact-redesign-heading">
            <h1>Contact Us</h1>
          </header>

          <div className="contact-booking-shell">
            <ContactBookingForm />
            <div className="contact-booking-visual contact-booking-map">
              <iframe
                title="Map of Summit, Addis Ababa, Ethiopia"
                src={summitMapEmbedUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
              <div className="contact-booking-visual-caption">
                <span>Visit Milano Foods</span>
                <strong>Summit, Addis Ababa</strong>
                <a href={summitMapsUrl} target="_blank" rel="noopener noreferrer">
                  Get directions <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>

          <section className="contact-channel-section" aria-label="Other ways to contact us">
            <article className="contact-channel">
              <span className="contact-channel-icon">
                <MessageCircle size={24} aria-hidden="true" />
              </span>
              <div>
                <h2>Call &amp; WhatsApp</h2>
                <a href="https://wa.me/251980637293" target="_blank" rel="noopener noreferrer">
                  +251 980 637 293
                </a>
                <a href="tel:+251933330065">+251 933 330 065</a>
              </div>
            </article>

            <article className="contact-channel">
              <span className="contact-channel-icon">
                <TikTokIcon />
              </span>
              <div>
                <h2>Social media</h2>
                <a
                  href="https://www.tiktok.com/@milanofoodprocessing?_r=1&_t=ZS-9BvmUQUOYsA"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Follow Milano Food Processing on TikTok"
                >
                  @milanofoodprocessing <ArrowUpRight size={16} aria-hidden="true" />
                </a>
              </div>
            </article>

            <article className="contact-channel">
              <span className="contact-channel-icon">
                <Mail size={24} aria-hidden="true" />
              </span>
              <div>
                <h2>Write to us</h2>
                <a href="mailto:milanofoodprocessing@gmail.com">
                  milanofoodprocessing@gmail.com
                </a>
              </div>
            </article>
          </section>
        </div>
      </section>

    </main>
  );
}
