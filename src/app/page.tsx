"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SummaryResultItem } from "@/components/SummaryResultItem";
import { SummaryInputCard } from "@/components/SummaryInputCard";
import { Spinner } from "@/components/Spinner";
import content from "@/content/data.json";
import { Summary, SummaryListResponse } from "@/types/summary";

export default function Home() {
  const [q, setQ] = useState<string>("");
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

  async function loadMore() {
    if (!nextCursor) return;
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    params.set("cursor", nextCursor);
    const res = await fetch(`/api/summaries?${params.toString()}`);
    const json: SummaryListResponse = await res.json();
    setItems((prev) => [...prev, ...json.items]);
    setNextCursor(json.nextCursor);
  }

  useEffect(() => {
    fetchSummaries();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function onSearch(e: React.FormEvent) {
    e.preventDefault();
    await fetchSummaries();
  }

  async function onClear() {
    setQ("");
    await fetchSummaries(true);
  }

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

      <section className="space-y-4">
        <form
          onSubmit={onSearch}
          className="flex flex-col md:flex-row items-center gap-2 md:gap-3"
        >
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={content.search.inputPlaceholder}
          />

          <Button type="submit" className="w-full md:w-auto">
            {content.search.searchButton}
          </Button>
          <Button
            type="button"
            variant="outline"
            className="w-full md:w-auto"
            onClick={onClear}
          >
            {content.search.clearButton}
          </Button>
        </form>

        <div className="flex flex-col gap-4">
          {isLoading ? (
            <div className="flex justify-center py-8">
              <Spinner />
            </div>
          ) : (
            items.map((item) => <SummaryResultItem key={item.id} item={item} />)
          )}
        </div>

        {!isLoading && (
          <div className="flex justify-center">
            {nextCursor ? (
              <Button variant="ghost" onClick={loadMore}>
                {content.result.loadMore}
              </Button>
            ) : (
              <div className="text-sm text-gray-500">
                {content.result.noMoreResults}
              </div>
            )}
          </div>
        )}
      </section>

      <footer className="pt-8 text-center text-xs text-gray-500">
        {content.footer}
      </footer>
    </div>
  );
}
