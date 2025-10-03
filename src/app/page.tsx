"use client";

import { useEffect, useState } from "react";
import { Summary, SummaryListResponse } from "@/types/summary";
import content from "@/content/data.json";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SummaryInputCard } from "@/components/SummaryInputCard";
import { Spinner } from "@/components/Spinner";

export default function Home() {
  const [q, setQ] = useState("");
  const [items, setItems] = useState<Summary[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  async function fetchSummaries(isReset: boolean = false) {
    const params = new URLSearchParams();
    if (q) params.set("q", isReset ? "" : q);
    const res = await fetch(`/api/summaries?${params.toString()}`);
    const json: SummaryListResponse = await res.json();
    setItems(json.items);
    setNextCursor(json.nextCursor);
    setIsLoading(false);
  }

  useEffect(() => {
    fetchSummaries();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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

      <SummaryInputCard fetchSummaries={fetchSummaries} />

      <section className="space-y-4"></section>

      <footer className="pt-8 text-center text-xs text-gray-500">
        {content.footer}
      </footer>
    </div>
  );
}
