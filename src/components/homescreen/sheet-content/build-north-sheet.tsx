"use client";

export default function BuildNorthSheet() {
  return (
    <article>
      <h2 id="app-sheet-title" className="mb-3 text-xl font-bold">
        Build North
      </h2>
      <p className="mb-4 text-muted">
        Community for builders in the Toronto area — meetups, demos, and shipping together.
      </p>
      <div className="space-y-3 rounded-xl border border-dashed border-foreground/20 bg-foreground/[0.03] p-4 text-sm text-muted">
        {/* TODO: Nathan — Build North description, schedule, link to signup / Luma / Discord */}
        <p>
          <strong className="text-foreground">TODO:</strong> What Build North is, your role as
          organizer, how people join, and links to the next event.
        </p>
        <p>
          <strong className="text-foreground">TODO:</strong> Next meetup date, venue, and RSVP URL.
        </p>
      </div>
    </article>
  );
}