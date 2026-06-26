import { redirect } from "next/navigation"
import { headers } from "next/headers"

export default async function RootPage() {
  const headersList = await headers()
  const host = headersList.get("host") || ""

  if (host.startsWith("admin.")) {
    redirect("/admin")
  }

  if (host.startsWith("app.")) {
    redirect("/workspace")
  }

  redirect("/landing")
}
