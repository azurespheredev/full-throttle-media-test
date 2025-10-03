import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim();
  const style = searchParams.get("style")?.toUpperCase() as
    | "CONCISE"
    | "DETAILED"
    | "BULLETS"
    | undefined;
  const cursor = searchParams.get("cursor") ?? undefined;
  const take = Math.min(Number(searchParams.get("limit") ?? 10), 50);

  const where = {
    ...(style ? { style } : {}),
    ...(q
      ? {
          OR: [
            { text: { contains: q, mode: "insensitive" as const } },
            { summary: { contains: q, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  // Order by newest, cursor-based pagination, select only needed fields
  const items = await prisma.summary.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: take + 1, // Fetch one extra item to check if there's a next page
    ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
    select: {
      id: true,
      createdAt: true,
      style: true,
      model: true,
      summary: true,
      text: true,
    },
  });

  // If fetched an extra item, use its ID as next cursor
  let nextCursor: string | null = null;
  if (items.length > take) {
    const nextItem = items.pop();
    nextCursor = nextItem?.id ?? null;
  }

  return NextResponse.json({ items, nextCursor });
}
