import dbConnect from "@/lib/mongodb"
import Award from "@/models/Award"
import { NextResponse } from "next/server"

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  try {
    await dbConnect()
    const data = await request.json()
    const award = await Award.findByIdAndUpdate(params.id, data, { new: true, runValidators: true })
    if (!award) return NextResponse.json({ success: false }, { status: 404 })
    return NextResponse.json({ success: true, data: award })
  } catch {
    return NextResponse.json({ success: false }, { status: 400 })
  }
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    await dbConnect()
    const award = await Award.findByIdAndDelete(params.id)
    if (!award) return NextResponse.json({ success: false }, { status: 404 })
    return NextResponse.json({ success: true, data: {} })
  } catch {
    return NextResponse.json({ success: false }, { status: 400 })
  }
}
