# Deployment & Rollout Plan

## Deployment Phases

### Phase 1: Pre-Deployment (Development Environment)
**Duration:** Ongoing during development  
**Goal:** Verify code quality and functionality

#### Tasks
- [x] Implement all features
- [x] Write unit tests
- [x] Write integration tests
- [x] Code review
- [x] Static code analysis
- [x] Security audit
- [x] Documentation complete

#### Success Criteria
- [ ] Test coverage > 80%
- [ ] No critical issues
- [ ] All features documented
- [ ] API documentation complete

---

### Phase 2: Staging Deployment
**Duration:** 1-2 weeks before production  
**Goal:** Test in production-like environment

#### Infrastructure Setup

**Backend (Staging)**
- Server: AWS EC2 / Heroku
- Database: MongoDB Atlas (staging cluster)
- Node version: 16 LTS
- Memory: 512 MB minimum

**Frontend (Staging)**
- Hosting: Vercel / Netlify
- CDN: Enabled
- Environment: Production build

#### Deployment Steps

1. **Clone Repository**
```bash
git clone <repository-url>
cd book-management
```

2. **Deploy Backend**
```bash
cd backend
npm install --production
# Set environment variables
export MONGODB_URI=mongodb+srv://user:pass@staging-cluster.mongodb.net/book_management
export JWT_SECRET=staging_secret_key
export NODE_ENV=staging
npm start
```

3. **Deploy Frontend**
```bash
cd frontend
npm install --production
npm run build
# Deploy build/ folder to CDN
```

#### Testing in Staging

- [ ] Smoke tests pass
- [ ] All API endpoints respond
- [ ] Database connectivity verified
- [ ] Authentication flow works
- [ ] RBAC enforcement verified
- [ ] Performance benchmarks met
- [ ] Load testing (100 concurrent users)
- [ ] Security testing completed

#### Staging Test Scenarios

**Scenario 1: User Registration & Authentication**
```
1. Create user account
   Expected: Success, default role=user
2. Login with credentials
   Expected: JWT token returned
3. Access dashboard
   Expected: Books list displayed
4. Verify user cannot create books
   Expected: 403 Forbidden on POST /books
```

**Scenario 2: Admin Operations**
```
1. Create admin user via database
2. Login as admin
3. Create book
   Expected: Book created successfully
4. Update book
   Expected: Book updated successfully
5. Delete book
   Expected: Book deleted successfully
```

**Scenario 3: Performance Testing**
```
1. Load test with 100 concurrent users
2. Measure average response time
   Expected: < 500ms
3. Monitor database connections
   Expected: No connection pool exhaustion
4. Check memory usage
   Expected: Stable, no memory leaks
```

#### Rollback Procedure (Staging)

If issues are found:
```bash
# Revert to previous version
git checkout <previous-commit>
npm install
npm start
```

---

### Phase 3: Production Deployment
**Duration:** 1 day for deployment window  
**Goal:** Deploy to production with zero downtime

#### Pre-Production Checklist

- [ ] All staging tests passed
- [ ] Performance benchmarks met
- [ ] Security audit completed
- [ ] Backup procedures verified
- [ ] Rollback plan reviewed
- [ ] Communication plan ready
- [ ] On-call support assigned

#### Production Infrastructure

**Backend Production**
```
Server: AWS EC2 t3.medium or equivalent
- vCPU: 2
- Memory: 4 GB
- Storage: 20 GB SSD
- OS: Ubuntu 20.04 LTS

Auto-scaling: Enabled
  - Min instances: 2
  - Max instances: 10
  - Scale up: CPU > 70%
  - Scale down: CPU < 30%

Load Balancer: Application Load Balancer (ALB)
  - Health check: GET /api/health
  - Interval: 30 seconds
  - Timeout: 5 seconds
```

**Database Production**
```
MongoDB Atlas: M10 Cluster
- Replication: 3-node replica set
- Automated backups: Daily
- Retention: 30 days
- Version: Latest stable

Indexes on:
- users.email (unique)
- books.category
- books.createdBy
```

**Frontend Production**
```
CDN: Cloudflare or AWS CloudFront
- Cache TTL: 1 hour for HTML
- Cache TTL: 30 days for assets
- Geographic distribution: Global
- DDoS protection: Enabled
```

#### Deployment Steps

**Step 1: Backend Deployment**

```bash
# SSH into production server
ssh ubuntu@prod-server.com

# Pull latest code
cd /var/www/app
git pull origin main

# Install dependencies
npm install --production

# Set environment variables
cat > .env << EOF
PORT=5000
MONGODB_URI=mongodb+srv://user:pass@prod-cluster.mongodb.net/book_management
JWT_SECRET=production_secret_key_256_bits
JWT_EXPIRE=7d
NODE_ENV=production
EOF

# Start with PM2 (process manager)
npm install -g pm2
pm2 start server.js --name "book-api"
pm2 save
pm2 startup

# Verify health
curl http://localhost:5000/api/health
```

