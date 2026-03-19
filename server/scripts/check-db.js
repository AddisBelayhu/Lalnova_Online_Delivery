const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const orders = await prisma.order.findMany({
    include: { shop: true, status: true, paymentMethod: true },
    orderBy: { id: 'desc' },
    take: 10
  });
  console.log('=== ORDERS ===');
  orders.forEach(o => console.log(`Order #${o.id} | shop: ${o.shop.name} (shopId=${o.shopId}) | status: ${o.status.status} | payment: ${o.paymentMethod.method}`));

  const shops = await prisma.shop.findMany({ select: { id: true, name: true } });
  console.log('\n=== SHOPS ===');
  shops.forEach(s => console.log(`Shop #${s.id}: ${s.name}`));

  const employees = await prisma.employee.findMany({
    include: { jobTitle: true },
    orderBy: { id: 'asc' }
  });
  console.log('\n=== EMPLOYEES ===');
  employees.forEach(e => console.log(`Employee #${e.id}: ${e.username} | shopId=${e.shopId} | role=${e.jobTitle.title}`));
}

main().catch(console.error).finally(() => prisma.$disconnect());
