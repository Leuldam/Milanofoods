import type { Metadata } from "next";
import { existsSync } from "node:fs";
import { join } from "node:path";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  ChefHat,
  Coffee,
  Factory,
  HeartHandshake,
  PackageCheck,
  Sparkles,
  Utensils,
} from "lucide-react";
import { AboutAnimations } from "./about-animations";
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
    icon: Sparkles,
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
    value: "10+",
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

const chefSpecialties = ["Flavor R&D", "Recipe Craft", "Quality Tasting"];

const chefPhotoAvailable = existsSync(
  join(process.cwd(), "public", "images", "chief.png"),
);

function TeamProfileCards() {
  return (
    <>
      <article className="team-feature">
        <div className="chef-image">
          {chefPhotoAvailable ? (
            <Image
              src="/images/chief.png"
              alt="Chef Sam, Milano Foods product development chef"
              fill
              sizes="(max-width: 760px) 100vw, 45vw"
              className="cover-image"
            />
          ) : (
            <div className="photo-placeholder">
              <ChefHat size={42} strokeWidth={1.3} />
              <span>Our kitchen team</span>
            </div>
          )}
          <span className="photo-label">THE MILANO KITCHEN</span>
        </div>
        <div className="team-feature-copy">
          <span className="eyebrow">PRODUCT DEVELOPMENT CHEF</span>
          <h3>Chef Sam</h3>
          <p>
            Our chef leads the creative work behind Milano&apos;s syrup and
            dessert range—developing flavors, shaping recipes, and exploring
            ideas for kitchens across Ethiopia.
          </p>
          <div className="chef-specialties">
            {chefSpecialties.map((pill) => (
              <span className="chef-specialty-pill" key={pill}>
                {pill}
              </span>
            ))}
          </div>
          <span className="team-signoff">Creating with care, every day.</span>
        </div>
      </article>

      <article className="role-card">
        <div className="role-card-head">
          <span className="role-initials">DM</span>
          <span className="eyebrow">CUSTOMER PARTNERSHIPS</span>
        </div>
        <h3>Dagim Mitiku</h3>
        <span className="role-subtitle">Sales Manager</span>
        <p className="role-bio">
          Connects cafés, restaurants, and retail buyers with tailored product
          mixes and wholesale carton support.
        </p>
        <Link href="/contact" className="role-footer-link">
          Contact Sales <ArrowRight size={14} />
        </Link>
      </article>

      <article className="role-card">
        <div className="role-card-head">
          <span className="role-icon">
            <PackageCheck size={20} />
          </span>
          <span className="eyebrow">MAKING MILANO</span>
        </div>
        <h3>Production Manager</h3>
        <span className="role-subtitle">Manufacturing &amp; Quality</span>
        <p className="role-bio">
          Oversees formulation consistency, hygiene standards, and batch
          production across every syrup and powder line.
        </p>
        <span className="role-footer-tag">Quality &amp; Consistency</span>
      </article>

      <article className="role-card">
        <div className="role-card-head">
          <span className="role-icon">
            <HeartHandshake size={20} />
          </span>
          <span className="eyebrow">OUR PEOPLE</span>
        </div>
        <h3>Operations Team</h3>
        <span className="role-subtitle">Logistics &amp; Fulfillment</span>
        <p className="role-bio">
          Coordinates packing, scheduling, and reliable delivery handoffs from
          Addis Ababa to partner cities.
        </p>
        <span className="role-footer-tag">Nationwide Dispatch</span>
      </article>
    </>
  );
}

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
      <section className="story section-space" data-anim-group>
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

      <section
        className="mission-credentials section-space"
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
            <span className="eyebrow">QUALITY &amp; REGULATORY COMMITMENT</span>
            <Image
              src="/aafdalogo.png"
              alt="Addis Ababa Food and Drug Authority (AAFDA) logo"
              width={640}
              height={640}
              className="aafda-logo"
            />
            <h3>Licensed by AAFDA</h3>
            <p>
              Milano Foods is licensed by the Addis Ababa Food and Drug
              Authority.
            </p>
            <div className="pioneer-note">
              <span className="eyebrow">A LOCAL FIRST</span>
              <p>
                We are proud to be the first company in Ethiopia to manufacture
                mojito syrups and ice cream products.
              </p>
            </div>
          </aside>
        </div>
      </section>

      {/* Values Section */}
      <section className="values section-space" data-anim-group>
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
      <section className="audience section-space" data-anim-group>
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
      <section className="reach section-space" data-anim-group>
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

      {/* Upgraded Team Section */}
      <section className="team section-space" data-anim-group>
        <div className="container">
          <div className="section-heading" data-anim-item>
            <div>
              <span className="eyebrow">THE PEOPLE BEHIND MILANO</span>
              <h2>
                A team with a <em>taste for detail.</em>
              </h2>
            </div>
            <p>
              Product development, customer partnerships, and daily operations
              come together to bring the Milano range to life.
            </p>
          </div>

          <div
            className="team-carousel"
            role="region"
            aria-label="Milano Foods team"
            tabIndex={0}
            data-anim-item
          >
            <div className="team-carousel-track">
              <div className="team-carousel-group">
                <TeamProfileCards />
              </div>
              <div className="team-carousel-group" aria-hidden="true" inert>
                <TeamProfileCards />
              </div>
              <div className="team-carousel-group" aria-hidden="true" inert>
                <TeamProfileCards />
              </div>
            </div>
          </div>
        </div>
      </section>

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
