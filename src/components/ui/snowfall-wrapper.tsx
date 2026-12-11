"use client";

import dynamic from "next/dynamic";

const SnowfallCanvas = dynamic(
  () => import("@/components/ui/snowfall/snowfall-canvas"),
  {
    ssr: false,
  },
);

export default function SnowfallWrapper() {
  return <SnowfallCanvas />;
}
