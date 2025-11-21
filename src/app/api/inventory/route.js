import { NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId') || 'demo-user'
    
    const inventory = await prisma.inventory.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' }
    })
    
    return NextResponse.json(inventory)
  } catch (error) {
    console.error('Error fetching inventory:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function POST(request) {
  try {
    const body = await request.json()
    const userId = body.userId || 'demo-user'
    
    const item = await prisma.inventory.create({
      data: {
        userId,
        name: body.name,
        category: body.category,
        quantity: parseFloat(body.quantity),
        unit: body.unit,
        expiryDate: new Date(body.expiryDate),
        price: parseFloat(body.price),
        lowStockThreshold: parseFloat(body.lowStockThreshold),
        barcode: body.barcode || null
      }
    })
    
    return NextResponse.json(item)
  } catch (error) {
    console.error('Error creating inventory:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function PUT(request) {
  try {
    const body = await request.json()
    
    const item = await prisma.inventory.update({
      where: { id: body.id },
      data: {
        name: body.name,
        category: body.category,
        quantity: parseFloat(body.quantity),
        unit: body.unit,
        expiryDate: new Date(body.expiryDate),
        price: parseFloat(body.price),
        lowStockThreshold: parseFloat(body.lowStockThreshold),
        barcode: body.barcode || null
      }
    })
    
    return NextResponse.json(item)
  } catch (error) {
    console.error('Error updating inventory:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url)
    const id = parseInt(searchParams.get('id'))
    
    await prisma.inventory.delete({
      where: { id }
    })
    
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting inventory:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}