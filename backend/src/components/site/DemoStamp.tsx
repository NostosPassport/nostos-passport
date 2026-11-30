import Image from "next/image";

import type { CategoryStampArtwork } from "@/lib/category-stamp-artwork";
import { STAMP_GEOMETRY } from "@/lib/category-stamp-design";
import { CategoryStampSvg } from "@/app/c/[token]/CategoryStampSvg";
import styles from "./DemoStamp.module.css";

export type DemoStampData = {
  name: string;
  locality: string;
  visitedAt: string;
  timeZone: string;
  artwork: CategoryStampArtwork;
  photo?: string;
};

/**
 * A marketing stamp: the real stamp renderer, with an illustrative photo laid into the stamp's own photo window.
 * The photo is positioned from the same geometry the renderer uses (with its 2-unit bleed), so it lines up at any size.
 */
export function DemoStamp({ stamp, seed, sizes = "160px" }: { stamp: DemoStampData; seed: string; sizes?: string }) {
  const template = stamp.artwork.kind === "bar" ? "bar" : stamp.artwork.kind === "hotel" ? "hotel" : "restaurant";
  const geo = STAMP_GEOMETRY[template];
  return (
    <span className={styles.frame}>
      <span className={styles.box} style={{ aspectRatio: `${geo.w} / ${geo.h}`, ["--ratio" as string]: String(geo.w / geo.h) }}>
        <CategoryStampSvg
          artwork={stamp.artwork}
          name={stamp.name}
          locality={stamp.locality}
          visitedAt={stamp.visitedAt}
          timeZone={stamp.timeZone}
          seed={seed}
        />
        {stamp.photo ? (
          <span
            className={`${styles.photo} ${template === "bar" ? styles.round : ""}`}
            style={{ left: `${((geo.photo.x - 2) / geo.w) * 100}%`, top: `${((geo.photo.y - 2) / geo.h) * 100}%`, width: `${((geo.photo.s + 4) / geo.w) * 100}%` }}
          >
            <Image src={stamp.photo} alt="" fill sizes={sizes} className={styles.img} />
          </span>
        ) : null}
      </span>
    </span>
  );
}
