import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";

const TYPES: Record<string, string> = {
  png: "image/png",
  jpg: "image/jpeg",
  webp: "image/webp",
};

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[a-zA-Z0-9-]+$/.test(id)) {
    return NextResponse.json({ message: "Avatar not found" }, { status: 404 });
  }

  for (const extension of ["png", "jpg", "webp"]) {
    const filePath = path.join(process.cwd(), ".data", "uploads", `${id}.${extension}`);
    if (!existsSync(filePath)) continue;
    return new NextResponse(readFileSync(filePath), {
      headers: {
        "Content-Type": TYPES[extension],
        "Cache-Control": "no-store",
      },
    });
  }

  return NextResponse.json({ message: "Avatar not found" }, { status: 404 });
}
