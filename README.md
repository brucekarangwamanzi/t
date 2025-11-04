# 🚀 Tuma-Africa Link Cargo Backend

A production-ready Node.js backend for Tuma-Africa Link Cargo, a Rwanda-based logistics platform connecting African buyers with Chinese e-commerce stores.

## 📋 Features

- **Authentication & Authorization**: JWT-based auth with role-based access control
- **Order Management**: Complete order lifecycle from creation to delivery
- **Real-time Chat**: Socket.IO powered customer support system
- **File Upload**: Multi-format file handling with image processing
- **Admin Dashboard**: Comprehensive admin panel with analytics
- **Employee Management**: Staff management with permissions
- **Settings Management**: Configurable business settings
- **Analytics**: Business intelligence and reporting
- **Email Notifications**: Automated email updates
- **Rate Limiting**: API protection and abuse prevention
- **Security**: Helmet, CORS, input validation, and sanitization

## 🛠️ Tech Stack

- **Runtime**: Node.js 18+ with ES Modules
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT + bcrypt
- **File Upload**: Multer + Sharp for image processing
- **Real-time**: Socket.IO
- **Validation**: express-validator
- **Security**: Helmet, CORS, rate limiting
- **Process Management**: PM2
- **Email**: Nodemailer

## 📁 Project Structure

```
tuma-backend/
├── src/
│   ├── config/
│   │   └── db.js                 # Database configuration
│   ├── controllers/
│   │   ├── authController.js     # Authentication logic
│   │   ├── orderController.js    # Order management
│   │   ├── chatController.js     # Chat/support system
│   │   ├── adminController.js    # Admin operations
│   │   └── fileController.js     # File upload/management
│   ├── middleware/
│   │   ├── authMiddleware.js     # JWT authentication
│   │   └── uploadMiddleware.js   # File upload handling
│   ├── models/
│   │   ├── User.js              # User schema
│   │   ├── Order.js             # Order schema
│   │   ├── Chat.js              # Chat schema
│   │   ├── Employee.js          # Employee schema
│   │   ├── AdminSettings.js     # Settings schema
│   │   ├── FileUpload.js        # File schema
│   │   └── Analytics.js         # Analytics schema
│   ├── routes/
│   │   ├── authRoutes.js        # Auth endpoints
│   │   ├── orderRoutes.js       # Order endpoints
│   │   ├── chatRoutes.js        # Chat endpoints
│   │   ├── adminRoutes.js       # Admin endpoints
│   │   └── fileRoutes.js        # File endpoints
│   ├── utils/
│   │   └── helpers.js           # Utility functions
│   └── server.js                # Main application file
├── uploads/                     # File storage directory
├── logs/                        # Application logs
├── package.json
├── .env.example
├── ecosystem.config.js          # PM2 configuration
└── README.md
```

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ 
- MongoDB (local or Atlas)
- PM2 (for production)

### Installation

1. **Clone and setup**:
```bash
git clone <repository-url>
cd tuma-backend
npm install
```

2. **Environment configuration**:
```bash
cp .env.example .env
# Edit .env with your configuration
```

3. **Start development server**:
```bash
npm run dev
```

4. **Start production server**:
```bash
npm start
# or with PM2
npm run pm2:start
```

## ⚙️ Environment Variables

Create a `.env` file based on `.env.example`:

```env
# Server Configuration
NODE_ENV=production
PORT=5000
HOST=0.0.0.0

# Database
MONGODB_URI=mongodb://localhost:27017/tuma-africa

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=7d

# Email Configuration (Optional)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password

# File Upload
UPLOAD_PATH=./uploads
MAX_FILE_SIZE=10485760
ALLOWED_FILE_TYPES=jpg,jpeg,png,pdf,doc,docx

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# Admin Configuration
ADMIN_EMAIL=admin@tuma-africa.com
ADMIN_PASSWORD=change-this-secure-password

# Business Settings
DEFAULT_CURRENCY=RWF
USD_TO_RWF_RATE=1300
SHIPPING_RATE_PER_KG=2500
```

## 🌐 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update profile
- `PUT /api/auth/change-password` - Change password
- `POST /api/auth/refresh-token` - Refresh JWT token
- `POST /api/auth/logout` - Logout

### Orders
- `POST /api/orders` - Create new order
- `GET /api/orders` - Get orders (with filtering)
- `GET /api/orders/:id` - Get single order
- `PUT /api/orders/:id` - Update order (staff only)
- `PUT /api/orders/:id/cancel` - Cancel order
- `GET /api/orders/stats` - Order statistics (staff only)

### Chat/Support
- `POST /api/chats` - Create new chat
- `GET /api/chats` - Get chats
- `GET /api/chats/:id` - Get single chat
- `POST /api/chats/:id/messages` - Send message
- `PUT /api/chats/:id` - Update chat (staff only)
- `POST /api/chats/:id/rate` - Rate chat experience
- `GET /api/chats/stats` - Chat statistics (staff only)

