import { SummaryStyle } from "@prisma/client";

export type Summary = {
  id: string;
  createdAt: string;
  updatedAt?: string;
  text: string;
  summary: string;
  style: SummaryStyle;
  model?: string | null;
};

export type SummaryListResponse = {
  items: Summary[];
  nextCursor: string | null;
};
