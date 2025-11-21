import { NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId') || 'demo-user'
    
    const expenses = await prisma.expense.findMany({
      where: { userId },
      include: { paidBy: true },
      orderBy: { date: 'desc' }
    })
    
    return NextResponse.json(expenses)
  } catch (error) {
    console.error('Error fetching expenses:', error)
    return NextResponse.json([])
  }
}

export async function POST(request) {
  try {
    const body = await request.json()
    const userId = body.userId || 'demo-user'
    
    const expense = await prisma.expense.create({
      data: {
        userId,
        date: new Date(body.date),
        amount: parseFloat(body.amount),
        category: body.category,
        items: body.items,
        splitMethod: body.splitMethod || 'equal',
        paidById: body.paidById
      }
    })
    
    return NextResponse.json(expense)
  } catch (error) {
    console.error('Error creating expense:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}