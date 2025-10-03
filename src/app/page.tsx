"use client";

import content from "@/content/data.json";

export default function Home() {
  return (
    <div className="container mx-auto p-6 space-y-8">
      <header className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">
          {content.title}
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {content.instruction}
        </p>
      </header>

      <section className="space-y-4"></section>

      <footer className="pt-8 text-center text-xs text-gray-500">
        {content.footer}
      </footer>
    </div>
  );
}
