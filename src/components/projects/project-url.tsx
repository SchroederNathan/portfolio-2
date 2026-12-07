import { ArrowUpRightIcon } from "../ui/svg-icons";

export function ProjectUrl({ url }: { url: string }) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="group inline-flex items-center gap-2 text-sm text-muted hover:text-foreground transition-colors duration-200 mb-8"
    >
      <span>{url.replace(/^https?:\/\//, "")}</span>
      <span className="-mb-2 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform duration-200 ease-out">
        <ArrowUpRightIcon size={14} />
      </span>
    </a>
  );
}
