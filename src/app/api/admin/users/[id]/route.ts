import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdmin();
    if (auth.error) return auth.error;

    const { id } = await params;

    // Prevent deleting own account
    if (auth.user.id === id) {
      return NextResponse.json(
        { error: 'You cannot remove your own active administrator account.' },
        { status: 400 }
      );
    }

    const targetUser = await prisma.user.findUnique({
      where: { id },
      include: { orders: { select: { id: true }, take: 1 } },
    });

    if (!targetUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // If user has orders or history, demote to CUSTOMER instead of destructive deletion
    if (targetUser.orders.length > 0) {
      await prisma.user.update({
        where: { id },
        data: { role: 'CUSTOMER' },
      });
      return NextResponse.json({
        success: true,
        message: 'Administrator privileges revoked. Account demoted to customer.',
      });
    }

    // Safe deletion if no historical order records exist
    await prisma.profile.deleteMany({ where: { userId: id } });
    await prisma.address.deleteMany({ where: { userId: id } });
    const cart = await prisma.cart.findUnique({ where: { userId: id } });
    if (cart) {
      await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
      await prisma.cart.delete({ where: { id: cart.id } });
    }
    await prisma.user.delete({ where: { id } });

    return NextResponse.json({
      success: true,
      message: 'Administrator account deleted successfully.',
    });
  } catch (error) {
    console.error('[DELETE /api/admin/users/[id]] Error:', error);
    return NextResponse.json({ error: 'Failed to remove admin user' }, { status: 500 });
  }
}

