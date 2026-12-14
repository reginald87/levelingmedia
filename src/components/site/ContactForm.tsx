"use client";

import { useActionState } from "react";
import { submitContact, type ContactState } from "@/lib/actions";
import { ENQUIRY_TYPES, type EnquiryTypeValue } from "@/lib/studio";

const initialState: ContactState = { status: "idle", message: "" };

export function ContactForm({
  defaultType = "GENERAL",
}: {
  defaultType?: EnquiryTypeValue;
}) {
  const [state, formAction, pending] = useActionState(
    submitContact,
    initialState,
  );

  return (
    <form action={formAction} className="contact-form">
      <div className="contact-form-row">
        <div className="form-field">
          <label htmlFor="contact-name">Name</label>
          <input id="contact-name" name="name" type="text" required autoComplete="name" />
        </div>
        <div className="form-field">
          <label htmlFor="contact-email">Email</label>
          <input
            id="contact-email"
            name="email"
            type="email"
            required
            autoComplete="email"
          />
        </div>
      </div>
      <div className="form-field">
        <label htmlFor="contact-type">Enquiry type</label>
        <select id="contact-type" name="enquiryType" defaultValue={defaultType}>
          {ENQUIRY_TYPES.map((type) => (
            <option key={type.value} value={type.value}>
              {type.label}
            </option>
          ))}
        </select>
      </div>
      <div className="form-field">
        <label htmlFor="contact-subject">Subject</label>
        <input id="contact-subject" name="subject" type="text" />
      </div>
      <div className="form-field">
        <label htmlFor="contact-message">Message</label>
        <textarea id="contact-message" name="message" rows={6} required />
      </div>

      <div className="contact-honeypot" aria-hidden="true">
        <label htmlFor="contact-company">Company</label>
        <input
          id="contact-company"
          name="company"
          type="text"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      <div className="contact-form-foot">
        <button className="button button-gold" type="submit" disabled={pending}>
          {pending ? "Sending\u2026" : "Send enquiry"} <span>{"\u2197"}</span>
        </button>
        {state.status !== "idle" ? (
          <p className={`form-note ${state.status}`} role="status">
            {state.message}
          </p>
        ) : (
          <p className="form-note">
            Your enquiry is stored securely in the studio CMS. By submitting, you agree to be contacted about this enquiry and accept the{" "}
            <a href="/privacy">Privacy Policy</a>.
          </p>
        )}
      </div>
    </form>
  );
}
