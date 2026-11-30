import Link from "next/link";

import { Passport } from "@/components/site/Passport";
import { SiteFooter, SiteNav } from "@/components/site/SiteChrome";
import { WaitlistForm } from "@/components/site/WaitlistForm";
import { DemoStamp, type DemoStampData } from "@/components/site/DemoStamp";
import type { CategoryStampArtwork } from "@/lib/category-stamp-artwork";
import styles from "./LandingPage.module.css";

const art = (kind: CategoryStampArtwork["kind"], cuisine: string, label: string, color: string, icon: CategoryStampArtwork["icon"]): CategoryStampArtwork => ({
  version: "category-ink/1",
  kind,
  cuisine,
  label,
  color,
  icon,
});

// Invented places with illustrative photos, drawn by the same stamp renderer the app and shared collection pages use.
const STAMPS = {
  lume: { name: "Osteria Lume", locality: "Florence", visitedAt: "2026-05-14T19:30:00.000Z", timeZone: "Europe/Rome", artwork: art("restaurant", "italian", "ITALIAN", "#143B2B", "pasta") },
  scalini: { name: "Bar Scalini", locality: "Rome", visitedAt: "2026-06-02T19:10:00.000Z", timeZone: "Europe/Rome", artwork: art("bar", "bar", "BAR · CLUB", "#7C1030", "glass") },
  booth: { name: "The Corner Booth", locality: "Manhattan", visitedAt: "2026-02-14T01:15:00.000Z", timeZone: "America/New_York", artwork: art("restaurant", "american", "AMERICAN", "#526472", "burger") },
  fiume: { name: "Casa sul Fiume", locality: "Florence", visitedAt: "2026-05-13T16:00:00.000Z", timeZone: "Europe/Rome", artwork: art("hotel", "hotel", "HOTEL", "#5B2A22", "key") },
  matin: { name: "Le Petit Matin", locality: "Paris", visitedAt: "2026-03-08T08:40:00.000Z", timeZone: "Europe/Paris", artwork: art("restaurant", "french", "FRENCH", "#385478", "croissant") },
  tanuki: { name: "Kissa Tanuki", locality: "Kyoto", visitedAt: "2026-04-04T03:00:00.000Z", timeZone: "Asia/Tokyo", artwork: art("restaurant", "cafe", "CAFÉ", "#765D4B", "bowl") },
  sol: { name: "Taberna Sol", locality: "Seville", visitedAt: "2026-09-19T20:45:00.000Z", timeZone: "Europe/Madrid", artwork: art("restaurant", "spanish", "SPANISH", "#95523C", "tapas") },
  owl: { name: "Night Owl", locality: "Shoreditch", visitedAt: "2026-10-03T23:40:00.000Z", timeZone: "Europe/London", artwork: art("bar", "nightclub", "NIGHTCLUB", "#7C1030", "music") },
  rosa: { name: "Panadería Rosa", locality: "Mexico City", visitedAt: "2026-08-11T15:15:00.000Z", timeZone: "America/Mexico_City", artwork: art("restaurant", "bakery", "BAKERY", "#97754C", "bread") },
  cedar: { name: "Cedar & Salt", locality: "Brooklyn", visitedAt: "2026-07-22T00:30:00.000Z", timeZone: "America/New_York", artwork: art("restaurant", "lebanese", "LEBANESE", "#53704E", "mezze") },
  harbour: { name: "Harbour Room", locality: "Sydney", visitedAt: "2026-01-10T10:20:00.000Z", timeZone: "Australia/Sydney", artwork: art("bar", "bar", "BAR · CLUB", "#7C1030", "glass") },
  lindqvist: { name: "Hotel Lindqvist", locality: "Copenhagen", visitedAt: "2026-04-25T07:30:00.000Z", timeZone: "Europe/Copenhagen", artwork: art("hotel", "hotel", "HOTEL", "#5B2A22", "key") },
  nino: { name: "Da Nino", locality: "Naples", visitedAt: "2026-07-02T19:00:00.000Z", timeZone: "Europe/Rome", artwork: art("restaurant", "pizza", "PIZZA", "#AF4B39", "pizza") },
  kaze: { name: "Menya Kaze", locality: "Tokyo", visitedAt: "2026-04-07T12:15:00.000Z", timeZone: "Asia/Tokyo", artwork: art("restaurant", "japanese", "JAPANESE", "#396D78", "noodles") },
  shed: { name: "The Oyster Shed", locality: "Cape Cod", visitedAt: "2026-08-23T18:00:00.000Z", timeZone: "America/New_York", artwork: art("restaurant", "seafood", "SEAFOOD", "#42728F", "fish") },
  crown: { name: "The Crown", locality: "Edinburgh", visitedAt: "2026-11-02T17:30:00.000Z", timeZone: "Europe/London", artwork: art("bar", "bar", "BAR · CLUB", "#613248", "glass") },
  azul: { name: "Casa Azul", locality: "Mallorca", visitedAt: "2026-09-02T07:45:00.000Z", timeZone: "Europe/Madrid", artwork: art("restaurant", "cafe", "CAFÉ", "#765D4B", "bowl") },
} satisfies Record<string, Omit<DemoStampData, "photo">>;

