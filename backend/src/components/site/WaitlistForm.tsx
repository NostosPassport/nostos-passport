"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";

import styles from "./WaitlistForm.module.css";

type Source = "hero" | "footer" | "beta";
type Status = "idle" | "sending" | "success" | "already" | "invalid" | "error" | "limited";

const EMAIL_SHAPE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const STORAGE_KEY = "nostos.waitlist.v1";

const MESSAGES: Partial<Record<Status, string>> = {
  invalid: "That doesn't look like an email address. Check for a typo?",
  error: "We couldn't reach Nostos just now, so your email wasn't saved. Try again in a moment.",
  limited: "That's a lot of tries from here. Give it an hour, then try again.",
};

// The server never says whether an address was already on the list. This browser remembers only a hash of the
// addresses it sent, so someone who signs up twice on the same device gets a friendlier answer.
async function fingerprint(email: string): Promise<string> {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`nostos-waitlist:${email}`));
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, "0")).join("");
}

function rememberedHashes(): string[] {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === "string") : [];
  } catch {
    return [];
  }
}

function remember(hash: string) {
  try {
    const next = Array.from(new Set([...rememberedHashes(), hash])).slice(-10);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Private browsing or storage disabled: the friendlier repeat message just won't appear.
  }
}

function todayLabel() {
  return new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric" }).format(new Date()).toUpperCase();
}

export function BetaStamp({ pressed = true, date }: { pressed?: boolean; date?: string }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg className={`${styles.stamp} ${pressed ? styles.stampPressed : ""}`} viewBox="0 0 200 200" aria-hidden="true" focusable="false">
      <defs>
        <path id={`${uid}-ring`} d="M100,100 m-70,0 a70,70 0 1,1 140,0 a70,70 0 1,1 -140,0" />
        <filter id={`${uid}-ink`} x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" result="noise" />
          <feColorMatrix in="noise" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -0.85 1.32" result="speckle" />
          <feComposite in="SourceGraphic" in2="speckle" operator="in" />
        </filter>
      </defs>
      <g filter={`url(#${uid}-ink)`} fill="none" stroke="currentColor">
        <circle cx="100" cy="100" r="93" strokeWidth="3.2" />
        <circle cx="100" cy="100" r="86" strokeWidth="1" />
        <circle cx="100" cy="100" r="55" strokeWidth="1.4" />
        <text fill="currentColor" stroke="none" fontSize="12.5" className={styles.stampRing}>
          <textPath href={`#${uid}-ring`} startOffset="0" textLength="432" lengthAdjust="spacing">EARLY ACCESS · NOSTOS BETA · EARLY ACCESS · NOSTOS BETA ·</textPath>
        </text>
        <text x="100" y="92" textAnchor="middle" fill="currentColor" stroke="none" className={styles.stampWord}>On the</text>
        <text x="100" y="117" textAnchor="middle" fill="currentColor" stroke="none" className={styles.stampWord}>list</text>
        <text x="100" y="139" textAnchor="middle" fill="currentColor" stroke="none" fontSize="9" letterSpacing="1.6" className={styles.stampRing}>
          {date ?? "NOSTOS"}
        </text>
      </g>
    </svg>
  );
}

export function WaitlistForm({ source, label = "Join the waitlist", align = "start" }: { source: Source; label?: string; align?: "start" | "center" }) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [stampDate, setStampDate] = useState<string | undefined>(undefined);
  const inputId = useId();
  const messageId = useId();
  const doneRef = useRef<HTMLParagraphElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const honeypotRef = useRef<HTMLInputElement>(null);

  const done = status === "success" || status === "already";

  useEffect(() => {
    if (done) doneRef.current?.focus();
  }, [done]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;
    const normalized = email.trim().toLowerCase();
    if (!EMAIL_SHAPE.test(normalized) || normalized.length > 254) {
      setStatus("invalid");
      inputRef.current?.focus();
      return;
    }

    setStatus("sending");
    const hash = await fingerprint(normalized).catch(() => null);
    if (hash && rememberedHashes().includes(hash)) {
      setStampDate(todayLabel());
      setStatus("already");
      return;
    }

    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email: normalized, source, company: honeypotRef.current?.value ?? "" }),
      });
      if (res.status === 202 || res.ok) {
        if (hash) remember(hash);
        setStampDate(todayLabel());
        setStatus("success");
      } else if (res.status === 400) {
        setStatus("invalid");
        inputRef.current?.focus();
      } else if (res.status === 429) {
        setStatus("limited");
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  }

  function reset() {
    setEmail("");
    setStatus("idle");
    requestAnimationFrame(() => inputRef.current?.focus());
  }

  if (done) {
    return (
      <div className={`${styles.ticket} ${align === "center" ? styles.center : ""} ${status === "success" ? styles.ticketFresh : ""}`} data-state={status}>
        <div className={styles.ticketStamp}>
          <BetaStamp pressed date={stampDate} />
        </div>
        <div className={styles.ticketCopy}>
          <p ref={doneRef} tabIndex={-1} className={styles.ticketTitle} role="status">
            {status === "success" ? "You're on the list." : "You're already on the list."}
          </p>
          <p className={styles.ticketBody}>
            {status === "success"
              ? "We'll email you when the beta opens. That's the only email you'll get from us about it."
              : "Nothing else to do. We'll email you when the beta opens."}
          </p>
          <button type="button" className={styles.linkButton} onClick={reset}>
            Add a different email
          </button>
        </div>
      </div>
    );
  }

  const message = MESSAGES[status];
  const hasProblem = status === "invalid" || status === "error" || status === "limited";

  return (
    <form className={`${styles.form} ${align === "center" ? styles.center : ""}`} onSubmit={onSubmit} noValidate data-state={status}>
      <label htmlFor={inputId} className={styles.srOnly}>
        Email address
      </label>
      <div className={`${styles.slip} ${hasProblem ? styles.slipProblem : ""}`}>
        <input
          ref={inputRef}
          id={inputId}
          className={styles.input}
          type="email"
          name="email"
          inputMode="email"
          autoComplete="email"
          autoCapitalize="off"
          spellCheck={false}
          placeholder="you@example.com"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            if (status === "invalid" && EMAIL_SHAPE.test(event.target.value.trim())) setStatus("idle");
            else if (status === "error" || status === "limited") setStatus("idle");
          }}
          aria-invalid={status === "invalid" || undefined}
          aria-describedby={messageId}
          disabled={status === "sending"}
          required
        />
        <button type="submit" className={styles.button} aria-busy={status === "sending" || undefined} disabled={status === "sending"}>
          <span className={styles.buttonLabel}>{status === "sending" ? "Joining" : label}</span>
          {status === "sending" ? <span className={styles.spinner} aria-hidden="true" /> : <span className={styles.arrow} aria-hidden="true">→</span>}
        </button>
      </div>
      {/* Honeypot: hidden from people and assistive tech; bots that fill every field get a quiet fake success. */}
      <div className={styles.honeypot} aria-hidden="true">
        <label>
          Company
          <input ref={honeypotRef} type="text" name="company" tabIndex={-1} autoComplete="off" defaultValue="" />
        </label>
      </div>
      <p id={messageId} className={`${styles.note} ${hasProblem ? styles.noteProblem : ""}`} aria-live="polite">
        {message ?? "iPhone only. One email when the beta opens, nothing else."}
      </p>
    </form>
  );
}
