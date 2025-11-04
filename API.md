# 📚 Tuma-Africa Link Cargo API Documentation

## 🌐 Base URL
```
Development: http://localhost:5000/api
Production: https://your-domain.com/api
```

## 🔐 Authentication

All protected endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

### Get Token
Login or register to receive a JWT token that expires in 7 days.

---

## 📋 API Endpoints

### 🔐 Authentication Endpoints

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john.doe@example.com",
  "phone": "+250788123456",
  "password": "password123",
  "address": {
    "street": "KG 15 Ave",
    "city": "Kigali",
    "province": "Kigali City",
    "country": "Rwanda"
  }
}
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "_id": "...",
      "firstName": "John",
      "lastName": "Doe",
      "email": "john.doe@example.com",
      "role": "customer"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

#### Login User
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john.doe@example.com",
  "password": "password123"
}
```

#### Get Profile
```http
GET /api/auth/profile
Authorization: Bearer <token>
```

#### Update Profile
```http
PUT /api/auth/profile
Authorization: Bearer <token>
Content-Type: application/json

{
  "firstName": "John Updated",
  "phone": "+250788999999"
}
```

#### Change Password
```http
PUT /api/auth/change-password
Authorization: Bearer <token>
Content-Type: application/json

{
  "currentPassword": "oldpassword",
  "newPassword": "newpassword123"
}
```

---

### 📦 Order Endpoints

#### Create Order
```http
POST /api/orders
Authorization: Bearer <token>
Content-Type: application/json

{
  "items": [
    {
      "productName": "Wireless Headphones",
      "productUrl": "https://www.alibaba.com/product/headphones",
      "quantity": 2,
      "unitPrice": 25000,
      "totalPrice": 50000,
      "specifications": "Black, Bluetooth 5.0",
      "weight": 0.5
    }
  ],
  "deliveryAddress": {
    "street": "KG 15 Ave",
    "city": "Kigali",
    "province": "Kigali City",
    "country": "Rwanda",
    "contactPhone": "+250788123456"
  },
  "shippingMethod": "air",
  "notes": "Handle with care"
}
```

#### Get Orders
```http
GET /api/orders?page=1&limit=10&status=pending
Authorization: Bearer <token>
```

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10, max: 100)
- `status` (optional): Filter by status
- `startDate` (optional): Filter from date (ISO format)
- `endDate` (optional): Filter to date (ISO format)

#### Get Single Order
```http
GET /api/orders/:id
Authorization: Bearer <token>
```

#### Update Order (Staff Only)
```http
PUT /api/orders/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "confirmed",
  "statusNotes": "Order confirmed and processing",
  "shippingDetails": {
    "trackingNumber": "TMA123456789"
  }
}
```

#### Cancel Order
```http
PUT /api/orders/:id/cancel
Authorization: Bearer <token>
Content-Type: application/json

{
  "reason": "Customer requested cancellation"
}
```

#### Order Statistics (Staff Only)
```http
GET /api/orders/stats?startDate=2024-01-01&endDate=2024-12-31
Authorization: Bearer <token>
```

---

### 💬 Chat/Support Endpoints

#### Create Chat
```http
POST /api/chats
Authorization: Bearer <token>
Content-Type: application/json

{
  "subject": "Question about my order",
  "chatType": "order_support",
  "orderId": "order_id_here",
  "priority": "medium",
  "initialMessage": "I have a question about the delivery time for my order."
}
```

#### Get Chats
```http
GET /api/chats?page=1&limit=10&status=open
Authorization: Bearer <token>
```

#### Get Single Chat
```http
GET /api/chats/:id
Authorization: Bearer <token>
```

#### Send Message
```http
POST /api/chats/:id/messages
Authorization: Bearer <token>
Content-Type: application/json

{
  "content": "Thank you for the update!",
  "messageType": "text"
}
```

#### Update Chat (Staff Only)
```http
PUT /api/chats/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "resolved",
  "assignedTo": "employee_id_here"
}
```

#### Rate Chat
```http
POST /api/chats/:id/rate
Authorization: Bearer <token>
Content-Type: application/json

{
  "rating": 5,
  "feedback": "Excellent customer service!"
}
```

---

### 📎 File Upload Endpoints

#### Upload Files
```http
POST /api/files/upload
Authorization: Bearer <token>
Content-Type: multipart/form-data

