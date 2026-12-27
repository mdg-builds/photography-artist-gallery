"use client";

import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import type { Sponsor } from "@/lib/types";
import { saveSponsor, deleteSponsor, reorderSponsor, type SponsorFormState } from "@/app/admin/sponsors/actions";
import { MAX_UPLOAD_BYTES, MAX_UPLOAD_MB } from "@/lib/upload-limits";
import { tryDirectUpload } from "@/lib/client-upload";

export function SponsorManager({ sponsors }: { sponsors: Sponsor[] }) {
  const [editing, setEditing] = useState<Sponsor | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [directUrl, setDirectUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [state, formAction, pending] = useActionState<SponsorFormState, FormData>(saveSponsor, undefined);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state && "ok" in state && state.ok) {
      setEditing(null);
      setPreview(null);
      setFileError(null);
      setDirectUrl(null);
      formRef.current?.reset();
    }
  }, [state]);

  function startEdit(sponsor: Sponsor) {
    setEditing(sponsor);
    setPreview(sponsor.logoUrl);
    setFileError(null);
    setDirectUrl(null);
  }

  function cancelEdit() {
    setEditing(null);
    setPreview(null);
    setFileError(null);
    setDirectUrl(null);
    formRef.current?.reset();
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-10)" }}>
      <section>
        <h2 style={{ fontSize: 20, marginBottom: "var(--space-4)" }}>{editing ? "Edit sponsor" : "Add a sponsor"}</h2>
        <form
          ref={formRef}
          // onSubmit rather than action: React resets a form after its action
          // runs, which would wipe what was typed when validation fails.
          onSubmit={(e) => {
            e.preventDefault();
            const data = new FormData(e.currentTarget);
            startTransition(() => formAction(data));
          }}
          key={editing?.id ?? "new"}
          style={{ border: "1px solid var(--divider)", padding: "var(--space-5)", display: "flex", flexDirection: "column", gap: "var(--space-4)", maxWidth: 720 }}
        >
          {editing && <input type="hidden" name="id" value={editing.id} />}

          <div className="field">
            <label htmlFor="name">Name</label>
            <input id="name" name="name" className="input" defaultValue={editing?.name} required />
          </div>

          <div className="field">
            <label htmlFor="linkUrl">Website (optional)</label>
            <input id="linkUrl" name="linkUrl" className="input" inputMode="url" placeholder="https://" defaultValue={editing?.linkUrl ?? ""} />
          </div>

          <input type="hidden" name="imageUrl" value={directUrl ?? ""} />

          <div className="field">
            <label htmlFor="image">Logo (PNG, JPG or WebP) {editing ? "— leave empty to keep the current one" : ""}</label>
            <input
              id="image"
              name="image"
              type="file"
              accept="image/png,image/jpeg,image/webp,image/avif,image/gif"
              className="input"
              onChange={async (e) => {
                const input = e.target;
                const file = input.files?.[0];
                if (!file) return;
                if (file.size > MAX_UPLOAD_BYTES) {
                  setFileError(`That logo is too large (${(file.size / 1024 / 1024).toFixed(1)}MB). Please use one under ${MAX_UPLOAD_MB}MB.`);
                  input.value = "";
                  return;
                }
                setFileError(null);
                setDirectUrl(null);
                setPreview(URL.createObjectURL(file));
                setUploading(true);
                const url = await tryDirectUpload(file, "sponsors", { keepOriginal: true });
                setUploading(false);
                setDirectUrl(url);
                if (url) input.value = "";
              }}
            />
          </div>

          {fileError && (
            <p role="alert" style={{ color: "var(--signal-active)", fontSize: 14 }}>{fileError}</p>
          )}

          {preview && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="" style={{ width: 200, height: 110, padding: 8, objectFit: "contain", background: "var(--surface)" }} />
          )}

          {state && "error" in state && (
            <p role="alert" style={{ color: "var(--signal-active)", fontSize: 14 }}>{state.error}</p>
          )}

          {state && "ok" in state && !editing && !pending && (
            <p role="status" style={{ color: "var(--ink-muted)", fontSize: 14 }}>Saved. The sponsor is live on the home page.</p>
          )}

          <div style={{ display: "flex", gap: "var(--space-3)" }}>
            <button type="submit" className="btn btn-solid" disabled={pending || uploading}>
              {uploading ? "Uploading logo…" : pending ? "Saving…" : editing ? "Save changes" : "Add sponsor"}
            </button>
            {editing && (
              <button type="button" className="btn" onClick={cancelEdit}>Cancel</button>
            )}
          </div>
        </form>
      </section>

      <section>
        <h2 style={{ fontSize: 20, marginBottom: "var(--space-4)" }}>Sponsors ({sponsors.length})</h2>
        {sponsors.length === 0 ? (
          <p style={{ color: "var(--ink-muted)" }}>No sponsors yet.</p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
            {sponsors.map((sponsor, i) => (
              <div key={sponsor.id} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "var(--space-3) var(--space-4)", borderBottom: "1px solid var(--divider)", paddingBottom: "var(--space-3)" }}>
                <div style={{ width: 88, height: 56, flex: "none", padding: 6, background: "var(--surface)" }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={sponsor.logoUrl} alt="" style={{ width: "100%", height: "100%", objectFit: "contain" }} />
                </div>
                <div style={{ flex: "1 1 180px", minWidth: 0 }}>
                  <div style={{ fontWeight: 700 }}>{sponsor.name}</div>
                  {sponsor.linkUrl && <div className="mono" style={{ fontSize: 12, color: "var(--ink-muted)", overflowWrap: "anywhere" }}>{sponsor.linkUrl}</div>}
                </div>
                <div style={{ display: "flex", gap: 4 }}>
                  <form action={reorderSponsor.bind(null, sponsor.id, "up")}>
                    <button type="submit" className="btn btn-sm" disabled={i === 0} title="Move up">↑</button>
                  </form>
                  <form action={reorderSponsor.bind(null, sponsor.id, "down")}>
                    <button type="submit" className="btn btn-sm" disabled={i === sponsors.length - 1} title="Move down">↓</button>
                  </form>
                </div>
                <button type="button" className="btn btn-sm" onClick={() => startEdit(sponsor)}>Edit</button>
                <form
                  action={deleteSponsor.bind(null, sponsor.id)}
                  onSubmit={(e) => {
                    if (!confirm(`Remove "${sponsor.name}"?`)) e.preventDefault();
                  }}
                >
                  <button type="submit" className="btn btn-sm">Delete</button>
                </form>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
