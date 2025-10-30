# Fullstack Application

A modern full-stack application with microservices architecture, featuring a Next.js frontend, Node.js API with Prisma, and Python AI service, all containerized with Docker and deployed via CI/CD pipelines.

## 🏗️ Architecture

```
┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│   Web App   │    │  API Service│    │  AI Service │
│  (Next.js)  │◄──►│ (Node.js)   │◄──►│  (Python)   │
│   Port 3000 │    │   Port 3001 │    │   Port 3002 │
└─────────────┘    └─────────────┘    └─────────────┘
       │                   │                   │
       └───────────────────┼───────────────────┘
                           │
              ┌─────────────┴─────────────┐
              │      PostgreSQL          │
              │      (Port 5432)         │
              └─────────────┬─────────────┘
                            │
              ┌─────────────┴─────────────┐
              │         Redis             │
              │      (Port 6379)          │
              └───────────────────────────┘
```

## 🚀 Features

- **Monorepo Structure**: Organized packages with shared tooling
- **Modern Tech Stack**: Next.js 13, Node.js 18, Python 3.11, TypeScript
- **Database Management**: PostgreSQL with Prisma ORM
- **Caching & Queues**: Redis for caching and Bull queues for background jobs
- **AI/ML Integration**: Python FastAPI service for AI features
- **Containerization**: Multi-stage Docker builds for all services
- **CI/CD Pipeline**: GitHub Actions with automated testing and deployment
- **Security**: Authentication, authorization, and dependency scanning
- **Monitoring**: Health checks, logging, and error handling

## 📋 Prerequisites

