import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Coffee,
  Factory,
  HeartHandshake,
  PackageCheck,
  Utensils,
} from "lucide-react";
import { AboutAnimations } from "./about-animations";
import { AgentLocationsMap } from "./agent-locations-map";
import { TeamCarousel } from "./team-carousel";
import { LicensePreview } from "./license-preview";
import { ProductReviewsSection } from "@/components/product-reviews-section";
import "leaflet/dist/leaflet.css";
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
    theme: "dark",
    title: "Made here, for here",
    description:
      "Produced locally in Ethiopia, Milano products help meet everyday demand with dependable quality and value.",
  },
  {
    theme: "light",
    title: "Made for creativity",
    description:
      "From signature café drinks to family desserts, our range gives creators simple ways to make flavors their own.",
  },
  {
    theme: "green",
    title: "A partner you can count on",
    description:
      "We work with cafés, restaurants, and retailers to provide consistent products and practical support as they grow.",
  },
];

const proofPoints = [
  {
    index: "01",
    kicker: "Established",
    value: "Since 2024",
    countTo: 2024,
    prefix: "Since ",
    suffix: "",
    description: "Formulating drink & dessert mixes in Addis Ababa for Ethiopia's hospitality trade.",
  },
  {
    index: "02",
    kicker: "Partner Network",
    value: "200+",
    countTo: 200,
    prefix: "",
    suffix: "+",
    description: "Cafés, restaurants, lounges, and bakeries running Milano on their daily menu.",
  },
  {
    index: "03",
    kicker: "Origin",
    value: "Made Locally",
    description: "Produced in Ethiopia to give kitchens reliable local supply instead of imports.",
  },
  {
    index: "04",
    kicker: "Standard",
    value: "AAFDA Licensed",
    description: "Food-grade batch consistency across retail pouches and commercial cartons.",
  },
];

const audiences = [
  {
    icon: Coffee,
    label: "For cafés",
    title: "Cafés & coffee shops",
    description:
      "Create refreshing drinks, milkshakes, and signature favorites your customers come back for.",
  },
  {
    icon: Utensils,
    label: "For food service",
    title: "Restaurants & food businesses",
    description:
      "Add versatile drinks and desserts to your menu with products made for reliable service.",
  },
  {
    icon: HeartHandshake,
    label: "For home",
    title: "Home creators",
    description:
      "Bring new flavors to celebrations, family gatherings, and everyday treats.",
  },
];

const partners = [
  { name: "Bliss", logo: "/partner/bliss.png" },
  { name: "Coffee Plus", logo: "/partner/coffeeplus.png" },
  { name: "Darik Coffee", logo: "/partner/darik.png" },
  { name: "Jony Juice", logo: "/partner/jonyjuice.png" },
  { name: "Lanzhou Catering", logo: "/partner/lanzu.png" },
  { name: "Linda's Coffee", logo: "/partner/linda.png" },
  { name: "LU Burger", logo: "/partner/luburger.png" },
  { name: "Sarania", logo: "/partner/sarania.png" },
  { name: "Snow Bar", logo: "/partner/snowbar.png" },
  { name: "The Parl", logo: "/partner/theparl.png" },
  { name: "Umri", logo: "/partner/umri.png" },
  { name: "Yami Premium", logo: "/partner/yami.png" },
];

