# Grocery Delivery App - Deployment Guide

## Deployed Architecture

This project is deployed on:
- **Backend:** Render (Docker container)
- **Database:** Neon PostgreSQL (free tier)
- **Frontend:** Can be deployed separately to Vercel/Netlify

## Environment Variables

### Database (Neon PostgreSQL)
```
SPRING_DATASOURCE_URL=jdbc:postgresql://[host]:5432/[database]?ssl=true&sslmode=require
SPRING_DATASOURCE_USERNAME=[username]
SPRING_DATASOURCE_PASSWORD=[password]
```

### JWT Authentication
```
JWT_SECRET=[64+ character random string - MUST be kept secret]
JWT_EXPIRATION=86400000  # 24 hours in milliseconds
```

### Application Settings
```
SPRING_PROFILES_ACTIVE=prod
PORT=8080
FRONTEND_URL=http://localhost:5173  # Update when frontend is deployed
```

## Local Development

### Prerequisites
- Java 17+
- Maven 3.9+
- PostgreSQL 12+
- Node.js 18+

### Backend Setup
```bash
cd backend
export JAVA_HOME=$(/usr/libexec/java_home -v 17)
mvn clean package
mvn spring-boot:run
```

Backend runs on: `http://localhost:8080`

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

Frontend runs on: `http://localhost:5173`

### Database (Local)
```bash
# Create database
createdb grocery_delivery

# Spring Boot will auto-create tables (ddl-auto=update)
```

## Docker Deployment

### Build Docker Image
```bash
docker build -f backend/Dockerfile -t grocery-delivery-app .
```

### Run Locally with Docker
```bash
docker run -p 8080:8080 \
  -e SPRING_DATASOURCE_URL=jdbc:postgresql://host.docker.internal:5432/grocery_delivery \
  -e SPRING_DATASOURCE_USERNAME=postgres \
  -e SPRING_DATASOURCE_PASSWORD=postgres \
  -e JWT_SECRET=your-secret-key \
  -e SPRING_PROFILES_ACTIVE=prod \
  grocery-delivery-app
```

## Render Deployment

### Automatic Deployment
1. Push code to GitHub
2. Render automatically builds and deploys on each push
3. Watch the deployment logs in Render dashboard

### Manual Deployment
1. Go to https://render.com/
2. Connect GitHub repository
3. Create new Web Service
4. Select Docker runtime
5. Configure environment variables (see render.yaml)
6. Deploy

### Monitoring
- Render Dashboard: https://dashboard.render.com/
- Application Logs: Available in Render dashboard
- Database: Neon Console

## API Endpoints

### Public Endpoints
```
GET  /api/products              - List all products
GET  /api/products/{id}         - Get product details
GET  /api/categories            - List all categories
GET  /api/health                - Health check
```

### Authentication
```
POST /api/auth/register         - Register new user
POST /api/auth/login            - Login and get JWT token
```

### Customer Endpoints (Requires USER role)
```
GET    /api/cart                - Get cart items
POST   /api/cart                - Add to cart
PUT    /api/cart/{id}           - Update cart item
DELETE /api/cart/{id}           - Remove from cart
GET    /api/orders              - Get user orders
POST   /api/orders              - Create new order
```

### Seller/Admin Endpoints (Requires SELLER role)
```
POST   /api/admin/products      - Create product
PUT    /api/admin/products/{id} - Update product
DELETE /api/admin/products/{id} - Delete product
```

## Demo Accounts

### Customer Account
- Email: `customer@test.com`
- Password: `customer123`

### Seller Account
- Email: `admin@grocery.com`
- Password: `admin123`

## Troubleshooting

### Application won't start
- Check environment variables are set
- Verify database connection string
- Check JWT_SECRET is set
- Review logs in Render dashboard

### Database connection failed
- Verify Neon database is running
- Check connection string format
- Ensure sslmode=require is set
- Verify username/password are correct

### CORS errors
- Update FRONTEND_URL environment variable
- Ensure frontend URL is whitelisted in SecurityConfig

### High database usage
- Check if too many connections are open
- Review database connection pool settings
- Monitor query performance

## Production Considerations

### Security
- ✅ JWT secrets stored as environment variables
- ✅ HTTPS enforced (Render provides SSL)
- ✅ Database password stored as secret variable
- ✅ CORS properly configured
- ✅ SQL injection prevention (using JPA)
- ⚠️ Razorpay test keys in demo (use production keys for real payments)

### Performance
- ⚠️ Free tier Render instances spin down after 15 minutes of inactivity
- ⚠️ First request after spin-down takes ~30 seconds
- ⚠️ Neon free tier has 0.5GB storage limit
- Consider upgrading for production use

### Backup & Recovery
- Neon provides automatic backups
- Download backups from Neon console
- Database migrations are automatic (ddl-auto=update)

## Deployment Status

### Current Setup
- ✅ Backend: Ready for Render deployment
- ✅ Database: Configured for Neon
- ✅ Docker: Multi-stage build configured
- ✅ Environment: Production profile created
- ⏳ Frontend: Ready to deploy separately

### Next Steps
1. Deploy to Render
2. Configure frontend deployment
3. Connect frontend to backend API
4. Test live application
5. Monitor logs and performance

## Support & Documentation

- Spring Boot: https://spring.io/projects/spring-boot
- Render: https://render.com/docs
- Neon: https://neon.tech/docs
- PostgreSQL: https://www.postgresql.org/docs/

## License

This project is provided as-is for educational and development purposes.