files: [file1, file2, ...]
relatedModel: "Order"
relatedId: "order_id_here"
```

#### Get Files
```http
GET /api/files?page=1&limit=10&fileType=image
Authorization: Bearer <token>
```

#### Download File
```http
GET /api/files/:id/download
Authorization: Bearer <token>
```

#### Update File
```http
PUT /api/files/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "originalName": "new-filename.jpg",
  "isPublic": false
}
```

#### Delete File
```http
DELETE /api/files/:id
Authorization: Bearer <token>
```

---

### 👨‍💼 Admin Endpoints

#### Dashboard Overview
```http
GET /api/admin/dashboard
Authorization: Bearer <admin-token>
```

#### User Management
```http
GET /api/admin/users?page=1&limit=10&role=customer
Authorization: Bearer <admin-token>
```

#### Update User
```http
PUT /api/admin/users/:id
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "role": "employee",
  "isActive": true
}
```

#### Employee Management
```http
GET /api/admin/employees
POST /api/admin/employees
PUT /api/admin/employees/:id
Authorization: Bearer <admin-token>
```

#### Settings Management
```http
GET /api/admin/settings
PUT /api/admin/settings
Authorization: Bearer <admin-token>
```

#### Analytics
```http
GET /api/admin/analytics?startDate=2024-01-01&endDate=2024-12-31&type=daily
Authorization: Bearer <admin-token>
```

---

## 📊 Response Format

### Success Response
```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": {
    // Response data here
  },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error description",
  "errors": [
    {
      "field": "email",
      "message": "Email is required"
    }
  ],
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### Paginated Response
```json
{
  "success": true,
  "message": "Data retrieved successfully",
  "data": {
    "items": [...],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 100,
      "pages": 10
    }
  }
}
```

---

## 🔒 User Roles & Permissions

### Customer
- Create and manage own orders
- Access own chat conversations
- Upload files related to own orders
- View own profile and update it

### Employee
- View and update all orders
- Access all chat conversations
- Respond to customer inquiries
- View customer information
- Access basic analytics

### Admin
- Full access to all endpoints
- User and employee management
- System settings configuration
- Advanced analytics and reporting
- File management for all users

---

## 📈 Order Status Flow

```
pending → confirmed → purchased → shipped_china → in_transit → 
arrived_rwanda → customs_clearance → ready_pickup → delivered
```

**Status Descriptions:**
- `pending`: Order created, awaiting confirmation
- `confirmed`: Order confirmed by staff
- `purchased`: Items purchased from supplier
- `shipped_china`: Package shipped from China
- `in_transit`: Package in transit to Rwanda
- `arrived_rwanda`: Package arrived in Rwanda
- `customs_clearance`: Package clearing customs
- `ready_pickup`: Package ready for customer pickup
- `delivered`: Package delivered to customer
- `cancelled`: Order cancelled

---

## 🚨 Error Codes

| Code | Description |
|------|-------------|
| 400 | Bad Request - Invalid input data |
| 401 | Unauthorized - Invalid or missing token |
| 403 | Forbidden - Insufficient permissions |
| 404 | Not Found - Resource not found |
| 409 | Conflict - Resource already exists |
| 422 | Validation Error - Input validation failed |
| 429 | Too Many Requests - Rate limit exceeded |
| 500 | Internal Server Error - Server error |

---

## 🔄 Real-time Features (Socket.IO)

### Connection
```javascript
const socket = io('http://localhost:5000', {
  auth: {
    token: 'your-jwt-token'
  }
});
```

### Events

#### Join Chat Room
```javascript
socket.emit('join_chat', chatId);
```

#### Listen for New Messages
```javascript
socket.on('new_message', (data) => {
  console.log('New message:', data.message);
});
```

#### Typing Indicators
```javascript
// Send typing status
socket.emit('typing', {
  chatId: 'chat_id',
  userId: 'user_id',
  isTyping: true
});

// Listen for typing status
socket.on('user_typing', (data) => {
  console.log('User typing:', data.userId, data.isTyping);
});
```

---

## 🧪 Testing

### Health Check
```bash
curl http://localhost:5000/api/health
```

### Run Test Script
```bash
npm run test
```

### Example cURL Commands

**Register:**
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Test",
    "lastName": "User",
    "email": "test@example.com",
    "phone": "+250788123456",
    "password": "password123"
  }'
```

**Login:**
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

**Get Orders:**
```bash
curl -X GET http://localhost:5000/api/orders \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

---

## 📞 Support

For API support and questions:
- **Email**: api-support@tuma-africa.com
- **Documentation**: [Full API Docs](https://api.tuma-africa.com/docs)
- **Status Page**: [API Status](https://status.tuma-africa.com)

---

**Happy coding! 🚀**