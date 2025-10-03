import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
export const runtime = "nodejs";

export async function GET(_req: Request, ctx: { params: { id: string } }) {
  const summary = await prisma.summary.findUnique({
    where: { id: ctx.params.id },
  });
  if (!summary)
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(summary);
}
