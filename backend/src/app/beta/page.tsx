import type { Metadata } from "next";
import Link from "next/link";

import { SUPPORT_EMAIL } from "@/components/legal/LegalPage";
import { Passport } from "@/components/site/Passport";
import { SiteFooter, SiteNav } from "@/components/site/SiteChrome";
import { BetaStamp, WaitlistForm } from "@/components/site/WaitlistForm";
import styles from "./Beta.module.css";

export const metadata: Metadata = {
  title: "Nostos beta | Start your passport early",
  description: "Join the waitlist for the Nostos beta on iPhone. One email when it opens, nothing else.",
  alternates: { canonical: "/beta" },
};

const GETS = [
  { n: "01", title: "The app, early", body: "Nostos on your iPhone before it's out in the world. Start stamping the places you go now, while they're fresh." },
  { n: "02", title: "A hand in how it turns out", body: "Tell us what feels right and what doesn't. The beta is where we find out." },
  { n: "03", title: "The real thing, not a demo", body: "Private from the first stamp. No feed, no likes, no followers. Just your passport." },
];

const FAQ = [
  {
    q: "When does the beta open?",
    a: <>We don&apos;t have a date to share yet. When it opens, we&apos;ll email everyone on the list. We won&apos;t email you before then.</>,
  },
  {
    q: "Is it iPhone only?",
    a: <>Yes. Nostos is made for iPhone, and so is the beta. There&apos;s no Android version.</>,
  },
  {
    q: "Is it free?",
    a: <>Yes. Joining the waitlist and the beta costs nothing.</>,
  },
  {
    q: "What happens to my email?",
    a: (
      <>
        We keep it only to tell you about the beta. It isn&apos;t used for anything else. To be taken off the list, write to{" "}
        <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a> and we&apos;ll remove it. The details are in our <Link href="/privacy">privacy policy</Link>.
      </>
    ),
  },
  {
    q: "Do I need an account to join?",
    a: <>No. The waitlist is just your email. You&apos;ll make your account in the app once the beta opens.</>,
  },
];

export default function BetaPage() {
  return (
    <div className={styles.site}>
      <a href="#main" className={styles.skip}>
        Skip to content
      </a>
      <SiteNav current="beta" />
      <main id="main">
        <section className={styles.hero} aria-labelledby="beta-title">
          <div className={styles.copy}>
            <p className={styles.kicker}>
              <span className={styles.dot} aria-hidden="true" /> Private beta for iPhone
            </p>
            <h1 id="beta-title" className={styles.title}>
              Start your passport <em>early.</em>
            </h1>
            <p className={styles.lede}>
              The Nostos beta is for people who already remember a city by where they ate, and keep going back to the same booth.
            </p>
            <div className={styles.form}>
              <WaitlistForm source="beta" />
            </div>
          </div>
          <div className={styles.art}>
            <Passport
              variant="hero"
              tucked={
                <span className={styles.tuckedStamp}>
                  <BetaStamp />
                </span>
              }
            />
          </div>
        </section>

        <section className={styles.gets} aria-labelledby="gets-title">
          <p className={styles.sectionKicker}>What testers get</p>
          <h2 id="gets-title" className={styles.sectionTitle}>
            A few pages <em>before everyone else.</em>
          </h2>
          <ol className={styles.getsList}>
            {GETS.map((item) => (
              <li key={item.n}>
                <span className={styles.n}>{item.n}</span>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className={styles.faq} aria-labelledby="faq-title">
          <div>
            <p className={styles.sectionKicker}>Questions</p>
            <h2 id="faq-title" className={styles.sectionTitle}>
              The short <em>answers.</em>
            </h2>
          </div>
          <div className={styles.faqList}>
            {FAQ.map((item, index) => (
              <details key={item.q} className={styles.faqItem} open={index === 0}>
                <summary>
                  <span>{item.q}</span>
                  <span className={styles.plus} aria-hidden="true" />
                </summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className={styles.back}>
          <Link href="/#passport" className={styles.backLink}>
            <span aria-hidden="true">←</span> See how the passport works
          </Link>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
