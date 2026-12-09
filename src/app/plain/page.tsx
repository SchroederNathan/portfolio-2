import PlainSiteContent from "@/components/plain-site-content";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Resume & plain view",
  description:
    "Accessible, text-forward portfolio index for Nathan Schroeder — projects, showcase, experience.",
  alternates: { canonical: "https://nathanschroeder.dev/plain" },
};

export default function PlainPage() {
  return <PlainSiteContent showBackLink />;
}