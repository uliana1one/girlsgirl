import { NextRequest, NextResponse } from "next/server"

// The backend admin proxy has been superseded by the Next.js admin console at
// /admin. Redirect any old backend subroutes (/admin/queue, /admin/*, etc.)
// back to the new console so bookmarks and backend redirects don't get stuck.
export async function GET(req: NextRequest) {
  return NextResponse.redirect(new URL("/admin", req.url), { status: 301 })
}

export async function POST(req: NextRequest) {
  return NextResponse.redirect(new URL("/admin", req.url), { status: 303 })
}
