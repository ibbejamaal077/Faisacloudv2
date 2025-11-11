import { NextResponse } from "next/server"
import { addUser, hashPassword } from "@/lib/auth"

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { email, password } = body

    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required" }, { status: 400 })
    }

    const hashedPassword = await hashPassword(password)

    const newUser = addUser({
      email,
      name: email.split("@")[0], // Default name from email
      role: "cashier", // Default role for new signups
    })

    // In a real application, you would save the hashedPassword with the user.
    // For this mock, we'll just assume it's handled.

    return NextResponse.json({ message: "User registered successfully", user: newUser }, { status: 201 })
  } catch (error: any) {
    console.error("Signup error:", error)
    return NextResponse.json({ error: error.message || "Failed to register user" }, { status: 500 })
  }
}