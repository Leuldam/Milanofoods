import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Coffee,
  Factory,
  HeartHandshake,
  PackageCheck,
  Utensils,
} from "lucide-react";
import { AboutAnimations } from "./about-animations";
import { TeamCarousel } from "./team-carousel";
import { LicensePreview } from "./license-preview";
import { ProductReviewsSection } from "@/components/product-reviews-section";
import "./about.css";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Discover Milano Foods (Milano Food Processing) in Addis Ababa, Ethiopia—craft drink and dessert ingredients made for homes, cafés, and restaurants.",
  alternates: { canonical: "/about" },
  openGraph: {
    title: "About Us | Milano Foods",
    description:
      "Discover Milano Foods (Milano Food Processing) and the flavors we create for homes, cafés, and restaurants across Ethiopia.",
    url: "/about",
  },
};

const values = [
  {
    number: "01",
    icon: BadgeCheck,
    title: "Quality in every detail",
    description:
      "We focus on dependable products and enjoyable flavors, from everyday refreshments to special desserts.",
  },
  {
    number: "02",
    icon: Coffee,
    title: "Made for creativity",
    description:
      "Our product range gives home creators and food professionals room to experiment, mix, and make something memorable.",
  },
  {
    number: "03",
    icon: HeartHandshake,
    title: "Built around customers",
    description:
      "We work with cafés, restaurants, and individual customers to help them find the right products for their needs.",
  },
  {
    number: "04",
    icon: PackageCheck,
    title: "A growing reach",
    description:
      "Based in Addis Ababa, we connect customers with Milano products and help arrange delivery options across Ethiopia.",
  },
];

const proofPoints = [
  {
    value: "Since 2024",
    description: "Producing for Ethiopia's cafés, restaurants, and homes.",
  },
  {
    value: "200+",
    description: "Cafés working with Milano.",
  },
  {
    value: "Made locally",
    description: "High-demand drink and dessert products made in Ethiopia.",
  },
  {
    value: "Quality + value",
    description: "Affordable alternatives to imports, with consistent availability.",
  },
];

const audiences = [
  {
    icon: Coffee,
    title: "Cafés & coffee shops",
    description:
      "Explore ingredients for refreshing drinks, milkshakes, and signature menu favorites.",
  },
  {
    icon: Utensils,
    title: "Restaurants & food businesses",
    description:
      "Add versatile drink and dessert options to your menu and service offering.",
  },
  {
    icon: HeartHandshake,
    title: "Home creators",
    description:
      "Bring new flavors to family gatherings, celebrations, and everyday moments.",
  },
];

const partners = [
  { name: "Bliss", logo: "/partner/bliss.png" },
  { name: "Jony Juice", logo: "/partner/jonyjuice.png" },
  { name: "Lanzhou Catering", logo: "/partner/lanzu.png" },
  { name: "Linda's Coffee", logo: "/partner/linda.png" },
  { name: "LU Burger", logo: "/partner/luburger.png" },
  { name: "Snow Bar", logo: "/partner/snowbar.png" },
  { name: "Umri", logo: "/partner/umri.png" },
  { name: "Yami Premium", logo: "/partner/yami.png" },
];

