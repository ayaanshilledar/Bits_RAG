# Docker Quick Reference Guide

## Prerequisites

Make sure you have Docker and Docker Compose installed:
- Download Docker Desktop for Windows: https://www.docker.com/products/docker-desktop

## Running the Application Locally with Docker

### 🚀 Quick Start (Recommended)

```bash
# Build and start all services (PostgreSQL + Next.js app)
docker-compose up --build
```

The application will be available at: **http://localhost:3000**

### 📋 Docker Commands Reference

#### Starting Services

```bash
# Start in foreground (see logs)
docker-compose up

# Start in background (detached mode)
docker-compose up -d

# Build and start
docker-compose up --build

# Start with fresh build (no cache)
docker-compose up --build --no-cache
```

#### Stopping Services

```bash
# Stop all services
docker-compose down

# Stop and remove volumes (database data will be deleted)
docker-compose down -v

# Stop specific service
docker-compose stop app
docker-compose stop postgres
```

#### Viewing Logs

```bash
# View all logs
docker-compose logs

# View logs for specific service
docker-compose logs app
docker-compose logs postgres

# Follow logs in real-time
docker-compose logs -f

# View last 100 lines
docker-compose logs --tail=100
```

#### Rebuild Application

```bash
# Rebuild only the app service
docker-compose build app

# Rebuild with no cache
docker-compose build --no-cache app
```

#### Database Management

```bash
# Access PostgreSQL database
docker exec -it clinical-postgres psql -U root -d patient_intent

# Run Prisma commands inside container
docker exec -it clinical-app npx prisma db push
docker exec -it clinical-app npx prisma studio
docker exec -it clinical-app npx prisma db seed

# Backup database
docker exec clinical-postgres pg_dump -U root patient_intent > backup.sql

# Restore database
cat backup.sql | docker exec -i clinical-postgres psql -U root patient_intent
```

#### Container Management

```bash
# List running containers
docker ps

# List all containers (including stopped)
docker ps -a

# Access container shell
docker exec -it clinical-app sh
docker exec -it clinical-postgres sh

# Remove stopped containers
docker-compose rm

# Remove all unused containers, networks, images
docker system prune
```

## Environment Variables

Update these in `docker-compose.yml` if needed:

- `DATABASE_URL`: PostgreSQL connection string
- `NEXT_PUBLIC_RAG_API_URL`: RAG API endpoint (use `http://host.docker.internal:9621` to access host machine)
- `JWT_SECRET`: Secret for JWT tokens
- `NEXTAUTH_URL`: Application URL

## Troubleshooting

### Port Already in Use

If ports 3000 or 5432 are already in use:

```bash
# Change ports in docker-compose.yml
# For app: "3001:3000" (host:container)
# For postgres: "5433:5432"
```

### Database Connection Issues

```bash
# Check if postgres is healthy
docker-compose ps

# View postgres logs
docker-compose logs postgres

# Restart postgres
docker-compose restart postgres
```

### App Build Failures

```bash
# Clean rebuild
docker-compose down
docker-compose build --no-cache
docker-compose up
```

### Access RAG API from Container

The RAG API runs on your host machine. Use:
- `http://host.docker.internal:9621` (Windows/Mac)
- `http://172.17.0.1:9621` (Linux)

## Development Workflow

### Option 1: Run app locally, database in Docker

```bash
# Start only PostgreSQL
docker-compose up postgres -d

# Run app locally
npm install
npm run db:push
npm run dev
```

### Option 2: Everything in Docker

```bash
# Full Docker setup
docker-compose up --build
```

## Production Deployment

For production, update:
1. Change JWT_SECRET in docker-compose.yml
2. Use environment-specific .env files
3. Consider using managed PostgreSQL (AWS RDS, etc.)
4. Enable SSL/TLS
5. Set up proper logging and monitoring

## Cleanup

```bash
# Remove all containers, volumes, and images
docker-compose down -v
docker system prune -a
```

## Notes

- Database data persists in Docker volume `postgres_data`
- Application automatically runs `prisma db push` on startup
- Hot reload is NOT enabled in Docker mode (rebuild required for changes)
