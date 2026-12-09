"use client";

import MusicCard from "@/components/music-card";

export default function MusicSheet() {
  return (
    <article>
      <h2 id="app-sheet-title" className="sr-only">
        Music
      </h2>
      <MusicCard spotifyTopTrack />
    </article>
  );
}