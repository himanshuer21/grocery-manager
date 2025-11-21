import { NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

// Helper function to get days until expiry
const getDaysUntilExpiry = (expiryDate) => {
  return Math.ceil((new Date(expiryDate) - new Date()) / (1000 * 60 * 60 * 24));
};

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId') || 'demo-user'
    const autoGenerate = searchParams.get('autoGenerate') === 'true'
    
    // Get existing shopping list
    let shoppingList = await prisma.shoppingList.findMany({
      where: { userId },
      orderBy: [
        { checked: 'asc' },
        { priority: 'desc' },
        { createdAt: 'desc' }
      ]
    })

    // Auto-generate from inventory if requested
    if (autoGenerate) {
      const inventory = await prisma.inventory.findMany({
        where: { userId }
      })

      const autoItems = []

      inventory.forEach(item => {
        // Check if item already in shopping list
        const existsInList = shoppingList.some(
          sl => sl.itemName.toLowerCase() === item.name.toLowerCase() && !sl.checked
        )

        if (!existsInList) {
          // Add low stock items
          if (item.quantity <= item.lowStockThreshold) {
            autoItems.push({
              userId,
              itemName: item.name,
              quantity: item.lowStockThreshold * 2,
              unit: item.unit,
              priority: 'high',
              reason: 'low_stock',
              estimatedPrice: item.price,
              checked: false
            })
          }
          
          // Add expiring soon items (within 3 days)
          const daysUntilExpiry = getDaysUntilExpiry(item.expiryDate)
          if (daysUntilExpiry <= 3 && daysUntilExpiry > 0) {
            autoItems.push({
              userId,
              itemName: item.name,
              quantity: item.quantity,
              unit: item.unit,
              priority: 'high',
              reason: 'expiring',
              estimatedPrice: item.price,
              checked: false
            })
          }
        }
      })

      // Create auto-generated items
      if (autoItems.length > 0) {
        await prisma.shoppingList.createMany({
          data: autoItems,
          skipDuplicates: true
        })

        // Refresh shopping list
        shoppingList = await prisma.shoppingList.findMany({
          where: { userId },
          orderBy: [
            { checked: 'asc' },
            { priority: 'desc' },
            { createdAt: 'desc' }
          ]
        })
      }
    }
    
    return NextResponse.json(shoppingList)
  } catch (error) {
    console.error('Error fetching shopping list:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function POST(request) {
  try {
    const body = await request.json()
    const userId = body.userId || 'demo-user'
    
    const item = await prisma.shoppingList.create({
      data: {
        userId,
        itemName: body.itemName,
        quantity: parseFloat(body.quantity),
        unit: body.unit,
        priority: body.priority || 'normal',
        reason: body.reason || 'manual',
        estimatedPrice: body.estimatedPrice ? parseFloat(body.estimatedPrice) : null,
        notes: body.notes || null,
        checked: false
      }
    })
    
    return NextResponse.json(item)
  } catch (error) {
    console.error('Error creating shopping list item:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function PUT(request) {
  try {
    const body = await request.json()
    
    const item = await prisma.shoppingList.update({
      where: { id: body.id },
      data: {
        itemName: body.itemName,
        quantity: parseFloat(body.quantity),
        unit: body.unit,
        priority: body.priority,
        estimatedPrice: body.estimatedPrice ? parseFloat(body.estimatedPrice) : null,
        notes: body.notes,
        checked: body.checked
      }
    })
    
    return NextResponse.json(item)
  } catch (error) {
    console.error('Error updating shopping list item:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url)
    const id = parseInt(searchParams.get('id'))
    const clearChecked = searchParams.get('clearChecked') === 'true'
    const userId = searchParams.get('userId') || 'demo-user'
    
    if (clearChecked) {
      // Delete all checked items
      await prisma.shoppingList.deleteMany({
        where: { 
          userId,
          checked: true 
        }
      })
    } else if (id) {
      // Delete single item
      await prisma.shoppingList.delete({
        where: { id }
      })
    }
    
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting shopping list item:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}