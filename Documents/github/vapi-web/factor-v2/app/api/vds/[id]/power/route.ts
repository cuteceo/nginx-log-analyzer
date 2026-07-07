import { proxyToCp } from "@/lib/factor/server"

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const body = await request.text()
  return proxyToCp(`/vds/${encodeURIComponent(id)}/power`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body,
  })
}
