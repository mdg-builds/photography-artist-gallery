"use client";

import { startTransition, useActionState } from "react";
import type { SiteContentData } from "@/lib/types";
import { saveEvent, type EventFormState } from "@/app/admin/event/actions";

const pair = { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-4)" } as const;
const hint = { fontSize: 13, color: "var(--ink-muted)", marginBottom: "var(--space-3)" } as const;

export function EventForm({ content }: { content: SiteContentData }) {
  const [state, formAction, pending] = useActionState<EventFormState, FormData>(saveEvent, undefined);

  return (
    <form
      // onSubmit rather than action: React resets a form after its action
      // runs, which would wipe what was typed when validation fails.
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => formAction(data));
      }}
      style={{ display: "flex", flexDirection: "column", gap: "var(--space-8)", maxWidth: 760 }}
    >
      <section>
        <h2 style={{ fontSize: 18, marginBottom: "var(--space-3)" }}>Event</h2>
        <p style={hint}>Shown on its own page, opened by the “Visit the exhibition” button on the home page. Leave everything empty to hide it.</p>
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
          <div className="field">
            <label htmlFor="eventVenue">Venue name</label>
            <input id="eventVenue" name="eventVenue" className="input" defaultValue={content.eventVenue} />
          </div>
          <div className="field">
            <label htmlFor="eventAddress">Address (street, city, state, ZIP)</label>
            <input id="eventAddress" name="eventAddress" className="input" defaultValue={content.eventAddress} />
          </div>
          <div style={pair} className="admin-grid">
            <div className="field">
              <label htmlFor="eventWhenEn">Date (English)</label>
              <input id="eventWhenEn" name="eventWhenEn" className="input" defaultValue={content.eventWhenEn} />
            </div>
            <div className="field">
              <label htmlFor="eventWhenEs">Fecha (español)</label>
              <input id="eventWhenEs" name="eventWhenEs" className="input" defaultValue={content.eventWhenEs} />
            </div>
          </div>
          <div style={pair} className="admin-grid">
            <div className="field">
              <label htmlFor="eventHoursEn">Hours (English) — one line per day if they vary</label>
              <textarea id="eventHoursEn" name="eventHoursEn" className="input" rows={3} defaultValue={content.eventHoursEn} />
            </div>
            <div className="field">
              <label htmlFor="eventHoursEs">Horario (español) — una línea por día si varía</label>
              <textarea id="eventHoursEs" name="eventHoursEs" className="input" rows={3} defaultValue={content.eventHoursEs} />
            </div>
          </div>
        </div>
      </section>

      <section>
        <h2 style={{ fontSize: 18, marginBottom: "var(--space-3)" }}>Donations</h2>
        <p style={hint}>
          Paste the link to your donation page (Stripe, PayPal, Zeffy…). The Donate buttons appear once there is a link.
        </p>
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
          <div className="field">
            <label htmlFor="donateUrl">Donation page link</label>
            <input id="donateUrl" name="donateUrl" className="input" inputMode="url" placeholder="https://" defaultValue={content.donateUrl ?? ""} />
          </div>
          <div style={pair} className="admin-grid">
            <div className="field">
              <label htmlFor="donateTextEn">What donations are for (English)</label>
              <textarea id="donateTextEn" name="donateTextEn" className="input" rows={4} defaultValue={content.donateTextEn} />
            </div>
            <div className="field">
              <label htmlFor="donateTextEs">Para qué son las donaciones (español)</label>
              <textarea id="donateTextEs" name="donateTextEs" className="input" rows={4} defaultValue={content.donateTextEs} />
            </div>
          </div>
        </div>
      </section>

      {state && "error" in state && (
        <p role="alert" style={{ color: "var(--signal-active)", fontSize: 14 }}>{state.error}</p>
      )}
      {state && "ok" in state && (
        <p role="status" style={{ color: "var(--ink-muted)", fontSize: 14 }}>Saved.</p>
      )}

      <div>
        <button type="submit" className="btn btn-solid" disabled={pending}>
          {pending ? "Saving…" : "Save changes"}
        </button>
      </div>

      <style>{`
        @media (max-width: 640px) { .admin-grid { grid-template-columns: 1fr !important; } }
      `}</style>
    </form>
  );
}