- [Docker](https://www.docker.com/) & Docker Compose
- [Node.js](https://nodejs.org/) 18+ (for local development)
- [Python](https://www.python.org/) 3.11+ (for AI service development)
- [PostgreSQL](https://www.postgresql.org/) (if not using Docker)
- [Redis](https://redis.io/) (if not using Docker)

## 🛠️ Quick Start

### Option 1: Docker (Recommended)

1. **Clone and setup**
   ```bash
   git clone <repository-url>
   cd fullstack-app
   chmod +x scripts/setup.sh
   ./scripts/setup.sh
   ```

2. **Configure environment**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

3. **Start all services**
   ```bash
   docker-compose up -d
   ```

4. **Run database migrations**
   ```bash
   npm run migrate:dev
   ```

5. **Access the applications**
   - Web App: http://localhost:3000
   - API: http://localhost:3001
   - AI Service: http://localhost:3002
   - Database: localhost:5432
   - Redis: localhost:6379

### Option 2: Local Development

1. **Install dependencies**
   ```bash
   # API
   cd packages/api
   npm install
   npx prisma generate
   
   # Web
   cd ../web
   npm install
   
   # AI Service
   cd ../ai
   python3 -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   pip install -r requirements.txt
   ```

2. **Start services individually**
   ```bash
   # Terminal 1: Start database and Redis
   docker-compose up postgres redis -d
   
   # Terminal 2: Start API
   cd packages/api
   npm run dev
   
   # Terminal 3: Start Web
   cd packages/web
   npm run dev
   
   # Terminal 4: Start AI Service
   cd packages/ai
   source venv/bin/activate
   python -m uvicorn src.main:app --reload --host 0.0.0.0 --port 3002
   ```

## 📁 Project Structure

```
fullstack-app/
├── packages/
│   ├── api/                 # Node.js API service
│   │   ├── src/
│   │   │   ├── routes/      # API routes
│   │   │   ├── middleware/  # Express middleware
│   │   │   ├── services/    # Business logic
│   │   │   └── types/       # TypeScript types
│   │   ├── prisma/          # Database schema
│   │   ├── Dockerfile
│   │   └── package.json
│   ├── web/                 # Next.js frontend
│   │   ├── src/
│   │   │   ├── components/  # React components
│   │   │   ├── pages/       # Next.js pages
│   │   │   ├── hooks/       # Custom hooks
│   │   │   └── lib/         # Utilities
│   │   ├── Dockerfile
│   │   └── package.json
│   └── ai/                  # Python AI service
│       ├── src/
│       │   ├── routers/     # FastAPI routes
│       │   ├── services/    # AI services
│       │   └── utils/       # Utilities
│       ├── tests/           # Pytest tests
│       ├── Dockerfile
│       └── requirements.txt
├── .github/workflows/       # CI/CD pipelines
├── scripts/                 # Utility scripts
├── docker-compose.yml       # Development environment
├── docker-compose.prod.yml  # Production environment
└── README.md
```

## 🧪 Testing

### Run tests for all services
```bash
# API tests
cd packages/api && npm test

# Web tests
cd packages/web && npm test

# AI Service tests
cd packages/ai && pytest
```

### Run tests with coverage
```bash
# API
cd packages/api && npm run test:coverage

# Web
cd packages/web && npm run test:coverage

# AI Service
cd packages/ai && pytest --cov=src
```

## 🗄️ Database Management

### Prisma Commands
```bash
# Generate client
cd packages/api && npx prisma generate

# Create migration
cd packages/api && npx prisma migrate dev --name <migration-name>

# Apply migrations
cd packages/api && npx prisma migrate deploy

# Reset database
cd packages/api && npx prisma migrate reset

# View database
cd packages/api && npx prisma studio
```

## 🚢 Deployment

### Development Deployment
```bash
docker-compose up -d
```

### Production Deployment
```bash
# Set environment variables
export TAG="latest"
export REGISTRY="your-registry.com"
export POSTGRES_PASSWORD="secure-password"
export REDIS_PASSWORD="secure-password"
export JWT_SECRET="your-jwt-secret"
export OPENAI_API_KEY="your-openai-key"

# Deploy
docker-compose -f docker-compose.prod.yml up -d
```

### CI/CD Pipeline

The application uses GitHub Actions for CI/CD:

1. **CI Pipeline** (on every push/PR):
   - Lint and type check all services
   - Run unit and integration tests
   - Build Docker images
   - Security scanning

2. **CD Pipeline** (on merge to main/develop):
   - Deploy to staging (develop branch)
   - Deploy to production (main branch, with manual approval)

### Environment Variables

See `.env.example` for all required environment variables. Key production variables:

```bash
# Database
DATABASE_URL="postgresql://user:pass@host:5432/db"

# Security
JWT_SECRET="your-super-secret-jwt-key"
REDIS_PASSWORD="your-redis-password"

# External Services
OPENAI_API_KEY="your-openai-api-key"

# URLs
FRONTEND_URL="https://yourapp.com"
API_URL="https://api.yourapp.com"
```

## 🔧 Development

### Adding New API Endpoints

1. Create route in `packages/api/src/routes/`
2. Add business logic in `packages/api/src/services/`
3. Update types if needed
4. Add tests

### Adding New Web Pages

1. Create page in `packages/web/src/pages/`
2. Add components in `packages/web/src/components/`
3. Update types if needed
4. Add tests

### Adding AI Features

1. Create router in `packages/ai/src/routers/`
2. Implement service in `packages/ai/src/services/`
3. Add tests in `packages/ai/tests/`

## 📊 Monitoring

### Health Checks
- API: `GET /health`
- AI Service: `GET /health/`
- Web: Automatic via Next.js

### Logs
- API: `packages/api/logs/`
- AI: `packages/ai/logs/`
- Docker: `docker-compose logs -f [service]`

### Metrics
Consider integrating with:
- Prometheus + Grafana
- DataDog/New Relic
- CloudWatch (AWS)

## 🔒 Security

- Authentication via JWT tokens
- Input validation and sanitization
- CORS configuration
- Security headers via Helmet
- Dependency scanning in CI/CD
- Environment variable management

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Run the test suite
6. Submit a pull request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Troubleshooting

### Common Issues

1. **Port conflicts**: Ensure ports 3000, 3001, 3002, 5432, 6379 are available
2. **Database connection**: Check DATABASE_URL in .env
3. **Redis connection**: Verify Redis is running and accessible
4. **Permission issues**: Run `chmod +x scripts/setup.sh`
5. **Docker issues**: Try `docker system prune -a` and rebuild

### Getting Help

- Check logs: `docker-compose logs -f`
- Verify health: `curl http://localhost:3001/health`
- Check environment variables in `.env`
- Review GitHub Actions workflow logs

## 🚀 Production Considerations

### Scaling
- Use Kubernetes or ECS for orchestration
- Implement horizontal pod autoscaling
- Use managed database services (RDS, etc.)
- Configure Redis clustering

### Performance
- Implement CDN for static assets
- Use connection pooling for database
- Configure caching strategies
- Monitor and optimize queries

### Reliability
- Set up database backups
- Configure health checks and auto-restart
- Implement circuit breakers
- Use load balancers

### Security
- Enable HTTPS everywhere
- Use secrets manager for credentials
- Implement rate limiting
- Regular security updates