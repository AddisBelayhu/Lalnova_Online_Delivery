const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('Start seeding...');

  // Create cities
  const cities = await Promise.all([
    prisma.city.create({
      data: { name: 'Gaza' }
    }),
    prisma.city.create({
      data: { name: 'Rafah' }
    }),
    prisma.city.create({
      data: { name: 'Khan Younis' }
    })
  ]);

  // Create areas
  const areas = await Promise.all([
    prisma.area.create({
      data: { name: 'Al Remal', cityId: cities[0].id }
    }),
    prisma.area.create({
      data: { name: 'Al Naser', cityId: cities[0].id }
    }),
    prisma.area.create({
      data: { name: 'Al Shati', cityId: cities[0].id }
    }),
    prisma.area.create({
      data: { name: 'Yibna', cityId: cities[1].id }
    }),
    prisma.area.create({
      data: { name: 'Al Qarara', cityId: cities[2].id }
    })
  ]);

  // Create shop categories
  const shopCategories = await Promise.all([
    prisma.shopCategory.create({
      data: { name: 'Restaurant', description: 'Food restaurants' }
    }),
    prisma.shopCategory.create({
      data: { name: 'Cafe', description: 'Coffee shops and cafes' }
    }),
    prisma.shopCategory.create({
      data: { name: 'Bakery', description: 'Bread and pastry shops' }
    })
  ]);

  // Create job titles
  const jobTitles = await Promise.all([
    prisma.jobTitle.create({
      data: { title: 'Manager', description: 'Shop manager', categoryId: shopCategories[0].id }
    }),
    prisma.jobTitle.create({
      data: { title: 'Chief', description: 'Kitchen chief', categoryId: shopCategories[0].id }
    }),
    prisma.jobTitle.create({
      data: { title: 'Delivery Man', description: 'Delivery driver', categoryId: shopCategories[0].id }
    }),
    prisma.jobTitle.create({
      data: { title: 'Cashier', description: 'Cash register operator', categoryId: shopCategories[0].id }
    })
  ]);

  // Create food categories
  const foodCategories = await Promise.all([
    prisma.foodCategory.create({
      data: { name: 'Main Dishes', categoryId: shopCategories[0].id }
    }),
    prisma.foodCategory.create({
      data: { name: 'Appetizers', categoryId: shopCategories[0].id }
    }),
    prisma.foodCategory.create({
      data: { name: 'Desserts', categoryId: shopCategories[0].id }
    }),
    prisma.foodCategory.create({
      data: { name: 'Beverages', categoryId: shopCategories[0].id }
    })
  ]);

  // Create menu categories
  const menuCategories = await Promise.all([
    prisma.menuCategory.create({
      data: { name: 'Lunch', categoryId: shopCategories[0].id }
    }),
    prisma.menuCategory.create({
      data: { name: 'Dinner', categoryId: shopCategories[0].id }
    }),
    prisma.menuCategory.create({
      data: { name: 'Breakfast', categoryId: shopCategories[0].id }
    })
  ]);

  // Create shops
  const shops = await Promise.all([
    prisma.shop.create({
      data: {
        name: 'Al Quds Restaurant',
        email: 'info@alquds.com',
        phone: '+970599123456',
        address: 'Al Remal Street, Gaza',
        openTime: '09:00',
        closeTime: '23:00',
        minimumCharge: 15,
        deliveryFee: 5,
        areaId: areas[0].id,
        categoryId: shopCategories[0].id
      }
    }),
    prisma.shop.create({
      data: {
        name: 'Palestine Cafe',
        email: 'hello@palestinecafe.ps',
        phone: '+970599789012',
        address: 'Al Naser Avenue, Gaza',
        openTime: '08:00',
        closeTime: '24:00',
        minimumCharge: 10,
        deliveryFee: 3,
        areaId: areas[1].id,
        categoryId: shopCategories[1].id
      }
    })
  ]);

  // Create contents
  const contents = await Promise.all([
    prisma.content.create({
      data: { name: 'Chicken', description: 'Fresh chicken meat' }
    }),
    prisma.content.create({
      data: { name: 'Beef', description: 'Premium beef meat' }
    }),
    prisma.content.create({
      data: { name: 'Vegetables', description: 'Fresh vegetables' }
    }),
    prisma.content.create({
      data: { name: 'Rice', description: 'Basmati rice' }
    })
  ]);

  // Create meals
  const meals = await Promise.all([
    prisma.meal.create({
      data: {
        name: 'Chicken Shawarma',
        description: 'Traditional chicken shawarma with tahini sauce',
        price: 25,
        preparationTime: 15,
        shopId: shops[0].id,
        foodCategoryId: foodCategories[0].id,
        menuCategoryId: menuCategories[0].id
      }
    }),
    prisma.meal.create({
      data: {
        name: 'Grilled Chicken',
        description: 'Charcoal grilled chicken with spices',
        price: 35,
        preparationTime: 25,
        shopId: shops[0].id,
        foodCategoryId: foodCategories[0].id,
        menuCategoryId: menuCategories[0].id
      }
    }),
    prisma.meal.create({
      data: {
        name: 'Falafel Plate',
        description: 'Crispy falafel with hummus and salad',
        price: 15,
        preparationTime: 10,
        shopId: shops[0].id,
        foodCategoryId: foodCategories[1].id,
        menuCategoryId: menuCategories[2].id
      }
    }),
    prisma.meal.create({
      data: {
        name: 'Turkish Coffee',
        description: 'Traditional Turkish coffee',
        price: 8,
        preparationTime: 5,
        shopId: shops[1].id,
        foodCategoryId: foodCategories[3].id,
        menuCategoryId: menuCategories[2].id
      }
    })
  ]);

  // Create meal contents
  await Promise.all([
    prisma.mealContent.create({
      data: { mealId: meals[0].id, contentId: contents[0].id }
    }),
    prisma.mealContent.create({
      data: { mealId: meals[0].id, contentId: contents[2].id }
    }),
    prisma.mealContent.create({
      data: { mealId: meals[1].id, contentId: contents[0].id }
    }),
    prisma.mealContent.create({
      data: { mealId: meals[2].id, contentId: contents[2].id }
    }),
    prisma.mealContent.create({
      data: { mealId: meals[3].id, contentId: contents[0].id }
    })
  ]);

  // Create services
  const services = await Promise.all([
    prisma.service.create({
      data: { name: 'Delivery', description: 'Home delivery service' }
    }),
    prisma.service.create({
      data: { name: 'Takeaway', description: 'Pickup service' }
    }),
    prisma.service.create({
      data: { name: 'Catering', description: 'Event catering service' }
    })
  ]);

  // Create shop services
  await Promise.all([
    prisma.shopService.create({
      data: { shopId: shops[0].id, serviceId: services[0].id }
    }),
    prisma.shopService.create({
      data: { shopId: shops[0].id, serviceId: services[1].id }
    }),
    prisma.shopService.create({
      data: { shopId: shops[0].id, serviceId: services[2].id }
    }),
    prisma.shopService.create({
      data: { shopId: shops[1].id, serviceId: services[0].id }
    }),
    prisma.shopService.create({
      data: { shopId: shops[1].id, serviceId: services[1].id }
    })
  ]);

  // Create order statuses
  const orderStatuses = await Promise.all([
    prisma.orderStatus.create({
      data: { status: 'New', description: 'New order received', color: 'red' }
    }),
    prisma.orderStatus.create({
      data: { status: 'InKitchen', description: 'Order in kitchen', color: 'orange' }
    }),
    prisma.orderStatus.create({
      data: { status: 'Cooking', description: 'Order being cooked', color: 'yellow' }
    }),
    prisma.orderStatus.create({
      data: { status: 'Packaging', description: 'Order being packaged', color: 'blue' }
    }),
    prisma.orderStatus.create({
      data: { status: 'OnDelivery', description: 'Order out for delivery', color: 'purple' }
    }),
    prisma.orderStatus.create({
      data: { status: 'Delivered', description: 'Order delivered', color: 'green' }
    }),
    prisma.orderStatus.create({
      data: { status: 'NotDelivered', description: 'Order not delivered', color: 'black' }
    })
  ]);

  // Create payment methods
  const paymentMethods = await Promise.all([
    prisma.paymentMethod.create({
      data: { method: 'Cash', description: 'Pay on delivery' }
    }),
    prisma.paymentMethod.create({
      data: { method: 'CreditCard', description: 'Pay with credit card' }
    }),
    prisma.paymentMethod.create({
      data: { method: 'Online', description: 'Pay online' }
    })
  ]);

  // Create employees
  const hashedPassword = await bcrypt.hash('password123', 12);
  
  const employees = await Promise.all([
    prisma.employee.create({
      data: {
        firstName: 'Ahmed',
        lastName: 'Mohammed',
        nationalId: '1234567891',
        email: 'ahmed@alquds.com',
        phone: '+970599111111',
        address: 'Gaza City',
        username: 'ahmed_manager',
        password: hashedPassword,
        shopId: shops[0].id,
        jobTitleId: jobTitles[0].id
      }
    }),
    prisma.employee.create({
      data: {
        firstName: 'Mahmoud',
        lastName: 'Khalil',
        nationalId: '1234567892',
        email: 'mahmoud@alquds.com',
        phone: '+970599222222',
        address: 'Gaza City',
        username: 'mahmoud_chief',
        password: hashedPassword,
        shopId: shops[0].id,
        jobTitleId: jobTitles[1].id
      }
    }),
    prisma.employee.create({
      data: {
        firstName: 'Yousef',
        lastName: 'Ali',
        nationalId: '1234567890',
        email: 'yousef@alquds.com',
        phone: '+970599333333',
        address: 'Gaza City',
        username: 'yousef_delivery',
        password: hashedPassword,
        shopId: shops[0].id,
        jobTitleId: jobTitles[2].id
      }
    })
  ]);

  // Create customers
  const customers = await Promise.all([
    prisma.customer.create({
      data: {
        firstName: 'Mohammed',
        lastName: 'Abdullah',
        nationalId: '9876543210',
        email: 'mohammed@email.com',
        phone: '+970599444444',
        address: 'Al Remal Street, Gaza',
        username: 'mohammed_customer',
        password: hashedPassword,
        areaId: areas[0].id,
        cityId: cities[0].id
      }
    }),
    prisma.customer.create({
      data: {
        firstName: 'Fatima',
        lastName: 'Salem',
        nationalId: '9876543211',
        email: 'fatima@email.com',
        phone: '+970599555555',
        address: 'Al Naser Avenue, Gaza',
        username: 'fatima_customer',
        password: hashedPassword,
        areaId: areas[1].id,
        cityId: cities[0].id
      }
    })
  ]);

  console.log('Seeding finished.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
