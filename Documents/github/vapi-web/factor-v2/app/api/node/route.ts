import { proxyToCp } from "@/lib/factor/server"

export async function GET() {
  return proxyToCp("/node")
}
