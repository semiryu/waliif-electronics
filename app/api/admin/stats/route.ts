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

    const [totalCustomers, totalProducts, totalOrders, pendingOrders, lowStockProducts] =
      await Promise.all([
        prisma.user.count({ where: { role: 'CUSTOMER' } }),
        prisma.product.count(),
        prisma.order.count(),
        prisma.order.count({ where: { status: 'PENDING' } }),
        prisma.product.findMany({
          where: {
            stock: {
              lte: 10, // Low stock threshold
            },
          },
          orderBy: { stock: 'asc' },
          take: 10,
        }),
      ]);

    const recentOrders = await prisma.order.findMany({
      take: 5,
      include: {
        user: { select: { name: true, email: true } },
        orderItems: { include: { product: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    // Separate out-of-stock and low-stock products
    const outOfStock = lowStockProducts.filter((p: any) => p.stock === 0);
    const lowStock = lowStockProducts.filter((p: any) => p.stock > 0 && p.stock <= 10);

    return NextResponse.json({
      stats: {
        totalCustomers,
        totalProducts,
        totalOrders,
        pendingOrders,
        outOfStockCount: outOfStock.length,
        lowStockCount: lowStock.length,
      },
      recentOrders,
      outOfStockProducts: outOfStock,
      lowStockProducts: lowStock,
    });
  } catch (error) {
    console.error('Stats fetch error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch stats' },
      { status: 500 }
    );
  }
}