**Step 2: Database Migration (if needed)**

```javascript
// Ensure indexes
db.users.createIndex({ email: 1 }, { unique: true })
db.books.createIndex({ category: 1 })
db.books.createIndex({ createdBy: 1 })
```

**Step 3: Frontend Deployment**

```bash
cd frontend
npm run build

# Upload to CDN
# Option 1: Vercel
vercel --prod

# Option 2: Manual S3 + CloudFront
aws s3 sync build/ s3://book-mgmt-frontend/
aws cloudfront create-invalidation --distribution-id E123ABC --paths "/*"
```

**Step 4: Smoke Testing**

```bash
#!/bin/bash
# smoke-test.sh

API="https://api.book-management.com"

# Test health endpoint
curl -f $API/api/health || exit 1
echo "✓ Health check passed"

# Test register
TOKEN=$(curl -s -X POST $API/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name":"Test User",
    "email":"test@example.com",
    "password":"Test123",
    "confirmPassword":"Test123"
  }' | jq -r '.data.token')

echo "✓ Registration passed"

# Test books endpoint
curl -f -H "Authorization: Bearer $TOKEN" $API/api/books || exit 1
echo "✓ Books endpoint passed"

echo "✓ All smoke tests passed!"
```

#### Post-Deployment Verification

- [ ] API health endpoint responds
- [ ] User registration works
- [ ] Login works and returns token
- [ ] Books can be retrieved
- [ ] Admin can create books
- [ ] Regular user cannot create books
- [ ] Frontend loads
- [ ] Frontend can make API calls
- [ ] No error logs in production
- [ ] Performance is < 500ms average

#### Monitoring Setup

```bash
# Install monitoring
npm install --save express-prometheus-middleware

# Key metrics to monitor:
# - Request latency (p50, p95, p99)
# - Error rate (401, 403, 404, 500)
# - Database connection pool usage
# - CPU usage
# - Memory usage
# - Disk I/O
```

#### Rollback Procedure (Production)

If critical issues occur:

```bash
# Option 1: Quick rollback to previous version
git checkout <previous-stable-tag>
npm install --production
pm2 restart book-api

# Option 2: Database rollback
# Restore from automated backup
mongorestore --uri "mongodb+srv://..." --archive=backup-2024-03-08.archive

# Option 3: DNS rollback
# Point to previous server IP using Route53
```

---

### Backward Compatibility Considerations

#### API Compatibility
- New endpoints don't break existing clients
- Deprecated endpoints supported for 90 days
- Response format remains consistent
- Database schema changes are backwards compatible

#### Migration Path for Existing Users
```javascript
// No breaking changes for existing users
// All users automatically assigned to 'user' role
// Admin role must be explicitly assigned
```

#### Database Schema Evolution
```javascript
// Pre-migration: No role field
// Post-migration: role field added with default 'user'
// No data loss or rewriting required
```

---

## Deployment Checklist

### Pre-Deployment
- [ ] Code reviewed and approved
- [ ] All tests passing
- [ ] Documentation updated
- [ ] API docs generated
- [ ] Performance tests passed
- [ ] Security audit passed
- [ ] Database migration scripts tested
- [ ] Rollback procedure documented
- [ ] Team notified
- [ ] On-call support assigned

### During Deployment
- [ ] Backend deployed successfully
- [ ] Health checks passing
- [ ] Database migrations applied
- [ ] Frontend deployed successfully
- [ ] Smoke tests passing
- [ ] No critical errors in logs
- [ ] Performance metrics normal

### Post-Deployment (First 24 Hours)
- [ ] Monitor error rates
- [ ] Monitor response times
- [ ] Check database performance
- [ ] Monitor resource usage
- [ ] Check user feedback
- [ ] Verify no data loss
- [ ] Verify all features working

### Post-Deployment (First Week)
- [ ] Review analytics data
- [ ] Check historical performance
- [ ] Verify all integrations
- [ ] No regressions detected
- [ ] Team feedback positive

---

## Rollout Strategy

### Phased Rollout (Recommended for Large Scale)

#### Phase A: 10% of Users (Day 1)
- Deploy to 1 server
- Monitor performance
- Check error rates
- Gather user feedback

#### Phase B: 50% of Users (Day 2-3)
- Deploy to 5 servers
- Increase monitoring
- Check all features work
- Train support team

#### Phase C: 100% of Users (Day 4+)
- Deploy to all servers
- Full monitoring active
- Support team ready
- Rollback capability active

### Blue-Green Deployment

```
Blue (Current):     Green (New):
├─ Server 1         ├─ Server 3
├─ Server 2         └─ Server 4
└─ Load Balancer ──→ Blue
    └─ Backup ─────→ Green

After testing Green:
load Balancer ──→ Green
Backup ─────────→ Blue
```

