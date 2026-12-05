"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  ChefHat,
  ChevronLeft,
  ChevronRight,
  Factory,
  HeartHandshake,
  Mail,
  MessageCircle,
  PackageCheck,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

type TeamProfile = {
  name: string;
  title: string;
  bio: string;
  icon: LucideIcon;
  art: string;
  image?: string;
  contactLink?: boolean;
};

function TikTokIcon() {
  const notePath = "M14 4v10.8a4.2 4.2 0 1 1-3.5-4.15M14 4c.5 2.5 2.2 4 4.8 4.3";

  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <path d={notePath} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const teamChannels = [
  {
    label: "Milano Foods on TikTok",
    href: "https://www.tiktok.com/@milanofoodprocessing",
    icon: <TikTokIcon />,
  },
  {
    label: "Email Milano Foods",
    href: "mailto:milanofoodprocessing@gmail.com",
    icon: <Mail size={18} aria-hidden="true" />,
  },
  {
    label: "WhatsApp Milano Foods",
    href: "https://wa.me/251980637293",
    icon: <MessageCircle size={18} aria-hidden="true" />,
  },
];

const teamProfiles: TeamProfile[] = [
  {
    name: "Chef Sam",
    title: "Head Chef",
    bio: "Creates new flavors and recipes for Milano.",
    icon: ChefHat,
    art: "chef",
    image: "/team/chefsam.png",
  },
  {
    name: "Dagim Mitiku",
    title: "Sales Manager",
    bio: "Helps cafés and retailers choose Milano products.",
    icon: HeartHandshake,
    art: "sales",
    contactLink: true,
  },
  {
    name: "Production Manager",
    title: "Manufacturing & Quality",
    bio: "Keeps every batch consistent, safe, and high quality.",
    icon: Factory,
    art: "production",
  },
  {
    name: "Operations Team",
    title: "Delivery & Operations",
    bio: "Coordinates reliable deliveries across Ethiopia.",
    icon: PackageCheck,
    art: "operations",
  },
];

function getCardPosition(index: number, activeIndex: number) {
  const offset = index - activeIndex;

  if (offset === 0) return "is-active";
  if (offset === -1) return "is-previous";
  if (offset === 1) return "is-next";
  return offset < 0 ? "is-far-previous" : "is-far-next";
}

export function TeamCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeProfile = teamProfiles[activeIndex];

  return (
    <div
      className="team-carousel"
      role="region"
      aria-label="Milano Foods team"
      aria-roledescription="carousel"
      data-anim-item
    >
      <div className="team-carousel-stage">
        {activeIndex === 0 && activeProfile.image && (
          <div className="team-carousel-start-preview" aria-hidden="true">
            <Image
              src={activeProfile.image}
              alt=""
              width={400}
              height={400}
              sizes="(max-width: 800px) 50vw, 380px"
              className="cover-image"
            />
          </div>
        )}
        {teamProfiles.map((profile, index) => {
          const Icon = profile.icon;
          const position = getCardPosition(index, activeIndex);

          return (
            <article
              className={`team-profile-card ${position}`}
              key={profile.name}
              tabIndex={index === activeIndex ? 0 : -1}
              role="group"
              aria-roledescription="slide"
              aria-label={`${profile.name}, ${profile.title}. Card ${index + 1} of ${teamProfiles.length}.`}
              aria-current={index === activeIndex ? "true" : undefined}
              aria-hidden={index !== activeIndex}
              onFocus={() => setActiveIndex(index)}
              onClick={() => setActiveIndex(index)}
            >
              <div className={`team-profile-visual team-card-art-${profile.art}`} aria-hidden="true">
                {profile.image ? (
                  <Image
                    src={profile.image}
                    alt=""
                    fill
                    sizes="(max-width: 640px) 42vw, 280px"
                    className="cover-image"
                  />
                ) : (
                  <Icon className="team-card-art-icon" strokeWidth={1.2} />
                )}
              </div>

              <div className="team-profile-content">
                <span className="team-profile-badge">Our Team</span>
                <h3>{profile.name}</h3>
                <span className="team-card-role">{profile.title}</span>
                <span className="team-profile-rule" aria-hidden="true" />
                <p>{profile.bio}</p>
                <div className="team-social-links" aria-label="Milano Foods contact links">
                  {teamChannels.map((channel) => (
                    <a
                      key={channel.label}
                      href={channel.href}
                      aria-label={channel.label}
                      tabIndex={index === activeIndex ? 0 : -1}
                      target={channel.href.startsWith("http") ? "_blank" : undefined}
                      rel={channel.href.startsWith("http") ? "noopener noreferrer" : undefined}
                    >
                      {channel.icon}
                    </a>
                  ))}
                  {profile.contactLink ? (
                    <Link
                      href="/contact"
                      className="team-card-action"
                      tabIndex={index === activeIndex ? 0 : -1}
                    >
                      Contact Sales <ArrowRight size={14} aria-hidden="true" />
                    </Link>
                  ) : null}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <div className="team-carousel-controls">
        <button
          type="button"
          className="team-carousel-arrow"
          aria-label="Previous team member"
          disabled={activeIndex === 0}
          onClick={() => setActiveIndex((index) => Math.max(0, index - 1))}
        >
          <ChevronLeft size={20} aria-hidden="true" />
        </button>
        <div className="team-carousel-pagination" role="group" aria-label="Select a team member">
          <div className="team-carousel-dots">
            {teamProfiles.map((profile, index) => (
              <button
                type="button"
                key={profile.name}
                className={`team-carousel-dot${index === activeIndex ? " is-active" : ""}`}
                aria-label={`Show ${profile.name}`}
                aria-pressed={index === activeIndex}
                onClick={() => setActiveIndex(index)}
              />
            ))}
          </div>
        </div>
        <button
          type="button"
          className="team-carousel-arrow"
          aria-label="Next team member"
          disabled={activeIndex === teamProfiles.length - 1}
          onClick={() =>
            setActiveIndex((index) => Math.min(teamProfiles.length - 1, index + 1))
          }
        >
          <ChevronRight size={20} aria-hidden="true" />
        </button>
      </div>
      <p className="team-carousel-live" aria-live="polite">
        Now featuring {activeProfile.name}
      </p>
    </div>
  );
}
