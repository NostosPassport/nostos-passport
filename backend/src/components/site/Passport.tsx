import type { ReactNode } from "react";

import styles from "./Passport.module.css";

/**
 * A passport drawn in HTML and CSS: a navy cover hinged on the left over a cream page.
 * `hero` stays closed and lifts a little on hover. `scene` opens and takes stamps as the page scrolls,
 * driven by the `--passport-open` view timeline that the surrounding section defines. `reader` is the single open
 * page on its navy board, the way the app's reader shows it.
 */
export function Passport({ variant, stamps = [], tucked }: { variant: "hero" | "scene" | "reader"; stamps?: ReactNode[]; tucked?: ReactNode }) {
  return (
    <div className={`${styles.book} ${styles[variant]}`}>
      {tucked ? <div className={styles.tucked}>{tucked}</div> : null}
      <div className={styles.page}>
        <span className={styles.guilloche} aria-hidden="true" />
        <span className={styles.pageFrame} aria-hidden="true" />
        {stamps.map((stamp, index) => (
          <div key={index} className={`${styles.slot} ${styles[`slot${index + 1}`]}`}>
            {stamp}
          </div>
        ))}
        <span className={styles.folio} aria-hidden="true">
          8
        </span>
      </div>
      <div className={styles.cover} aria-hidden="true">
        <div className={styles.coverFront}>
          <span className={styles.coverRule} />
          <span className={styles.coverMark} />
          <span className={styles.coverWord}>Nostos</span>
          <span className={styles.coverSub}>Passport</span>
          <span className={styles.coverChip} />
        </div>
        <div className={styles.coverBack}>
          <span className={styles.endpaper} />
          <span className={styles.belongs}>This passport belongs to</span>
          <span className={styles.belongsLine} />
          <span className={styles.belongsName}>the places you go</span>
        </div>
      </div>
    </div>
  );
}