### Admin
- `GET /api/admin/dashboard` - Dashboard overview
- `GET /api/admin/users` - User management
- `PUT /api/admin/users/:id` - Update user
- `DELETE /api/admin/users/:id` - Delete user
- `GET /api/admin/employees` - Employee management
- `POST /api/admin/employees` - Create employee
- `PUT /api/admin/employees/:id` - Update employee
- `GET /api/admin/settings` - Get settings
- `PUT /api/admin/settings` - Update settings
- `GET /api/admin/analytics` - Get analytics
- `POST /api/admin/analytics/generate` - Generate analytics

### Files
- `POST /api/files/upload` - Upload files
- `GET /api/files` - Get files
- `GET /api/files/:id` - Get single file
- `GET /api/files/:id/download` - Download file
- `PUT /api/files/:id` - Update file metadata
- `DELETE /api/files/:id` - Delete file
- `POST /api/files/:id/restore` - Restore deleted file (admin)
- `GET /api/files/stats` - File statistics (staff)

### Utility
- `GET /api/health` - Health check
- `GET /api` - API information

## 🚀 Deployment

### VPS Deployment (Ubuntu)

1. **Server setup**:
```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js 18+
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install MongoDB
wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list
sudo apt-get update
sudo apt-get install -y mongodb-org

# Start MongoDB
sudo systemctl start mongod
sudo systemctl enable mongod

# Install PM2 globally
sudo npm install -g pm2
```

2. **Deploy application**:
```bash
# Clone repository
git clone <your-repo-url>
cd tuma-backend

# Install dependencies
npm install --production

# Setup environment
cp .env.example .env
# Edit .env with production values

# Create upload directories
mkdir -p uploads/images uploads/documents logs

# Start with PM2
npm run pm2:start

# Setup PM2 startup
pm2 startup
pm2 save
```

3. **Nginx configuration** (optional):
```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### Docker Deployment

1. **Create Dockerfile**:
```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

RUN mkdir -p uploads/images uploads/documents logs

EXPOSE 5000

CMD ["npm", "start"]
```

2. **Docker Compose**:
```yaml
version: '3.8'
services:
  app:
    build: .
    ports:
      - "5000:5000"
    environment:
      - NODE_ENV=production
      - MONGODB_URI=mongodb://mongo:27017/tuma-africa
    depends_on:
      - mongo
    volumes:
      - ./uploads:/app/uploads
      - ./logs:/app/logs

  mongo:
    image: mongo:6.0
    ports:
      - "27017:27017"
    volumes:
      - mongo_data:/data/db

volumes:
  mongo_data:
```

### Cloud Deployment

#### AWS EC2
- Use the VPS deployment guide
- Configure security groups for ports 80, 443, 5000
- Use AWS RDS for MongoDB or MongoDB Atlas

#### DigitalOcean Droplet
- Use the VPS deployment guide
- Configure firewall rules
- Use managed MongoDB database

#### Render/Railway
- Connect GitHub repository
- Set environment variables
- Use MongoDB Atlas for database

## 🔧 Configuration

### Database Setup

**Local MongoDB**:
```bash
# Start MongoDB
sudo systemctl start mongod

# Create database and user
mongo
use tuma-africa
db.createUser({
  user: "tuma-user",
  pwd: "secure-password",
  roles: ["readWrite"]
})
```

**MongoDB Atlas**:
1. Create cluster at mongodb.com
2. Create database user
3. Whitelist IP addresses
4. Get connection string

### Email Configuration

**Gmail Setup**:
1. Enable 2-factor authentication
2. Generate app password
3. Use app password in EMAIL_PASS

### File Storage

**Local Storage** (default):
- Files stored in `./uploads` directory
- Automatic directory creation
- Image processing with Sharp

**AWS S3** (optional):
```env
AWS_ACCESS_KEY_ID=your-access-key
AWS_SECRET_ACCESS_KEY=your-secret-key
AWS_REGION=us-east-1
AWS_BUCKET_NAME=your-bucket
```

**Cloudinary** (optional):
```env
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
```

## 📊 Monitoring

### PM2 Monitoring
```bash
# View logs
pm2 logs tuma-backend

# Monitor processes
pm2 monit

# Restart application
pm2 restart tuma-backend

# View process info
pm2 info tuma-backend
```

### Health Checks
- Endpoint: `GET /api/health`
- Returns server status and database connectivity
- Use for load balancer health checks

## 🔒 Security

- **JWT Authentication**: Secure token-based auth
- **Password Hashing**: bcrypt with salt rounds
- **Rate Limiting**: Prevents API abuse
- **Input Validation**: express-validator for all inputs
- **CORS**: Configurable cross-origin requests
- **Helmet**: Security headers
- **File Upload**: Type and size restrictions

## 🧪 Testing

```bash
# Run tests (if implemented)
npm test

# Test API endpoints
curl http://localhost:5000/api/health
```

## 📝 License

MIT License - see LICENSE file for details.

## 🤝 Support

For support and questions:
- Email: support@tuma-africa.com
- Documentation: [API Docs](https://api.tuma-africa.com/docs)
- Issues: GitHub Issues

## 🔄 Updates

To update the application:
```bash
git pull origin main
npm install
pm2 restart tuma-backend
```

---

**Built with ❤️ for Tuma-Africa Link Cargo**