import dbConnect from "@/lib/mongodb"
import Award from "@/models/Award"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    await dbConnect()
    const awards = await Award.find({}).sort("order")
    return NextResponse.json({ success: true, data: awards })
  } catch {
    return NextResponse.json({ success: false }, { status: 400 })
  }
}

export async function POST(request: Request) {
  try {
    await dbConnect()
    const data = await request.json()
    const award = await Award.create(data)
    return NextResponse.json({ success: true, data: award }, { status: 201 })
  } catch {
    return NextResponse.json({ success: false }, { status: 400 })
  }
}
