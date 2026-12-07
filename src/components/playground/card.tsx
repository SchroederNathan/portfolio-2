import { PlaygroundItem } from "@/data/playground";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRightIcon } from "../ui/svg-icons";

interface PlaygroundCardProps {
  item: PlaygroundItem;
}

const PlaygroundCard = ({ item }: PlaygroundCardProps) => {
  return (
    <Link
      href={`/playground/${item.slug}`}
      data-card=""
      className="group relative flex flex-col w-[320px] shrink-0 transition-opacity duration-200 ease-out"
    >
      {/* Card background with hover effect */}
      <div className="pointer-events-none absolute -inset-x-4 -inset-y-4 z-0 hidden rounded-xl lg:-inset-x-6 lg:block bg-foreground/5 shadow-[inset_0_1px_0.25px_0.25px_rgba(255,255,255,0.1),0_10px_8px_rgba(0,0,0,0.04),0_4px_3px_rgba(0,0,0,0.1)] scale-[0.98] opacity-0 group-hover:scale-100 group-hover:opacity-100 transition-[transform,opacity] duration-200 ease-out" />

      {/* Content container */}
      <div className="relative z-10 flex flex-col">
        {/* Title and description */}
        <div className="mb-4">
          <p className="text-lg text-foreground flex items-center mb-2">
            {item.title}
            <span className="-mb-4 ms-2 text-muted group-hover:text-foreground group-hover:translate-x-1 group-hover:-translate-y-1 transition-[transform,color] duration-200 ease-out">
              <ArrowUpRightIcon size={14} />
            </span>
          </p>
          <p className="text-muted text-sm mb-3">{item.description}</p>

          {/* Tags */}
          {item.tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {item.tags.map((tag, index) => (
                <span
                  key={index}
                  className="px-2 py-1 text-xs text-muted rounded-lg bg-foreground/5 shadow-[inset_0_1px_0.25px_0.25px_rgba(255,255,255,0.1),0_10px_8px_rgba(0,0,0,0.04),0_4px_3px_rgba(0,0,0,0.1)]"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Image */}
        <div
          className="relative w-full rounded-lg bg-foreground/5 shadow-[inset_0_1px_0.25px_0.25px_rgba(255,255,255,0.05),0_10px_8px_rgba(0,0,0,0.04),0_4px_3px_rgba(0,0,0,0.1)] p-px"
          style={{ aspectRatio: "1.9047619048" }}
        >
          <div className="relative w-full h-full rounded-lg overflow-hidden">
            <Image
              src={item.image}
              alt={item.title}
              fill
              sizes="320px"
              className="object-cover"
            />
          </div>
        </div>
      </div>
    </Link>
  );
};

export default PlaygroundCard;
