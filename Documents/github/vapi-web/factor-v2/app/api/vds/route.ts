import type { NextRequest } from "next/server"

import { proxyToCp } from "@/lib/factor/server"

export async function GET(request: NextRequest) {
  const node = request.nextUrl.searchParams.get("node")
  const path = node ? `/vds?node=${encodeURIComponent(node)}` : "/vds"
  return proxyToCp(path)
}
