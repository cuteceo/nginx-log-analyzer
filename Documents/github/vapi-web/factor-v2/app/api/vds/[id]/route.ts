import { proxyToCp } from "@/lib/factor/server"

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  return proxyToCp(`/vds/${encodeURIComponent(id)}`)
}
