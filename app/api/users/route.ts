import { type NextRequest, NextResponse } from "next/server"
import { getAllUsers, addUser } from "@/lib/auth"

export async function GET() {
  try {
    const users = getAllUsers()
    return NextResponse.json(users)
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch users" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const userData = await request.json()

    // Validate required fields
    if (!userData.name || !userData.email || !userData.role) {
      return NextResponse.json({ error: "Name, email, and role are required" }, { status: 400 })
    }

    const newUser = addUser(userData)
    return NextResponse.json(newUser, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: "Failed to create user" }, { status: 500 })
  }
}