type StampKey = keyof typeof STAMPS;

function Stamp({ id, sizes }: { id: StampKey; sizes?: string }) {
  return <DemoStamp stamp={{ ...STAMPS[id], photo: `/landing/${id}.jpg` }} seed={`landing-${id}`} sizes={sizes} />;
}

const MOMENTS: { stamp: StampKey; place: string; line: string }[] = [
  { stamp: "lume", place: "Florence, May", line: "The second night, when the rain kept everyone at the table until midnight." },
  { stamp: "scalini", place: "Rome, June", line: "Two glasses of white on the steps outside, the first warm night of the year." },
  { stamp: "booth", place: "New York, February", line: "The booth where your first date ran three hours long. You go back every year." },
];

const GALLERY: StampKey[] = ["matin", "nino", "owl", "lindqvist", "kaze", "sol", "harbour", "rosa", "shed", "tanuki", "crown", "fiume", "azul", "cedar"];

const ANATOMY = [
  { n: "01", title: "Up to six photos", body: "The table, the view, whoever was across from you." },
  { n: "02", title: "A line or two", body: "What you ordered. The thing someone said that you still quote." },
  { n: "03", title: "The song", body: "Whatever was playing on the walk home." },
  { n: "04", title: "A seal, if you were there", body: "Stamp it on the night and your phone can confirm the visit. Location is optional; without it, the stamp simply isn't sealed." },
];

const COLLECTIONS = [
  { title: "Italy, June", count: "11 stamps", tone: "navy" },
  { title: "Date nights", count: "7 stamps", tone: "green" },
  { title: "Sunday mornings", count: "14 stamps", tone: "wine" },
] as const;

const PRIVACY = [
  "No feed, no likes, no followers.",
  "Your main passport can't be shared. There's no button for it.",
  "A collection is shared only by a link you make, and the link stops working the moment you turn it off.",
  "Location is optional. We keep whether a visit was confirmed, not where your phone was.",
];

