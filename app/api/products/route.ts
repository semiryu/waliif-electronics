import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyToken } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || '';
    const showAll = searchParams.get('showAll') === 'true'; // Admin flag

    // Check if user is admin
    const token = request.cookies.get('token')?.value;
    let isAdmin = false;
    
    if (token) {
      const payload = verifyToken(token);
      isAdmin = payload?.role === 'ADMIN';
    }

    // Build where clause
    const whereClause: any = {};

    // Add search filter
    if (search) {
      whereClause.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    // Hide out-of-stock products from customers
    if (!isAdmin || !showAll) {
      whereClause.stock = { gt: 0 };
    }

    const products = await prisma.product.findMany({
      where: whereClause,
      orderBy: { createdAt: 'desc' },
    });

    const response = NextResponse.json({ products });
    
    // Add cache headers for better performance
    response.headers.set('Cache-Control', 'public, s-maxage=10, stale-while-revalidate=59');
    
    return response;
  } catch (error) {
    console.error('Products fetch error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch products' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get('token')?.value;
    if (!token) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const payload = verifyToken(token);
    if (!payload || payload.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const { name, description, priceETB, stock, imageUrl, category } = await request.json();

    const product = await prisma.product.create({
      data: { name, description, priceETB, stock, imageUrl, category: category || 'OTHER' },
    });

    return NextResponse.json({ product }, { status: 201 });
  } catch (error) {
    console.error('Product creation error:', error);
    return NextResponse.json(
      { error: 'Failed to create product' },
      { status: 500 }
    );
  }
}
