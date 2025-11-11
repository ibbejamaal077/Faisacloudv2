import { type NextRequest, NextResponse } from "next/server"
import { deleteSession } from "@/lib/auth"

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get("authorization")
    const token = authHeader?.replace("Bearer ", "")

    console.log("Auth logout: Received request with token:", token ? "Token present" : "No token")

    if (token) {
      console.log("Auth logout: Deleting session for token")
      deleteSession(token)
      console.log("Auth logout: Session deleted successfully")
    } else {
      console.log("Auth logout: No token provided")
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Auth logout: Internal server error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