export default function AboutPage() {
  return (
    <main className="milano-about" data-custom-animate="true">
      <AboutAnimations />

      {/* Full-Brand Editorial Showcase Hero (No Cards, No AI Loops) */}
      <section className="hero">
        <div className="container hero-stage">
          <div className="hero-copy-col">
            <h1 className="about-hero-anim">
              <span className="hero-h1-top">Good taste.</span>
              <em>Made to be shared.</em>
            </h1>

            <p className="hero-description about-hero-anim">
              From vibrant mojito syrups to café-grade ice cream and milkshake
              powders, Milano crafts dependable Ethiopian flavor bases built for
              hospitality bars and modern kitchens nationwide.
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

            <div className="hero-meta-strip about-hero-anim">
              <span>AAFDA Licensed Facility</span>
              <span className="hero-meta-sep" aria-hidden="true" />
              <span>Retail &amp; Wholesale Cartons</span>
              <span className="hero-meta-sep" aria-hidden="true" />
              <span>Ethiopia</span>
            </div>
          </div>

          <div className="hero-visual-col about-hero-visual" aria-hidden="true">
            <div className="hero-product-scene">
              <span className="hero-scene-orbit hero-scene-orbit-outer" />
              <span className="hero-scene-orbit hero-scene-orbit-inner" />
              <span className="hero-scene-ground" />
              <div className="hero-bottle-layer is-syrup">
                <Image
                  src="/images/mojitol.png"
                  alt=""
                  fill
                  priority
                  sizes="(max-width: 640px) 120px, 190px"
                />
              </div>
              <div className="hero-bottle-layer is-ice">
                <Image
                  src="/images/milanoice.png"
                  alt=""
                  fill
                  priority
                  sizes="(max-width: 640px) 130px, 210px"
                />
              </div>
              <div className="hero-bottle-layer is-milk">
                <Image
                  src="/images/milanomilk.png"
                  alt=""
                  fill
                  priority
                  sizes="(max-width: 640px) 120px, 190px"
                />
              </div>
              <div className="hero-scene-caption">
                <span>Milano flavor range</span>
                <span>Mojito · Ice Cream · Milkshake</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Architectural Full-Bleed Emerald Proof Bar (Zero Cards) */}
      <section
        className="proof-points"
        aria-label="Milano Foods at a glance"
        data-anim-group
      >
        <div className="container proof-points-grid">
          {proofPoints.map((point) => (
            <div className="proof-point" key={point.index} data-anim-item>
              <span className="proof-point-kicker">
                <b>{point.index}</b>
                <span>{point.kicker}</span>
              </span>
              <span
                className="proof-point-value"
                data-count-to={point.countTo}
                data-count-prefix={point.prefix}
                data-count-suffix={point.suffix}
              >
                {point.value}
              </span>
              <p>{point.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Text-only brand story */}
      <section id="our-story" className="story section-space" data-anim-group>
        <div className="container">
          <div className="story-copy">
            <span className="eyebrow story-eyebrow">OUR STORY</span>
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
      >
        <div className="container">
          <div className="mission-header-split">
            <div className="mission-header-left">
              <span className="eyebrow">OUR PURPOSE</span>
              <h2 id="mission-heading">
                Made in Ethiopia.
                <br />
                <em>Made for what&apos;s next.</em>
              </h2>
            </div>

            <div className="mission-header-right">
              <p>
                Our aim is to meet Ethiopia&apos;s national demand with
                high-quality products made locally, reduce reliance on imports,
                and grow toward exporting products that express the quality we
                provide.
              </p>
              <span className="mission-header-tag">
                Addis Ababa Production · National &amp; Export Vision
              </span>
            </div>
          </div>

          <div className="mission-credentials-grid">
            <div className="mission-roadmap" aria-label="Milano strategic pillars">
              <div className="mission-roadmap-track" aria-hidden="true">
                <div className="mission-roadmap-fill" />
              </div>

              <ol className="mission-goals">
                <li className="mission-goal-row">
                  <span className="mission-goal-node" aria-hidden="true">
                    <Factory size={18} strokeWidth={2} />
                  </span>
                  <div className="mission-goal-body">
                    <span className="mission-goal-step">01 / NATIONAL SUPPLY</span>
                    <strong>Meet local demand</strong>
                    <p>
                      Create dependable, high-quality drink and dessert mixes for
                      cafés, hotels, and households across Ethiopia.
                    </p>
                  </div>
                </li>

                <li className="mission-goal-row">
                  <span className="mission-goal-node" aria-hidden="true">
                    <PackageCheck size={18} strokeWidth={2} />
                  </span>
                  <div className="mission-goal-body">
                    <span className="mission-goal-step">02 / IMPORT ALTERNATIVE</span>
                    <strong>Build local alternatives</strong>
                    <p>
                      Replace costly imported flavor syrups and powders through
                      disciplined local food processing in Addis Ababa.
                    </p>
                  </div>
                </li>

                <li className="mission-goal-row">
                  <span className="mission-goal-node" aria-hidden="true">
                    <ArrowUpRight size={18} strokeWidth={2} />
                  </span>
                  <div className="mission-goal-body">
                    <span className="mission-goal-step">03 / REGIONAL GROWTH</span>
                    <strong>Reach new markets</strong>
                    <p>
                      Expand Ethiopian food-processing capability toward export
                      standards that carry the Milano quality mark.
                    </p>
                  </div>
                </li>
              </ol>
            </div>

            <aside className="credentials-vault">
              <div className="credentials-vault-head">
                <span className="credentials-vault-eyebrow">
                  QUALITY &amp; STANDARDS
                </span>
                <span className="credentials-vault-seal">VERIFIED</span>
              </div>

              <h3>
                Quality, made for{" "}
                <em>everyday confidence.</em>
              </h3>

              <p className="quality-commitment-copy">
                Every syrup bottle and dessert powder pouch is processed locally
                with consistent taste parity, hygienic packaging, and dependable
                stock availability.
              </p>

              <dl className="credentials-specs">
                <div>
                  <dt>Formulation</dt>
                  <dd>Consistent Flavor &amp; Texture</dd>
                </div>
                <div>
                  <dt>Packaging</dt>
                  <dd>Retail &amp; Hospitality Bulk</dd>
                </div>
                <div>
                  <dt>Origin</dt>
                  <dd>Addis Ababa, Ethiopia</dd>
                </div>
              </dl>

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
                  <span>Addis Ababa Food &amp; Drug Authority</span>
                </p>
                <LicensePreview />
              </div>
            </aside>
          </div>
        </div>
      </section>

      <section
        id="our-values"
        className="values section-space"
        aria-labelledby="why-choose-title"
        data-anim-group
      >
        <div className="container">
          <div className="why-heading" data-anim-item>
            <span className="why-eyebrow">Why choose us</span>
            <h2 id="why-choose-title">
              More than a brand —
              <br />
              <em>a partner in every creation.</em>
            </h2>
          </div>

          <div className="values-grid">
            {values.map((value) => (
              <article
                className={`value-card value-card--${value.theme}`}
                key={value.title}
                data-anim-item
              >
                <h3>{value.title}</h3>
                <p>{value.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Audience Section */}
      <section
        id="our-audience"
        className="audience section-space"
        aria-labelledby="audience-title"
        data-anim-group
      >
        <div className="container">
          <div className="section-heading audience-heading" data-anim-item>
            <div>
              <span className="eyebrow">MADE FOR YOUR WORLD</span>
              <h2 id="audience-title">
                Made for every kind
                <br />
                <em>of creator.</em>
              </h2>
            </div>
            <p>
              From busy café counters to family kitchens, Milano helps make
              good flavors part of everyday moments.
            </p>
          </div>

          <div className="audience-grid">
            {audiences.map((item, index) => {
              const Icon = item.icon;
              return (
                <article
                  className={`audience-card audience-card-${index + 1}`}
                  key={item.title}
                  data-anim-item
                >
                  <div className="audience-card-top">
                    <span className="audience-card-index">0{index + 1}</span>
                    <span className="audience-icon" aria-hidden="true">
                      <Icon size={22} strokeWidth={1.8} />
                    </span>
                  </div>
                  <div className="audience-card-copy">
                    <span className="audience-card-label">{item.label}</span>
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Service Reach Section */}
      <section id="our-reach" className="reach section-space" data-anim-group>
        <div className="container reach-container">
          <div className="reach-heading" data-anim-item>
            <div>
              <span className="eyebrow">ROOTED IN ETHIOPIA</span>
              <h2>Where our agents work</h2>
            </div>
            <p>
              Local support across the country, with Milano agents in ten
              locations throughout Ethiopia.
            </p>
          </div>
          <AgentLocationsMap />
        </div>
      </section>

      <ProductReviewsSection />

      {/* Final CTA */}
      <section className="final-cta" data-anim-group>
        <div className="container final-cta-inner" data-anim-item>
          <div className="final-cta-copy">
            <span className="eyebrow">LET&apos;S BUILD SOMETHING DELICIOUS</span>
            <h2>
              Your next favorite
              <br />
              <em>starts with Milano.</em>
            </h2>
            <p>
              Tell us what you&apos;re making. We&apos;ll help you find the right
              flavors for your café, restaurant, or home.
            </p>
          </div>
          <div className="final-cta-actions">
            <Link href="/products" className="button button-dark">
              Explore products <ArrowUpRight size={17} />
            </Link>
            <Link href="/contact" className="button button-outline-brand">
              Talk to our team
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
