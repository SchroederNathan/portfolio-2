"use client";

export default function AboutSheet() {
  return (
    <article>
      <h2 id="app-sheet-title" className="mb-3 text-xl font-bold" style={{ fontFamily: "Exposure-40" }}>
        Hey, I&apos;m Nate
      </h2>
      <p className="mb-2 text-sm text-muted">Developer Success Engineer · Expo · London, ON</p>
      <div className="space-y-4 text-base leading-relaxed text-muted">
        <p>
          Mobile apps should feel{" "}
          <span className="italic text-foreground" style={{ fontFamily: "Exposure-30" }}>
            unique
          </span>
          . Too many blend together, especially in the age of AI. That&apos;s why I love making custom
          interactions and{" "}
          <span className="italic text-foreground" style={{ fontFamily: "Exposure-30" }}>
            experiences
          </span>{" "}
          that give an app its own personality.
        </p>
        <p>
          At Expo I help developers ship with React Native, Expo, and EAS — SDK work, DevRel content,
          iOS widgets, Live Activities, Expo UI, and the polish that makes apps feel native.
        </p>
        <p>
          {/* TODO: Nathan — add 2–3 sentences on how you got here (college → Red Piston → Expo) in your own voice */}
          <strong className="text-foreground">TODO:</strong> Short origin story — St. Clair College mobile
          program, Red Piston, joining Expo. Replace this paragraph with your version.
        </p>
        <p>
          {/* TODO: Nathan — anything personal you want on the About app (hobbies, Toronto, etc.) */}
          <strong className="text-foreground">TODO:</strong> Optional personal details you&apos;re comfortable
          sharing publicly.
        </p>
      </div>
    </article>
  );
}