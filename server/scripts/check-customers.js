const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const customers = await prisma.customer.findMany({
    select: { id: true, firstName: true, lastName: true, username: true }
  });
  console.log('=== CUSTOMERS ===');
  customers.forEach(c => console.log(`#${c.id}: ${c.firstName} ${c.lastName} (${c.username})`));

  const orders = await prisma.order.findMany({
    include: { customer: { select: { id: true, firstName: true, lastName: true } } },
    orderBy: { id: 'desc' },
    take: 10
  });
  console.log('\n=== RECENT ORDERS (customerId) ===');
  orders.forEach(o => console.log(`Order #${o.id} → customer #${o.customerId}: ${o.customer.firstName} ${o.customer.lastName}`));
}

main().catch(console.error).finally(() => prisma.$disconnect());
