# E-Commerce API

## Overview
This project is a comprehensive RESTful API for an E-Commerce platform built with Node.js, Express, and MongoDB. It provides a complete solution for online shopping with features like user authentication, product management, shopping cart, wishlist, order processing, and payment integration.

## Features
- **User Management**: Registration, login, profile management, and password reset via email
- **Product Management**: CRUD operations for products with image upload support
- **Category & Brand Management**: Organize products with categories and brands
- **Shopping Cart**: Add, remove, update quantities, and clear cart items
- **Wishlist**: Save favorite products for later purchase
- **Order Management**: Create orders from cart, track order status, and order history
- **Payment Integration**: Stripe payment processing with webhook support
- **Reviews System**: Product reviews and ratings
- **Image Upload**: Cloudinary integration for product, category, brand, and user images
- **Role-based Access Control**: User and admin roles with appropriate permissions
- **Input Validation**: Comprehensive validation using express-validator
- **Error Handling**: Centralized error handling with proper HTTP status codes
- **Rate Limiting**: API rate limiting for security
- **Email Notifications**: Password reset and order confirmation emails

## Technologies Used
- **Backend**: Node.js, Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **Security**: bcrypt for password hashing, express-rate-limit
- **Validation**: express-validator
- **File Upload**: multer with Cloudinary integration
- **Payment**: Stripe API
- **Email**: Nodemailer
- **Development**: nodemon for development server
- **Logging**: morgan for HTTP request logging
- **CORS**: Cross-origin resource sharing support

## Folder Structure
```
E-Commerce_API/
│
├── config/                # Configuration files (DB, JWT, cloudinary)
├── controllers/           # Route controllers
├── middlewares/           # Custom middleware (auth, validation)
├── models/                # Mongoose models (User, Product, etc.)
├── routes/                # Express route definitions
├── utils/                 # Utility functions (error, email, upload images, validations)
├── index.js               # Entry point
├── package.json           # Project metadata and scripts
```

### Auth
- `POST /api/v1/auth/register` — Register a new user (supports image upload)
- `POST /api/v1/auth/login` — Login and get JWT token
- `POST /api/v1/auth/forgot-password` — Request password reset code
- `POST /api/v1/auth/verify-reset-code` — Verify reset code
- `POST /api/v1/auth/reset-password` — Reset password
- `PUT /api/v1/auth/update-profile` — Update user profile (protected)
- `GET /api/v1/auth/profile` — Get user profile (protected)
- `DELETE /api/v1/auth/delete-me` — Delete own account (protected)

### Products
- `GET /api/v1/products` — List all products
- `POST /api/v1/products` — Create a product (admin, supports image upload)
- `GET /api/v1/products/:id` — Get product by ID
- `PUT /api/v1/products/:id` — Update product (admin, supports image upload)
- `DELETE /api/v1/products/:id` — Delete product (admin)

### Categories
- `GET /api/v1/categories` — List all categories
- `POST /api/v1/categories` — Create a category (admin, supports image upload)
- `GET /api/v1/categories/:id` — Get category by ID
- `PUT /api/v1/categories/:id` — Update category (admin, supports image upload)
- `DELETE /api/v1/categories/:id` — Delete category (admin)

### Brands
- `GET /api/v1/brands` — List all brands
- `POST /api/v1/brands` — Create a brand (admin, supports image upload)
- `GET /api/v1/brands/:id` — Get brand by ID
- `PUT /api/v1/brands/:id` — Update brand (admin, supports image upload)
- `DELETE /api/v1/brands/:id` — Delete brand (admin)

### Cart
- `GET /api/v1/cart` — Get user's cart (user only)
- `POST /api/v1/cart/add` — Add item to cart (user only)
- `PUT /api/v1/cart/update/:productId` — Update item quantity in cart (user only)
- `DELETE /api/v1/cart/remove/:productId` — Remove item from cart (user only)
- `DELETE /api/v1/cart/clear` — Clear entire cart (user only)

### Wishlist
- `GET /api/v1/wishlist` — Get user's wishlist (user only)
- `POST /api/v1/wishlist/add` — Add product to wishlist (user only)
- `POST /api/v1/wishlist/remove` — Remove product from wishlist (user only)

### Orders
- `POST /api/v1/orders` — Create a new order from the user's cart (user/admin)
- `GET /api/v1/orders/my-orders` — Get logged-in user's orders (user/admin)
- `GET /api/v1/orders` — Get all orders (admin only)
- `GET /api/v1/orders/:id` — Get order by ID (user/admin, only owner or admin)
- `PUT /api/v1/orders/:id` — Update order status (admin only)
- `PUT /api/v1/orders/cancel/:id` — User cancels their order (user/admin)
- `DELETE /api/v1/orders/:id` — Delete order (admin only)

### Payments
- `POST /api/v1/payments/checkout-session` — Create Stripe checkout session (user/admin)
- `POST /api/v1/payments/webhook` — Stripe webhook endpoint (for payment confirmations)

### Reviews
- `GET /api/v1/products/:productId/reviews` — Get all reviews for a product
- `POST /api/v1/products/:productId/reviews` — Create a new review (user only)
- `PUT /api/v1/products/:productId/reviews/:id` — Update a review (user only)
- `DELETE /api/v1/products/:productId/reviews/:id` — Delete a review (user/admin)

## Image Upload

