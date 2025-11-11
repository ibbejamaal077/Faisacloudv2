import { type NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/auth"

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get("authorization")
    const token = authHeader?.replace("Bearer ", "")

    console.log("Auth verify: Received request with token:", token ? "Token present" : "No token")

    if (!token) {
      console.log("Auth verify: No token provided")
      return NextResponse.json({ error: "No token provided" }, { status: 401 })
    }

    const session = getSession(token)
    console.log("Auth verify: Session found:", session ? "Yes" : "No")

    if (!session) {
      console.log("Auth verify: Invalid or expired token")
      return NextResponse.json({ error: "Invalid or expired token" }, { status: 401 })
    }

    console.log("Auth verify: Returning user:", session.user.name, session.user.role)
    return NextResponse.json({ user: session.user })
  } catch (error) {
    console.error("Auth verify: Internal server error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