export default function AboutPage() {
  return (
    <main className="milano-about" data-custom-animate="true">
      <AboutAnimations />

      {/* Full-Screen Typographic Hero */}
      <section className="hero">
        <div className="container hero-inner">
         <h1 className="about-hero-anim">
            Good taste.
            <br />
            <em>Made to be shared.</em>
          </h1>

          <p className="hero-description about-hero-anim">
            From refreshing drinks to desserts worth gathering around, Milano
            brings together products that make creating something delicious feel
            simple across Ethiopia.
          </p>

          <div className="hero-actions about-hero-anim">
            <Link href="/products" className="button button-dark">
              Explore our products <ArrowUpRight size={17} />
            </Link>
            <Link
              href="/contact"
              className="button button-outline-brand hero-contact-button"
            >
              Talk to our team <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      <section
        className="proof-points"
        aria-label="Milano Foods at a glance"
        data-anim-group
      >
        <div className="container proof-points-grid">
          {proofPoints.map((point) => (
            <article className="proof-point" key={point.value} data-anim-item>
              <span className="proof-point-value">{point.value}</span>
              <p>{point.description}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Text-only brand story */}
      <section id="our-story" className="story section-space" data-anim-group>
        <div className="container">
          <div className="story-copy">
            <span className="eyebrow">OUR STORY</span>
            <h2>
              Flavor has a way
              <br />
              <em>of bringing us together.</em>
            </h2>
            <p>
              At Milano Foods, we believe the best flavors do more than taste
              good—they bring people together. A refreshing drink at a café, a
              dessert made at home, or a new favorite shared with friends: every
              small moment can become something memorable.
            </p>
            <p>
              That belief shapes the range we create. From mojito syrups to ice
              cream and milkshake powders, Milano products give home creators,
              cafés, restaurants, and food businesses simple ways to explore
              flavor and make something of their own.
            </p>
            <p>
              Rooted in Addis Ababa, we produce high-demand drink and dessert
              ingredients locally—giving cafés, restaurants, and households an
              affordable alternative to imports. We focus on high quality and
              consistent availability, so customers across Ethiopia can rely on
              getting the products they need.
            </p>
            <Link href="/products" className="underlined-link">
              Explore our products <ArrowUpRight size={17} />
            </Link>
          </div>
        </div>
      </section>

      {/* Upgraded Team Section */}
      <section id="our-team" className="team section-space" data-anim-group>
        <div className="container">
          <div className="section-heading team-heading" data-anim-item>
            <div className="team-heading-main">
              <span className="eyebrow team-heading-eyebrow">
                <span className="team-heading-line" aria-hidden="true" />
                <span className="team-heading-label">Our Team</span>
                <span className="team-heading-line team-heading-line-last" aria-hidden="true" />
              </span>
              <h2>
                A team with a
                <br />
                <em>taste for detail.</em>
              </h2>
            </div>
            <p>
              Passionate professionals. Creative minds. United by a shared
              commitment to bring the best to your table.
            </p>
          </div>

          <TeamCarousel />
        </div>
      </section>

      <section
        id="our-partners"
        className="about-partners section-space"
        aria-labelledby="about-partners-title"
        data-anim-group
      >
        <div className="container">
          <div className="section-heading about-partners-heading" data-anim-item>
            <div>
              <span className="eyebrow">TRUSTED BY</span>
              <h2 id="about-partners-title">
                Our <em>partners.</em>
              </h2>
            </div>
            <p>
              We are proud to work alongside local cafés, restaurants, and
              food businesses who share our passion for memorable flavors.
            </p>
          </div>

          <div className="about-partners-grid" role="list" aria-label="Milano Foods partners">
            {partners.map((partner) => (
              <article
                className="about-partner-card"
                key={partner.name}
                role="listitem"
                data-anim-item
              >
                <Image
                  src={partner.logo}
                  alt={partner.name}
                  width={220}
                  height={120}
                  className="about-partner-logo"
                />
              </article>
            ))}
          </div>
        </div>
      </section>

      <section
        className="mission-credentials section-space"
        id="our-purpose"
        aria-labelledby="mission-heading"
        data-anim-group
      >
        <div className="container mission-credentials-grid">
          <div className="mission-copy" data-anim-item>
            <span className="eyebrow">OUR PURPOSE</span>
            <h2 id="mission-heading">
              Made in Ethiopia.
              <br />
              <em>Made for what&apos;s next.</em>
            </h2>
            <p>
              Our aim is to meet Ethiopia&apos;s national demand with
              high-quality products made locally, reduce reliance on imports,
              and grow toward exporting products that express the quality we
              provide.
            </p>
            <ul className="mission-goals">
              <li>
                <span className="mission-goal-icon">
                  <Factory size={19} />
                </span>
                <span>
                  <strong>Meet local demand</strong>
                  Create dependable, high-quality products for customers across
                  Ethiopia.
                </span>
              </li>
              <li>
                <span className="mission-goal-icon">
                  <PackageCheck size={19} />
                </span>
                <span>
                  <strong>Build local alternatives</strong>
                  Help reduce reliance on imported products through local
                  production.
                </span>
              </li>
              <li>
                <span className="mission-goal-icon">
                  <ArrowUpRight size={19} />
                </span>
                <span>
                  <strong>Reach new markets</strong>
                  Work toward exporting Ethiopian-made products and their
                  quality.
                </span>
              </li>
            </ul>
          </div>

          <aside className="credentials-card" data-anim-item>
            <span className="eyebrow">QUALITY &amp; STANDARDS</span>
            <h3>Quality, made for everyday confidence.</h3>
            <p className="quality-commitment-copy">
              We make drink and dessert products locally for homes, cafés, and
              food businesses, with a focus on enjoyable flavor, dependable
              availability, and value.
            </p>
            <div className="aafda-license-mark">
              <Image
                src="/aafdalogo.png"
                alt="Addis Ababa Food and Drug Authority (AAFDA) logo"
                width={640}
                height={640}
                className="aafda-logo"
              />
              <p>
                <strong>Licensed by AAFDA</strong>
                <span>Addis Ababa Food and Drug Authority</span>
              </p>
              <LicensePreview />
            </div>
          </aside>
        </div>
      </section>

      {/* Values Section */}
      <section id="our-values" className="values section-space" data-anim-group>
        <div className="container">
          <div className="section-heading" data-anim-item>
            <div>
              <span className="eyebrow">WHAT MATTERS TO US</span>
              <h2>
                Our work, guided by <em>good values.</em>
              </h2>
            </div>
            <p>
              The principles behind the products we make and the relationships
              we build.
            </p>
          </div>

          <div className="values-grid">
            {values.map((value) => {
              const Icon = value.icon;
              return (
                <article className="value-card" key={value.number} data-anim-item>
                  <div className="value-card-top">
                    <span className="value-number">{value.number}</span>
                    <span className="value-icon-badge">
                      <Icon size={19} strokeWidth={1.75} />
                    </span>
                  </div>
                  <h3>{value.title}</h3>
                  <p>{value.description}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Audience Section */}
      <section id="our-audience" className="audience section-space" data-anim-group>
        <div className="container">
          <div className="section-heading audience-heading" data-anim-item>
            <div>
              <span className="eyebrow">MADE FOR YOUR WORLD</span>
              <h2>
                Who we create <em>for.</em>
              </h2>
            </div>
            <p>
              Whether you are building a menu or making something at home,
              there is room for a little Milano inspiration.
            </p>
          </div>

          <div className="audience-grid">
            {audiences.map((item) => {
              const Icon = item.icon;
              return (
                <article className="audience-card" key={item.title} data-anim-item>
                  <span className="audience-icon">
                    <Icon size={22} />
                  </span>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                  <span className="audience-arrow" aria-hidden="true">
                    <ArrowUpRight size={18} />
                  </span>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Service Reach Section */}
      <section id="our-reach" className="reach section-space" data-anim-group>
        <div className="container reach-grid">
          <div className="reach-copy" data-anim-item>
            <span className="eyebrow">ROOTED IN ETHIOPIA</span>
            <h2>
              From Addis Ababa,
              <br />
              <em>serving all of Ethiopia.</em>
            </h2>
            <p>
              Based in Addis Ababa, Milano Foods serves customers across
              Ethiopia. Contact our team to arrange delivery to your area.
            </p>
            <Link href="/contact" className="button button-light">
              Ask about delivery <ArrowUpRight size={17} />
            </Link>
          </div>

          <div className="reach-panel" data-anim-item>
            <span className="reach-panel-label">Our reach</span>
            <p>Serving customers nationwide, across Ethiopia.</p>
          </div>
        </div>
      </section>

      <ProductReviewsSection />

      {/* Final CTA */}
      <section className="final-cta" data-anim-group>
        <div className="container final-cta-inner" data-anim-item>
          <div>
            <span className="eyebrow">LET&apos;S MAKE SOMETHING DELICIOUS</span>
            <h2>
              Bring more Milano <em>to your menu.</em>
            </h2>
            <p>
              Explore the range or speak with our team about your business and
              delivery needs.
            </p>
          </div>
          <div className="final-cta-actions">
            <Link href="/products" className="button button-dark">
              Browse products <ArrowUpRight size={17} />
            </Link>
            <Link href="/contact" className="button button-outline-brand">
              Contact us
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
