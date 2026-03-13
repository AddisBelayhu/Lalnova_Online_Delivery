# Delivery.PS - Online Food Ordering & Delivery System

A comprehensive online food ordering and delivery system built with React and Node.js, featuring real-time order tracking, intelligent scheduling algorithms, and multi-role user management.

## Features

### 🍽️ Customer Features
- Browse restaurants and menus
- Search and filter food items
- Add items to cart and place orders
- Real-time order tracking
- Order history and management
- Favorites and reviews
- Multiple payment options

### 🏪 Restaurant Management
- Shop profile management
- Menu management with categories
- Order processing and status updates
- Employee management
- Delivery route optimization
- Sales analytics

### 🚚 Delivery Features
- Real-time order tracking
- GPS-based location tracking
- Route optimization algorithm
- Delivery status updates
- Customer communication

### 📱 Admin Dashboard
- User management
- Restaurant verification
- System analytics
- Order monitoring
- Revenue tracking

## Tech Stack

### Frontend
- **React 18** - UI framework
- **React Router** - Navigation
- **Tailwind CSS** - Styling
- **React Query** - Data fetching
- **Lucide React** - Icons

### Backend
- **Node.js** - Runtime
- **Express.js** - Web framework
- **Prisma** - ORM
- **MySQL** - Database
- **JWT** - Authentication
- **Joi** - Validation

### Key Algorithms
- **Order Scheduling Algorithm** - Optimizes order preparation and delivery times
- **Delivery Route Optimization** - Calculates optimal delivery routes
- **Order Prioritization** - Intelligent order queue management

## Project Structure

```
delivery-ps/
├── client/                     # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/        # Reusable components
│   │   ├── pages/            # Page components
│   │   ├── context/          # React context
│   │   ├── hooks/            # Custom hooks
│   │   ├── services/         # API services
│   │   ├── utils/            # Utilities
│   │   └── assets/           # Images, icons
│   ├── package.json
│   └── tailwind.config.js
├── server/                    # Node.js backend
│   ├── controllers/          # Route controllers
│   ├── models/              # Database models
│   ├── routes/              # API routes
│   ├── middleware/          # Custom middleware
│   ├── utils/               # Utilities
│   ├── validations/         # Joi schemas
│   ├── prisma/              # Prisma schema
│   ├── package.json
│   └── server.js
├── mobile/                   # Android app (Java)
└── README.md
```

## Installation

### Prerequisites
- Node.js 16+
- MySQL 8.0+
- npm or yarn

### Backend Setup

1. Clone the repository
```bash
git clone <repository-url>
cd delivery-ps/server
```

2. Install dependencies
```bash
npm install
```

3. Set up environment variables
```bash
cp .env.example .env
```

4. Configure your database in `.env`:
```
DATABASE_URL="mysql://username:password@localhost:3306/delivery_ps"
JWT_SECRET="your-super-secret-jwt-key-here"
CLIENT_URL="http://localhost:3000"
PORT=5000
```

5. Set up the database
```bash
npm run prisma:migrate
npm run prisma:generate
npm run prisma:seed
```

6. Start the server
```bash
npm run dev
```

### Frontend Setup

1. Navigate to client directory
```bash
cd ../client
```

2. Install dependencies
```bash
npm install
```

3. Start the development server
```bash
npm start
```

## API Endpoints

### Authentication
- `POST /api/auth/register/customer` - Customer registration
- `POST /api/auth/register/employee` - Employee registration
- `POST /api/auth/login/customer` - Customer login
- `POST /api/auth/login/employee` - Employee login
- `POST /api/auth/logout` - Logout
- `GET /api/auth/me` - Get current user

### Shops
- `GET /api/shops` - Get all shops
- `GET /api/shops/:id` - Get shop details
- `GET /api/shops/categories` - Get shop categories
- `GET /api/shops/cities` - Get cities and areas
- `GET /api/shops/:id/meals` - Get shop menu

### Orders
- `POST /api/orders` - Create order
- `GET /api/orders/my-orders` - Get customer orders
- `GET /api/orders/:id` - Get order details
- `GET /api/orders/:id/track` - Track order
- `PATCH /api/orders/:id/status` - Update order status

### Customers
- `GET /api/customers/profile` - Get customer profile
- `PATCH /api/customers/profile` - Update profile
- `GET /api/customers/favorites` - Get favorites
- `POST /api/customers/favorites` - Add to favorites
- `POST /api/customers/reviews` - Add review

### Employees
- `GET /api/employees/shop/:id` - Get shop employees
- `POST /api/employees/shop/:id` - Add employee
- `GET /api/employees/delivery/orders` - Get delivery orders

### Tracking
- `POST /api/tracking/orders/:id` - Add tracking point
- `GET /api/tracking/orders/:id` - Get order tracking
- `GET /api/tracking/active-deliveries` - Get active deliveries

## Database Schema

The application uses a comprehensive database schema with the following main entities:

- **Users**: Customers and employees with role-based access
- **Shops**: Restaurant information and management
- **Meals**: Menu items with categories and pricing
- **Orders**: Order management with status tracking
- **Tracking**: Real-time order location tracking
- **Reviews**: Customer feedback system

## Order Scheduling Algorithm

The system implements an intelligent order scheduling algorithm that:

1. **Prioritizes Orders**: AT (scheduled) orders take priority over NOW orders when delivery times conflict
2. **Calculates Preparation Times**: Estimates total preparation time based on meal complexity
3. **Optimizes Kitchen Workflow**: Sequences orders to minimize kitchen bottlenecks
4. **Manages Delivery Routes**: Calculates optimal delivery paths for multiple orders

## Demo Credentials

### Customer
- Username: `mohammed_customer`
- Password: `password123`

### Manager
- Username: `ahmed_manager`
- Password: `password123`

### Chief
- Username: `mahmoud_chief`
- Password: `password123`

### Delivery Man
- Username: `yousef_delivery`
- Password: `password123`

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Support

For support and questions, please contact:
- Email: info@delivery.ps
- Phone: +970 599 123 456

---

**Delivery.PS** - Your trusted partner for food delivery in Palestine 🇵🇸