---

## Communication Plan

### Before Deployment
**Audience**: All stakeholders  
**Message**: 
- Deployment scheduled for [DATE] [TIME]
- Expected duration: 30 minutes
- Possible 5-minute downtime
- Rollback plan in place

### During Deployment
**Status Updates**: Every 15 minutes  
- 10:00 AM: Starting deployment
- 10:15 AM: Backend deployed, testing
- 10:30 AM: Frontend deployed, smoke tests
- 10:45 AM: All systems operational

### After Deployment
**Release Notes**:
- New features deployed
- Bug fixes included
- Performance improvements
- Known issues (if any)
- Support contact

---

## Monitoring & Alerting

### Key Metrics to Monitor

```javascript
// Response Time
- API latency (p50, p95, p99)
- Database query time
- Page load time

// Errors
- 401 Unauthorized (auth issues)
- 403 Forbidden (permission issues)
- 404 Not Found
- 500 Server Error

// Resources
- CPU usage
- Memory usage
- Disk space
- Database connections
```

### Alert Thresholds

| Metric | Warning | Critical |
|--------|---------|----------|
| Error Rate | > 1% | > 5% |
| Latency p95 | > 500ms | > 1000ms |
| CPU Usage | > 70% | > 90% |
| Memory Usage | > 75% | > 90% |
| DB Connections | > 80/100 | > 95/100 |

### Alerting Setup

```bash
# Email alerts
SendGrid for transactional email

# Slack integration
name: ['On Error Send Slack Alert']

# SMS for critical issues
Twilio SMS alert on critical threshold
```

---

## Maintenance Windows

### Scheduled Maintenance
- **Day**: Sunday
- **Time**: 2:00 AM - 4:00 AM UTC
- **Frequency**: Monthly
- **Activities**: Backups, security patches, index optimization

### Zero-Downtime Updates
- Use blue-green deployment
- Database migrations backward compatible
- No breaking API changes
- Gradual rollout

---

## Disaster Recovery Plan

### Backup Strategy

```bash
# Database Backups
- Frequency: Every 6 hours
- Retention: 30 days
- Location: AWS S3 + MongoDB Atlas
- Test restore: Weekly

# Application Code
- Git repository: GitHub
- Release tags: Semantic versioning
- Docker images: ECR
```

### Recovery Time Objectives (RTO)

| Scenario | RTO | RPO |
|----------|-----|-----|
| Server failure | 5 minutes | 5 minutes |
| Database failure | 30 minutes | 1 hour |
| Data corruption | 24 hours | 6 hours |
| Complete outage | 1 hour | 5 minutes |

### Recovery Procedures

**Server Recovery:**
```
1. Launch new EC2 instance from AMI
2. Attach to load balancer (30 seconds)
3. System operational
```

**Database Recovery:**
```
1. Stop writes to primary node
2. Promote secondary node
3. Detect failure, failover automatic
4. Total time: < 30 seconds
```

---

## Post-Deployment Checklist

### Immediate (Within 1 hour)
- [ ] All APIs responding
- [ ] No error rate spike
- [ ] Response times normal
- [ ] Database performing well
- [ ] Frontend loading

### Short Term (Within 24 hours)
- [ ] Verify all user flows work
- [ ] Check role-based access
- [ ] Verify book CRUD operations
- [ ] Monitor for memory leaks
- [ ] Check login/logout flow

### Medium Term (Within 1 week)
- [ ] Gather usage analytics
- [ ] Review user feedback
- [ ] Performance analysis
- [ ] Security audit post-deployment
- [ ] Plan next iteration

---

## Version Control & Tagging

```bash
# Tag releases
git tag -a v1.0.0 -m "Production release v1.0.0"
git push origin v1.0.0

# Tag format: v[MAJOR].[MINOR].[PATCH]
# Semantic versioning used
# All production releases tagged in git
```

---

## Documentation For Operations Team

### Server Access
- **Host**: api.book-management.com
- **Port**: 5000
- **User**: app_user
- **Logs**: /var/log/app/server.log
- **Config**: /var/www/app/.env

### Database Access
- **Connection**: mongodb+srv://prod-cluster.mongodb.net
- **Database**: book_management
- **Backup**: Daily automatic, S3 storage
- **Restore**: Contact DBA

### Troubleshooting

| Issue | Cause | Solution |
|-------|-------|----------|
| High CPU | Many queries | Check slow queries, optimize |
| High Memory | Memory leak | Restart PM2 app |
| 401 errors | Token expired | Users need to login |
| 403 errors | Insufficient role | Check user role assignment |
| DB timeout | Connection pool full | Increase pool size |

---

**Created**: March 8, 2026  
**Last Updated**: March 8, 2026  
**Version**: 1.0.0
