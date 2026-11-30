import Image from "next/image";
import Link from "next/link";

import styles from "./Site.module.css";

export function Logo({ size = 30 }: { size?: number }) {
  return (
    <span className={styles.logo}>
      <Image src="/nostos-mark.png" width={Math.round(size * 1.185)} height={size} className={styles.logoMark} alt="" aria-hidden="true" priority />
      <span className={styles.logoWord}>Nostos</span>
    </span>
  );
}

export function SiteNav({ current }: { current?: "home" | "beta" }) {
  return (
    <header className={styles.nav}>
      <Link href="/" className={styles.brandLink} aria-label="Nostos home">
        <Logo />
      </Link>
      <nav className={styles.navLinks} aria-label="Main">
        <Link href="/#passport">The passport</Link>
        <Link href="/#collections">Collections</Link>
        <Link href="/#privacy">Privacy</Link>
      </nav>
      {current === "beta" ? (
        <span className={styles.navTag}>iPhone · Private beta</span>
      ) : (
        <Link href="/beta" className={styles.navButton}>
          Join the beta
        </Link>
      )}
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.footerTop}>
        <Logo size={26} />
        <p className={styles.footerLine}>A passport for the places you actually go.</p>
      </div>
      <nav className={styles.footerLinks} aria-label="Footer">
        <Link href="/beta">Beta</Link>
        <Link href="/privacy">Privacy</Link>
        <Link href="/terms">Terms</Link>
        <Link href="/support">Support</Link>
        <Link href="/delete-account">Delete account</Link>
      </nav>
      <p className={styles.footerSmall}>© {new Date().getFullYear()} Nostos. Made for iPhone.</p>
    </footer>
  );
}
