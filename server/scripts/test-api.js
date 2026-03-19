// Quick test: simulate what the dashboard does
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  // Simulate getShopOrders for shopId=1
  const orders = await prisma.order.findMany({
    where: { shopId: 1 },
    include: {
      customer: { select: { id: true, firstName: true, lastName: true, phone: true, address: true } },
      status: true,
      paymentMethod: true,
      deliveryMan: { select: { id: true, firstName: true, lastName: true } },
      orderMeals: { include: { meal: true } }
    },
    orderBy: { orderTime: 'desc' }
  });
  console.log(`Found ${orders.length} orders for shop 1`);
  orders.slice(0, 3).forEach(o => {
    console.log(`  #${o.id} | ${o.status.status} | ${o.paymentMethod.method} | stripePaymentId: ${o.stripePaymentId || 'null'}`);
  });
}

main().catch(console.error).finally(() => prisma.$disconnect());
