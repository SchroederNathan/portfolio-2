"use client";

import AppSheet from "@/components/homescreen/app-sheet";
import DeviceShell from "@/components/homescreen/device-shell";
import { HomeScreenProvider } from "@/context/homescreen-context";
import Link from "next/link";

export default function HomeScreenExperience() {
  return (
    <HomeScreenProvider>
      <div className="homescreen-root">
        <a href="#accessible-skip" className="skip-link">
          Skip to plain content
        </a>
        <h1 className="sr-only">
          Nathan Schroeder — Developer Success Engineer at Expo, React Native and mobile UI
        </h1>

        <div className="flex min-h-[100dvh] flex-col items-center justify-start px-3 py-4 md:justify-center md:py-6">
          <p className="mb-4 max-w-md text-center text-sm text-muted md:hidden">
            Tap an app. Drag sheets down to dismiss.{" "}
            <Link href="/plain" className="text-primary underline-offset-2 hover:underline">
              Resume view
            </Link>
          </p>
          <div className="homescreen-device-shell homescreen-device-frame overflow-hidden">
            <DeviceShell />
          </div>
        </div>

        <AppSheet />
      </div>
    </HomeScreenProvider>
  );
}