import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const bankAccounts = await db.bankAccount.findMany({
      where: { isActive: true },
      orderBy: { bankName: 'asc' }
    })

    return NextResponse.json({
      success: true,
      data: bankAccounts
    })
  } catch (error) {
    console.error('Error fetching bank accounts:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { bankName, accountName, accountNumber } = body

    if (!bankName || !accountName || !accountNumber) {
      return NextResponse.json(
        { success: false, error: 'All fields are required' },
        { status: 400 }
      )
    }

    const bankAccount = await db.bankAccount.create({
      data: {
        bankName,
        accountName,
        accountNumber
      }
    })

    return NextResponse.json({
      success: true,
      data: bankAccount,
      message: 'Bank account created successfully'
    })
  } catch (error) {
    console.error('Error creating bank account:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}