import { ClipboardIcon } from "lucide-react";
import { ComponentProps } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { toast } from "sonner";
import content from "@/content/data.json";
import { formatDate } from "@/lib/utils";
import { Summary } from "@/types/summary";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader } from "./ui/card";

type CodeProps = ComponentProps<"code"> & { inline?: boolean };

export const SummaryResultItem = ({ item }: { item: Summary }) => {
  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(item.summary);
      toast.success(content.copyText.success);
    } catch (err: unknown) {
      toast.error(`${content.copyText.error} ${(err as Error).message}`);
    }
  };

  return (
    <Card key={item.id}>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-2">
            <Badge variant="default" className="bg-blue-500">
              {item.style}
            </Badge>
            <Badge variant="default" className="bg-green-500">
              {item.model ?? "gpt-4o-mini"}
            </Badge>
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400">
            {formatDate(item.createdAt)}
          </div>
        </div>
      </CardHeader>

      <CardContent className="flex flex-col gap-4">
        <details>
          <summary className="cursor-pointer text-sm text-gray-600 dark:text-gray-300">
            {content.result.originalText}
          </summary>
          <pre className="bg-gray-100 dark:bg-gray-800 p-4 mt-2 rounded-md whitespace-pre-wrap text-sm text-gray-700 dark:text-gray-200">
            {item.text}
          </pre>
        </details>

        <div className="text-base leading-relaxed prose dark:prose-invert max-w-none bg-gray-100 dark:bg-gray-800 p-4 rounded-md">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              ul: (props) => <ul className="list-disc pl-5" {...props} />,
              ol: (props) => <ol className="list-decimal pl-5" {...props} />,
              code({ inline, children, ...props }: CodeProps) {
                return inline ? (
                  <code
                    className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800"
                    {...props}
                  >
                    {children}
                  </code>
                ) : (
                  <code
                    className="block p-3 rounded bg-gray-100 dark:bg-gray-800"
                    {...props}
                  >
                    {children}
                  </code>
                );
              },
              strong: (props) => (
                <strong className="font-semibold" {...props} />
              ),
            }}
          >
            {item.summary}
          </ReactMarkdown>

          <div className="flex justify-end">
            <Button variant="outline" onClick={copyToClipboard}>
              <ClipboardIcon />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
