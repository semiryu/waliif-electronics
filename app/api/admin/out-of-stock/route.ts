import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyToken } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get('token')?.value;
    if (!token) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const payload = verifyToken(token);
    if (!payload || payload.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    // Get all out-of-stock products
    const products = await prisma.product.findMany({
      where: { stock: 0 },
      orderBy: { updatedAt: 'desc' },
    });

    return NextResponse.json({ products });
  } catch (error) {
    console.error('Out-of-stock fetch error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch out-of-stock products' },
      { status: 500 }
    );
  }
}