Image upload is supported for products, categories, brands (on create and update), and user registration. The API uses `multer` for handling multipart/form-data and can be integrated with Cloudinary for cloud storage.

**How to upload an image:**
- Send a `multipart/form-data` request with the image file in the `image` field.
- On success, the API will store the image URL in the database and return it in the response.

**Example (using Postman):**
- Set request type to `POST` or `PUT` as needed.
- In the body, select `form-data` and add a key named `image` of type `File`.
- Add other required fields as needed.

**Note:** For user registration, image upload is only supported on the `/register` endpoint.

## Authentication
- JWT tokens are required for protected routes. Send the token in the `Authorization` header as `Bearer <token>`.
- Tokens expire after 90 days by default (configurable via `JWT_EXPIRES_IN`).

## API Response Examples

### Success Response
```json
{
  "status": "success",
  "data": {
    "user": {
      "id": "64a1b2c3d4e5f6789abcdef0",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "user"
    }
  }
}
```

### Error Response
```json
{
  "status": "error",
  "message": "Validation failed",
  "errors": [
    {
      "field": "email",
      "message": "Please provide a valid email address"
    }
  ]
}
```

### Pagination Response
```json
{
  "status": "success",
  "results": 25,
  "pagination": {
    "currentPage": 1,
    "totalPages": 3,
    "limit": 10,
    "total": 25
  },
  "data": [...]
}
```

## Error Handling
- All input data is validated using express-validator
- Errors are returned in JSON format with appropriate HTTP status codes
- Common HTTP status codes used:
  - `200` - Success
  - `201` - Created
  - `400` - Bad Request (validation errors)
  - `401` - Unauthorized (invalid/missing token)
  - `403` - Forbidden (insufficient permissions)
  - `404` - Not Found
  - `409` - Conflict (duplicate data)
  - `500` - Internal Server Error

## Rate Limiting
- API requests are rate-limited to prevent abuse
- Default limits: 100 requests per 15 minutes per IP
- Rate limit headers are included in responses:
  - `X-RateLimit-Limit`: Maximum requests allowed
  - `X-RateLimit-Remaining`: Remaining requests in current window
  - `X-RateLimit-Reset`: Time when the rate limit resets

## Environment Variables

Create a `.env` file in the root directory with the following variables:

```env
# Server Configuration
PORT=3000
NODE_ENV=development

# Database
MONGO_URL=mongodb://localhost:27017/ecommerce-api

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=90d

# Cloudinary Configuration (for image uploads)
CLOUDINARY_CLOUD_NAME=your-cloudinary-cloud-name
CLOUDINARY_API_KEY=your-cloudinary-api-key
CLOUDINARY_API_SECRET=your-cloudinary-api-secret

# Email Configuration (for password reset)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password

# Stripe Configuration (for payments)
STRIPE_SECRET_KEY=sk_test_your-stripe-secret-key
STRIPE_WEBHOOK_SECRET=whsec_your-webhook-secret
```

## Getting Started

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or cloud instance)
- Cloudinary account (for image storage)
- Stripe account (for payments)
- Email service (Gmail recommended)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd E-Commerce_API
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   - Copy the `.env` example above
   - Fill in your actual values for each service

4. **Start the development server**
   ```bash
   npm run start:dev
   ```

5. **Start the production server**
   ```bash
   npm run start:prod
   ```

The server will start on `http://localhost:3000` (or your specified PORT).

## API Testing

### Using Postman
1. Import the API collection (if available)
2. Set up environment variables in Postman:
   - `base_url`: `http://localhost:3000/api/v1`
   - `token`: Your JWT token (for protected routes)

### Using cURL Examples

**Register a new user:**
```bash
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123"
  }'
```

**Login:**
```bash
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

**Get products (with authentication):**
```bash
curl -X GET http://localhost:3000/api/v1/products \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## Project Structure Details

### Models
- **User**: User authentication and profile data
- **Product**: Product information with images and pricing
- **Category**: Product categorization
- **Brand**: Product branding
- **Cart**: Shopping cart items for users
- **Wishlist**: User's favorite products
- **Order**: Order management and tracking
- **Review**: Product reviews and ratings

### Middleware
- **Authentication**: JWT token verification
- **Authorization**: Role-based access control
- **Validation**: Input validation using express-validator
- **Error Handling**: Centralized error management
- **File Upload**: Image upload handling with multer

### Controllers
Each controller handles specific business logic for its respective domain:
- Authentication operations
- CRUD operations for products, categories, brands
- Cart and wishlist management
- Order processing
- Payment integration
- Review management

## Deployment

### Production Considerations
1. Set `NODE_ENV=production`
2. Use a production MongoDB instance (MongoDB Atlas recommended)
3. Configure proper CORS settings
4. Set up SSL/HTTPS
5. Configure proper logging
6. Set up monitoring and error tracking
7. Use environment-specific configuration

### Docker Support (Optional)
You can containerize the application using Docker:

```dockerfile
FROM node:16-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines
- Follow the existing code style
- Add proper error handling
- Include input validation
- Write meaningful commit messages
- Test your changes thoroughly
- Update documentation as needed

## Support

If you encounter any issues or have questions:

1. Check the existing issues in the repository
2. Create a new issue with detailed information
3. Include error messages and steps to reproduce
4. Provide your environment details (Node.js version, OS, etc.)

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- Express.js team for the amazing framework
- MongoDB team for the database solution
- Stripe for payment processing
- Cloudinary for image management
- All contributors who helped improve this project