export default function Home() {
  return (
    <div className={styles.site}>
      <a href="#main" className={styles.skip}>
        Skip to content
      </a>
      <SiteNav current="home" />

      <main id="main">
        {/* ---------------------------------------------------------------- Hero */}
        <section className={styles.hero} aria-labelledby="hero-title">
          <div className={styles.heroCopy}>
            <p className={styles.kicker}>
              <span className={styles.kickerDot} aria-hidden="true" /> Private beta for iPhone
            </p>
            <h1 id="hero-title" className={styles.heroTitle}>
              Your life,
              <br />
              <em>in places.</em>
            </h1>
            <p className={styles.heroLede}>
              Nostos is a passport for the restaurants, bars and hotels you actually go to. Every visit becomes a stamp.
            </p>
            <div className={styles.heroForm}>
              <WaitlistForm source="hero" />
            </div>
            <a href="#passport" className={styles.quietLink}>
              See how it works <span aria-hidden="true">↓</span>
            </a>
          </div>
          <div className={styles.heroArt}>
            <Passport variant="hero" tucked={<Stamp id="scalini" sizes="120px" />} />
          </div>
        </section>

        {/* ---------------------------------------------------------------- I. The passport */}
        <section id="passport" className={styles.openScene} aria-labelledby="passport-title">
          <div className={styles.sticky}>
            <div className={styles.sceneCopy}>
              <p className={styles.sectionKicker}>I. The passport</p>
              <h2 id="passport-title" className={styles.sceneTitle}>
                Every place leaves <em>a mark.</em>
              </h2>
              <p className={styles.sceneLede}>
                Stamp a place while you&apos;re there, or add one from the past year. The pages fill in the order you lived them.
              </p>
              <ol className={styles.moments}>
                {MOMENTS.map((moment, index) => (
                  <li key={moment.stamp} className={`${styles.moment} ${styles[`moment${index + 1}`]}`}>
                    <span className={styles.momentPlace}>{moment.place}</span>
                    <span className={styles.momentLine}>{moment.line}</span>
                  </li>
                ))}
              </ol>
            </div>
            <div className={styles.sceneStage}>
              <Passport variant="scene" stamps={MOMENTS.map((moment) => <Stamp key={moment.stamp} id={moment.stamp} />)} />
            </div>
          </div>
        </section>

        {/* ---------------------------------------------------------------- II. Anatomy of a stamp */}
        <section className={styles.anatomy} aria-labelledby="anatomy-title">
          <div className={styles.anatomyHead}>
            <p className={styles.sectionKicker}>II. A stamp</p>
            <h2 id="anatomy-title" className={styles.sectionTitle}>
              One stamp holds <em>the whole night.</em>
            </h2>
          </div>
          <div className={styles.anatomyBody}>
            <figure className={styles.anatomyFigure}>
              <div className={styles.anatomyStamp}>
                <Stamp id="sol" sizes="(max-width: 900px) 40vw, 240px" />
              </div>
              <figcaption className={styles.caption}>Taberna Sol, Seville. A restaurant stamp, drawn the way the app draws it.</figcaption>
            </figure>
            <ol className={styles.anatomyList}>
              {ANATOMY.map((item) => (
                <li key={item.n} className={styles.anatomyItem}>
                  <span className={styles.anatomyN}>{item.n}</span>
                  <div>
                    <h3>{item.title}</h3>
                    <p>{item.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ---------------------------------------------------------------- III. The gallery */}
        <section className={styles.gallery} aria-labelledby="gallery-title">
          <div className={styles.galleryHead}>
            <p className={styles.sectionKicker}>III. The gallery</p>
            <h2 id="gallery-title" className={styles.sectionTitle}>
              Every stamp, <em>one scroll.</em>
            </h2>
            <p className={styles.sectionLede}>
              The passport is for turning slowly. The gallery is for finding that bar in Rome in two seconds.
            </p>
          </div>
          <div className={styles.stripWindow}>
            <ul className={styles.strip} aria-label="Stamps in the gallery">
              {GALLERY.map((id) => (
                <li key={id} className={styles.stripItem}>
                  <div className={styles.stripStamp}>
                    <Stamp id={id} />
                  </div>
                  <span className={styles.stripLabel}>{STAMPS[id].locality}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ---------------------------------------------------------------- IV. Collections */}
        <section id="collections" className={styles.collections} aria-labelledby="collections-title">
          <div className={styles.collectionsCopy}>
            <p className={styles.sectionKicker}>IV. Collections</p>
            <h2 id="collections-title" className={styles.sectionTitle}>
              Small books inside <em>the big one.</em>
            </h2>
            <p className={styles.sectionLede}>
              Pull a trip, a ritual or a person out of your passport and into its own little book. Lay the stamps out by hand, the way you would on a
              table.
            </p>
            <p className={styles.sectionLede}>Keep it to yourself, or send a read-only link and turn it off whenever you like.</p>
            <p className={styles.linkSlip}>
              <span>nostospassport.com/c/…</span>
              <span aria-hidden="true">·</span>
              <span>read-only</span>
            </p>
          </div>
          <div className={styles.shelf} aria-hidden="true">
            {COLLECTIONS.map((collection, index) => (
              <div key={collection.title} className={`${styles.miniBook} ${styles[collection.tone]} ${styles[`fan${index + 1}`]}`}>
                <span className={styles.miniRule} />
                <span className={styles.miniLabel}>Collection</span>
                <span className={styles.miniTitle}>{collection.title}</span>
                <span className={styles.miniCount}>{collection.count}</span>
              </div>
            ))}
          </div>
        </section>

        {/* ---------------------------------------------------------------- V. Privacy */}
        <section id="privacy" className={styles.privacy} aria-labelledby="privacy-title">
          <div className={styles.privacyInner}>
            <div>
              <p className={styles.privacyKicker}>V. Privacy</p>
              <h2 id="privacy-title" className={styles.privacyTitle}>
                Your passport
                <br />
                stays <em>yours.</em>
              </h2>
            </div>
            <ol className={styles.privacyList}>
              {PRIVACY.map((line, index) => (
                <li key={line}>
                  <span className={styles.privacyN}>{String(index + 1).padStart(2, "0")}</span>
                  <span>{line}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ---------------------------------------------------------------- Made for iPhone */}
        <section className={styles.iphone} aria-labelledby="iphone-title">
          <div className={styles.phone} aria-hidden="true">
            <span className={styles.phoneIsland} />
            <div className={styles.phoneScreen}>
              <span className={styles.phoneClose}>×</span>
              <div className={styles.phoneBook}>
                <Passport variant="reader" stamps={[<Stamp key="m" id="matin" sizes="60px" />, <Stamp key="o" id="owl" sizes="60px" />, <Stamp key="c" id="cedar" sizes="60px" />]} />
              </div>
              <span className={styles.phoneCounter}>2 / 2</span>
            </div>
          </div>
          <div className={styles.iphoneCopy}>
            <p className={styles.sectionKicker}>Made for iPhone</p>
            <h2 id="iphone-title" className={styles.sectionTitle}>
              Made for the phone <em>already on the table.</em>
            </h2>
            <p className={styles.sectionLede}>
              Take the photo with the camera you already use, or pick one from your library later. Turn the pages with your thumb. Nostos is iPhone
              only, for now.
            </p>
          </div>
        </section>

        {/* ---------------------------------------------------------------- Join */}
        <section id="join" className={styles.join} aria-labelledby="join-title">
          <p className={styles.sectionKicker}>Early access</p>
          <h2 id="join-title" className={styles.joinTitle}>
            Go somewhere
            <br />
            <em>worth remembering.</em>
          </h2>
          <p className={styles.joinLede}>Nostos is in private beta. Leave your email and we&apos;ll write to you when it opens.</p>
          <WaitlistForm source="footer" align="center" />
          <Link href="/beta" className={styles.quietLink}>
            What beta testers get <span aria-hidden="true">→</span>
          </Link>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
