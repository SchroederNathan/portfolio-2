"use client";

import Image from "next/image";

export default function MedleySheet() {
  return (
    <article>
      <h2 id="app-sheet-title" className="mb-3 text-xl font-bold">
        Medley
      </h2>
      <div className="relative mb-4 aspect-video w-full overflow-hidden rounded-2xl">
        <Image src="/images/medley.jpg" alt="Medley project preview" fill className="object-cover" sizes="360px" />
      </div>
      <p className="rounded-xl border border-dashed border-foreground/20 bg-foreground/[0.03] p-4 text-sm text-muted">
        {/* TODO: Nathan — Medley description, stack, and link if shippable */}
        <strong className="text-foreground">TODO:</strong> What Medley is, status, and URL or repo link.
        An image exists at <code className="text-xs">/images/medley.jpg</code> but no copy in the repo yet.
      </p>
    </article>
  );
}