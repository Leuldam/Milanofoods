"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { ArrowUpRight, CalendarDays, Check, X } from "lucide-react";

const meetingTypes = [
  "Product tasting",
  "Wholesale meeting",
  "Partnership meeting",
  "Factory visit",
];

type SubmissionState =
  | { status: "idle" }
  | { status: "sending" }
  | { status: "sent"; message: string }
  | { status: "error"; message: string };

export function ContactBookingForm() {
  const [submission, setSubmission] = useState<SubmissionState>({ status: "idle" });
  const [earliestDate, setEarliestDate] = useState("");
  const successDialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    setEarliestDate(
      new Intl.DateTimeFormat("sv-SE", { timeZone: "Africa/Addis_Ababa" }).format(new Date()),
    );
  }, []);

  useEffect(() => {
    const dialog = successDialogRef.current;
    if (submission.status === "sent" && dialog && !dialog.open) {
      dialog.showModal();
    }
  }, [submission.status]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmission({ status: "sending" });

    const form = event.currentTarget;
    const values = new FormData(form);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: values.get("name"),
          phone: values.get("phone"),
          email: values.get("email"),
          meetingType: values.get("meetingType"),
          date: values.get("date"),
          message: values.get("message"),
          companyWebsite: values.get("companyWebsite"),
        }),
      });
      const result = (await response.json()) as { message?: string; error?: string };

      if (!response.ok) {
        setSubmission({
          status: "error",
          message: result.error || "We couldn't send your request. Please try again.",
        });
        return;
      }

      form.reset();
      setSubmission({
        status: "sent",
        message: result.message || "Your meeting request has been sent to our team.",
      });
    } catch {
      setSubmission({
        status: "error",
        message: "We couldn't send your request. Check your connection and try again.",
      });
    }
  }

  return (
    <>
      <form className="contact-booking-form" onSubmit={handleSubmit}>
        <div className="contact-booking-form-heading">
          <span className="eyebrow">Book a meeting</span>
          <p>Share a few details and we&apos;ll confirm availability with you.</p>
        </div>

        <div className="contact-booking-fields">
          <label>
            Name
            <input name="name" autoComplete="name" required minLength={2} maxLength={120} placeholder="Your full name" />
          </label>
          <label>
            Email
            <input name="email" type="email" autoComplete="email" maxLength={180} placeholder="you@example.com" />
          </label>
          <label>
            Phone number
            <input name="phone" type="tel" autoComplete="tel" required minLength={7} maxLength={60} placeholder="+251" />
          </label>
          <label>
            Meeting type
            <select name="meetingType" required defaultValue="">
              <option value="" disabled>
                Choose a meeting
              </option>
              {meetingTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </label>
          <label className="contact-booking-field-full">
            <span className="contact-booking-label-icon">
              <CalendarDays size={16} aria-hidden="true" />
              Preferred date
            </span>
            <input name="date" type="date" min={earliestDate} required />
          </label>
          <label className="contact-booking-field-full">
            Message / special requests
            <textarea name="message" rows={3} maxLength={1000} placeholder="Anything else we should know?" />
          </label>
          <div className="contact-booking-honeypot" aria-hidden="true">
            <label>
              Company website
              <input name="companyWebsite" tabIndex={-1} autoComplete="off" />
            </label>
          </div>
        </div>

        <button
          className="contact-booking-submit"
          type="submit"
          disabled={submission.status === "sending"}
        >
          {submission.status === "sending" ? "Sending request…" : "Request your meeting"}
          {submission.status !== "sending" && <ArrowUpRight size={17} aria-hidden="true" />}
        </button>

        <p className="contact-booking-note">
          This is a meeting request. Our team will contact you to confirm the booking.
        </p>
        <p className={`contact-booking-feedback contact-booking-feedback-${submission.status}`} role="status" aria-live="polite">
          {submission.status === "error" ? submission.message : ""}
        </p>
      </form>

      <dialog
        ref={successDialogRef}
        className="contact-booking-success-dialog"
        aria-labelledby="contact-booking-success-title"
        aria-describedby="contact-booking-success-message"
        onClose={() => setSubmission({ status: "idle" })}
        onClick={(event) => {
          if (event.target === event.currentTarget) successDialogRef.current?.close();
        }}
      >
        <div className="contact-booking-success-card">
          <button
            type="button"
            className="contact-booking-success-close"
            aria-label="Close confirmation"
            onClick={() => successDialogRef.current?.close()}
          >
            <X size={19} aria-hidden="true" />
          </button>
          <span className="contact-booking-success-icon">
            <Check size={30} strokeWidth={2.5} aria-hidden="true" />
          </span>
          <span className="contact-booking-success-eyebrow">Request received</span>
          <h2 id="contact-booking-success-title">Meeting request sent!</h2>
          <p id="contact-booking-success-message">
            {submission.status === "sent" ? submission.message : ""}
          </p>
          <button
            type="button"
            className="contact-booking-success-button"
            onClick={() => successDialogRef.current?.close()}
          >
            Done
          </button>
        </div>
      </dialog>
    </>
  );
}
