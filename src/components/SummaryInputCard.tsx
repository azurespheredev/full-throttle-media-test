import { SummaryStyle } from "@prisma/client";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import content from "@/content/data.json";
import { capitalizeText } from "@/lib/utils";
import { Button } from "./ui/button";
import { Card, CardContent, CardFooter } from "./ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { Textarea } from "./ui/textarea";
import { Spinner } from "./Spinner";

type SummaryInputCardProps = {
  fetchSummaries: () => Promise<void>;
};

export const SummaryInputCard = ({ fetchSummaries }: SummaryInputCardProps) => {
  const [text, setText] = useState<string>("");
  const [style, setStyle] = useState<SummaryStyle>(SummaryStyle.CONCISE);
  const [loading, setLoading] = useState<boolean>(false);

  const isValid = useMemo(
    () => text.trim().length > 0 && !loading,
    [text, loading]
  );

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch("/api/summarize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, style: style.toLowerCase() }),
      });
      if (!res.ok) {
        const j = await res.json();
        throw new Error(j.error ?? "Request failed");
      }
      setText("");
      toast.success(content.summaryMessage.success);
      await fetchSummaries();
    } catch (e: unknown) {
      toast.error(`${content.summaryMessage.error} ${(e as Error).message}`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <form onSubmit={onSubmit} className="space-y-4">
        <CardContent>
          <Textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={content.text.inputPlaceholder}
            rows={8}
          />
        </CardContent>

        <CardFooter className="flex flex-col md:flex-row justify-between gap-2">
          <div className="flex items-center gap-2 w-full md:w-auto">
            <label className="text-sm">{content.text.styleLabel}</label>

            <Select
              value={style}
              onValueChange={(v) => setStyle(v.toUpperCase() as SummaryStyle)}
            >
              <SelectTrigger className="w-full md:w-[160px]">
                <SelectValue placeholder="Theme" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={SummaryStyle.CONCISE}>
                  {capitalizeText(SummaryStyle.CONCISE)}
                </SelectItem>
                <SelectItem value={SummaryStyle.DETAILED}>
                  {capitalizeText(SummaryStyle.DETAILED)}
                </SelectItem>
                <SelectItem value={SummaryStyle.BULLETS}>
                  {capitalizeText(SummaryStyle.BULLETS)}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button type="submit" className="w-full md:w-28" disabled={!isValid}>
            {loading ? <Spinner /> : content.text.submitButton}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
};
