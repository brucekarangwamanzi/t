# 🚀 Tuma-Africa Backend Deployment Guide

## ✅ Pre-Deployment Checklist

### Development Setup Complete ✅

- [x] Environment configured (.env file created)
- [x] Dependencies installed (npm install)
- [x] Development server running (npm run dev)
- [x] API endpoints tested and working
- [x] Database connection established
- [x] Authentication system functional

## 🌐 Production Deployment Options

### Option 1: VPS Deployment (Recommended)

**Supported Platforms:**

- Ubuntu 20.04+ LTS
- CentOS 8+
- Debian 11+
- Any Linux VPS with Node.js support

**Requirements:**

- Node.js 18+
- MongoDB (local or Atlas)
- PM2 process manager
- Nginx (optional, for reverse proxy)

**Quick Deploy Commands:**

```bash
# 1. Server Setup
sudo apt update && sudo apt upgrade -y
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs
sudo npm install -g pm2

# 2. Deploy Application
git clone <your-repo>
cd tuma-backend
npm install --production
cp .env.example .env
# Edit .env with production values
npm run pm2:start

# 3. Setup Auto-restart
pm2 startup
pm2 save
```

### Option 2: Cloud Platforms

#### Render.com

1. Connect GitHub repository
2. Set build command: `npm install`
3. Set start command: `npm start`
4. Add environment variables
5. Deploy

#### Railway.app

1. Connect GitHub repository
2. Add MongoDB Atlas database
3. Set environment variables
4. Deploy automatically

#### DigitalOcean App Platform

1. Create new app from GitHub
2. Configure build settings
3. Add managed MongoDB database
4. Set environment variables
5. Deploy

### Option 3: Docker Deployment

```bash
# Build and run with Docker Compose
docker-compose up -d

# Or build manually
docker build -t tuma-backend .
docker run -p 5000:5000 --env-file .env tuma-backend
```

## 🔧 Production Configuration

### Environment Variables (Production)

```env
NODE_ENV=production
PORT=5000
HOST=0.0.0.0
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/tuma-africa
JWT_SECRET=your-super-secure-production-secret-key
# ... other variables
```

### Security Checklist

- [ ] Strong JWT secret (32+ characters)
- [ ] Secure admin password
- [ ] Database authentication enabled
- [ ] CORS configured for your domain
- [ ] Rate limiting enabled
- [ ] HTTPS/SSL certificate installed
- [ ] Firewall configured (ports 80, 443, 22 only)

### Performance Optimization

- [ ] PM2 cluster mode enabled
- [ ] Nginx reverse proxy configured
- [ ] Static file serving optimized
- [ ] Database indexes created
- [ ] Log rotation configured

## 📊 Monitoring Setup

### PM2 Monitoring

```bash
# View logs
pm2 logs tuma-backend

# Monitor performance
pm2 monit

# Restart if needed
pm2 restart tuma-backend
```

### Health Checks

- Endpoint: `GET /api/health`
- Expected response: `{"success": true, ...}`
- Use for load balancer health checks

## 🔄 Maintenance

### Regular Updates

```bash
# Pull latest changes
git pull origin main

# Install new dependencies
npm install --production

# Restart application
pm2 restart tuma-backend
```

### Database Backups

```bash
# MongoDB backup
mongodump --uri="mongodb://localhost:27017/tuma-africa" --out=./backup

# Restore backup
mongorestore --uri="mongodb://localhost:27017/tuma-africa" ./backup/tuma-africa
```

### Log Management

```bash
# View application logs
pm2 logs tuma-backend --lines 100

# Clear logs
pm2 flush

# Rotate logs
pm2 install pm2-logrotate
```

## 🆘 Troubleshooting

### Common Issues

**Server won't start:**

- Check Node.js version: `node --version` (should be 18+)
- Verify MongoDB connection
- Check port availability: `netstat -tulpn | grep :5000`

**Database connection failed:**

- Verify MongoDB is running: `sudo systemctl status mongod`
- Check connection string in .env
- Ensure database user has correct permissions

**API returns 500 errors:**

- Check application logs: `pm2 logs tuma-backend`
- Verify all environment variables are set
- Check file permissions for uploads directory

**File uploads not working:**

- Ensure uploads directory exists and is writable
- Check MAX_FILE_SIZE setting
- Verify disk space availability

### Support Contacts

- Technical Support: tech@tuma-africa.com
- Documentation: [API Docs](https://api.tuma-africa.com/docs)
- Emergency: +250-XXX-XXX-XXX

---

## 🎯 Next Steps After Deployment

1. **Test all endpoints** using the provided test script
2. **Configure monitoring** and alerting
3. **Set up automated backups**
4. **Configure SSL certificate** for HTTPS
5. **Set up CI/CD pipeline** for automated deployments
6. **Configure log aggregation** (optional)
7. **Set up performance monitoring** (optional)

**Your Tuma-Africa backend is now ready for production! 🚀**
