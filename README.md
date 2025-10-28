# File Manager - Bun Monorepo

A modern file manager application built with Bun, Elysia (backend), Vue 3 (frontend), PostgreSQL, and Meilisearch.

## Architecture

This project uses a monorepo structure with native Bun execution:

- **Backend**: Elysia API server running on Bun (Port 3000)
- **Frontend**: Vue 3 + Vite development server (Port 5173)
- **Database**: PostgreSQL (Port 5432) - running in Docker
- **Search**: Meilisearch (Port 7700) - running in Docker

> **Note**: Only database services run in Docker. The application runs natively with Bun.

## Features

- 📁 Hierarchical folder structure
- 📄 File upload, download, and management
- 🔍 Full-text search with Meilisearch
- 🎨 Windows Explorer-like interface
- ⚡ Fast Bun runtime for backend and proxy
- 🔄 Hot reload in development
- 🔧 Configurable ports via environment variables

## Tech Stack

### Backend

- **Elysia** - Fast web framework for Bun
- **Prisma** - Database ORM
- **PostgreSQL** - Database
- **Meilisearch** - Search engine
- **Bun** - JavaScript runtime

### Frontend

- **Vue 3** - Frontend framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Axios** - HTTP client
- **Vite** - Build tool

### Proxy

- **Bun** - Reverse proxy server

## Prerequisites

- [Bun](https://bun.sh) >= 1.0.0
- [Docker](https://www.docker.com/) and Docker Compose
- Git

## Quick Start

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd test-filemanager
   ```

2. **Install dependencies**

   ```bash
   bun run install:all
   ```

3. **Set up environment variables**

   ```bash
   cp .env.example .env
   ```

   The backend and frontend `.env` files will be auto-generated from the root `.env` when you run `bun run dev`.

4. **Start all services**

   ```bash
   bun run dev
   ```

   This will:
   - Sync environment variables to backend and frontend
   - Start Docker services (PostgreSQL + Meilisearch)
   - Start all development servers

5. **Run database migrations**

   ```bash
   bun run db:migrate initial_setup
   ```

6. **Access the application**

   - Frontend: <http://localhost:5173>
   - Backend API: <http://localhost:3000/api>

## Available Scripts

### Development

- `bun run dev` - Start everything (sync-env → Docker services → dev servers)
- `bun run dev:all` - Start backend and frontend (requires services running)
- `bun run dev:backend` - Start only the backend server
- `bun run dev:frontend` - Start only the frontend dev server
- `bun run dev:services` - Start only Docker services (PostgreSQL + Meilisearch)

### Production

- `bun run build:frontend` - Build frontend for production
- `bun run start` - Start production servers (requires built frontend)
- `bun run start:all` - Start backend and frontend in production mode
- `bun run start:backend` - Start only the backend
- `bun run start:frontend` - Start frontend preview server

### Database

- `bun run db:migrate [name]` - Run database migrations with optional migration name
- `bun run db:studio` - Open Prisma Studio to view/edit database
- `bun run db:generate` - Generate Prisma client after schema changes
- `bun run db:push` - Push schema changes without creating migration
- `bun run db:reset` - Reset database (⚠️ destroys all data)

**Migration Examples:**

```bash
# Run migration (will prompt for name if not provided)
bun run db:migrate

# Run migration with a specific name
bun run db:migrate initial_setup
bun run db:migrate add_user_fields
```

The migration script will:

- Check if PostgreSQL is running
- Start Docker services if needed
- Wait for database to be ready
- Run Prisma migrate with your migration name

### Environment

- `bun run sync-env` - Sync environment variables from root to backend and frontend
- `bun run precheck` - Check prerequisites (Bun, Docker, .env files)

### Docker Services

- `bun run stop` - Stop Docker services
- `bun run restart:services` - Restart Docker services
- `bun run logs:services` - View all Docker services logs
- `bun run logs:postgres` - View PostgreSQL logs
- `bun run logs:meilisearch` - View Meilisearch logs
- `bun run ps` - List running Docker containers

### Testing

- `bun run test:backend` - Run backend tests
- `bun run test:frontend` - Run frontend unit tests

### Maintenance

- `bun run clean` - Remove all node_modules and stop Docker services
- `bun run setup` - Complete setup (install, start services, migrate)

## Complete Script Reference

### Core Development Scripts

| Script | Description | Use Case |
|--------|-------------|----------|
| `bun run dev` | Full development startup | Start everything from scratch |
| `bun run dev:all` | Start all dev servers | Services already running |
| `bun run dev:backend` | Backend only | Backend development |
| `bun run dev:frontend` | Frontend only | Frontend development |
| `bun run dev:services` | Docker services only | Database-only startup |

### Production Scripts

| Script | Description | Use Case |
|--------|-------------|----------|
| `bun run build:frontend` | Build frontend | Prepare for production |
| `bun run start` | Full production startup | Start production servers |
| `bun run start:all` | All production servers | Services already running |
| `bun run start:backend` | Backend production | Backend only |
| `bun run start:frontend` | Frontend preview | Preview built frontend |

### Database Scripts

| Script | Description | Use Case |
|--------|-------------|----------|
| `bun run db:migrate [name]` | Run migrations | Apply schema changes with optional name |
| `bun run db:studio` | Prisma Studio | View/edit database |
| `bun run db:generate` | Generate client | After schema changes |
| `bun run db:push` | Push schema | Quick dev changes |
| `bun run db:reset` | Reset database | ⚠️ Destroys all data |

### Environment Scripts

| Script | Description | Use Case |
|--------|-------------|----------|
| `bun run sync-env` | Sync environment | Update backend and frontend .env |
| `bun run precheck` | Check prerequisites | Verify Bun, Docker, env files |

### Docker Service Scripts

| Script | Description | Use Case |
|--------|-------------|----------|
| `bun run stop` | Stop services | Shutdown databases |
| `bun run restart:services` | Restart services | Fix connection issues |
| `bun run logs:services` | All logs | View all service logs |
| `bun run logs:postgres` | PostgreSQL logs | Debug database |
| `bun run logs:meilisearch` | Meilisearch logs | Debug search |
| `bun run ps` | List containers | Check service status |

### Testing Scripts

| Script | Description | Use Case |
|--------|-------------|----------|
| `bun run test:backend` | Backend tests | Run backend unit tests |
| `bun run test:frontend` | Frontend tests | Run frontend unit tests |

### Setup & Maintenance Scripts

| Script | Description | Use Case |
|--------|-------------|----------|
| `bun run install:all` | Install dependencies | Initial setup |
| `bun run setup` | Complete setup | First-time setup |
| `bun run clean` | Clean everything | Reset workspace |

### Script Workflows

**First Time Setup:**

```bash
bun run setup
# Checks prerequisites, installs dependencies, syncs env, starts services, runs migrations
```

**Daily Development:**

```bash
bun run dev
# Syncs env, starts services, starts all dev servers
```

**After Schema Changes:**

```bash
bun run db:migrate add_new_fields
```

**View Database:**

```bash
bun run db:studio
```

**Production Deployment:**

```bash
bun run build:frontend
bun run start
```

**Troubleshooting:**

```bash
bun run logs:services    # Check all logs
bun run restart:services # Restart databases
bun run clean           # Nuclear option
```

## Project Structure

```
.
├── backend/              # Elysia API server
│   ├── src/
│   │   ├── config/      # Database and Meilisearch config
│   │   ├── controllers/ # API controllers
│   │   ├── routes/      # API routes
│   │   ├── services/    # Business logic
│   │   └── index.ts     # Main entry point
│   ├── prisma/          # Database schema and migrations
│   └── package.json
├── frontend/            # Vue 3 application
│   ├── src/
│   │   ├── components/  # Vue components
│   │   ├── views/       # Page views
│   │   ├── router/      # Vue router
│   │   └── services/    # API client
│   └── package.json
├── scripts/             # Cross-platform utility scripts
│   ├── sync-env.js      # Environment sync script
│   ├── migrate.js       # Database migration helper
│   └── precheck.js      # Prerequisites checker
├── docker-compose.yml   # PostgreSQL + Meilisearch
└── package.json         # Root package with workspace scripts
```

## Environment Variables

### Root `.env`

The root `.env` file is the single source of truth for all configuration:

```env
# Application Environment
NODE_ENV=development

# Backend API Configuration
BACKEND_URL=http://localhost:3000
PORT=3000

# Frontend Configuration
FRONTEND_URL=http://localhost:5173
VITE_API_URL=http://localhost:3000/api

# PostgreSQL Configuration
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
POSTGRES_DB=filemanager

# Meilisearch Configuration
MEILISEARCH_HOST=localhost
MEILISEARCH_PORT=7700
MEILISEARCH_KEY=masterKey

# Constructed URLs (auto-generated)
DATABASE_URL=postgresql://${POSTGRES_USER}:${POSTGRES_PASSWORD}@${POSTGRES_HOST}:${POSTGRES_PORT}/${POSTGRES_DB}
MEILISEARCH_URL=http://${MEILISEARCH_HOST}:${MEILISEARCH_PORT}
```

### Backend `.env`

The backend `.env` is **auto-generated** by running `bun run sync-env` or when running `bun run dev`. Do not edit it manually.

### Frontend `.env`

The frontend `.env` is **auto-generated** by running `bun run sync-env` or when running `bun run dev`. It contains `VITE_API_URL` for the API endpoint. Do not edit it manually.

## Port Configuration

All service ports can be configured via environment variables in the root `.env` file. See [PORT_CONFIGURATION.md](PORT_CONFIGURATION.md) for detailed information.

## Database Migrations

This project uses Prisma for database migrations with a cross-platform script.

### Running Migrations

```bash
# Run migration (will prompt for name if not provided)
bun run db:migrate

# Run migration with a specific name
bun run db:migrate initial_setup
bun run db:migrate add_user_roles
```

The migration script provides these features:

1. Checks if Docker services (PostgreSQL) are running
2. Automatically starts services if needed
3. Waits for PostgreSQL to be ready
4. Runs the migration with your specified name
5. Regenerates Prisma Client

### Other Database Commands

```bash
# View database in Prisma Studio
bun run db:studio

# Generate Prisma Client after manual schema changes
bun run db:generate

# Push schema changes without creating migration (dev only)
bun run db:push

# Reset database and rerun all migrations (⚠️ destroys data)
bun run db:reset
```

### Workflow for Schema Changes

1. **Modify** `backend/prisma/schema.prisma`
2. **Create migration**: `bun run db:migrate migration_name`
3. **Prisma Client** is automatically regenerated
4. **Update** your backend code to use the new schema

## Development Workflow

1. **Start all services**:

   ```bash
   bun run dev
   ```

2. **Access the application**:
   - Frontend: <http://localhost:5173>
   - Backend API: <http://localhost:3000>

3. **Make changes** to code (hot reload enabled)

4. **Run tests** as needed:

   ```bash
   bun run test:backend
   bun run test:frontend
   ```

5. **Stop services**:
   - Press `Ctrl+C` to stop dev servers
   - Run `bun run stop` to stop Docker services

## Production Deployment

1. **Set environment to production**:

   ```bash
   export NODE_ENV=production
   ```

2. **Build the frontend**:

   ```bash
   bun run build:frontend
   ```

3. **Start Docker services**:

   ```bash
   docker compose up -d
   ```

4. **Run database migrations**:

   ```bash
   bun run db:migrate
   ```

5. **Start production servers**:

   ```bash
   bun run start:all
   ```

The proxy server will serve the built frontend static files and route API requests to the backend.

## API Endpoints

### Folders

- `GET /api/folders?parentId={id}` - List folders (root if no parentId)
- `GET /api/folders/:id` - Get folder details
- `POST /api/folders` - Create folder

  ```json
  { "name": "folder-name", "parentId": "optional-parent-id" }
  ```

- `PATCH /api/folders/:id` - Update folder

  ```json
  { "name": "new-name" }
  ```

- `DELETE /api/folders/:id` - Delete folder
- `GET /api/folders/search/:query` - Search folders

### Files

- `GET /api/files?folderId={id}` - List files in folder
- `GET /api/files/:id` - Get file metadata
- `GET /api/files/:id/download` - Download file
- `POST /api/files` - Upload file (multipart/form-data)
  - `file`: File binary
  - `folderId`: Target folder ID
  - `name`: Optional custom name
- `PATCH /api/files/:id` - Update file (multipart/form-data)
- `DELETE /api/files/:id` - Delete file
- `GET /api/files/search/:query` - Search files

## Database Schema

### Folder Table

- `id` (UUID) - Primary key
- `name` (String) - Folder name
- `parentId` (UUID, nullable) - Parent folder reference
- `path` (String, unique) - Full path from root
- `createdAt` (DateTime)
- `updatedAt` (DateTime)

### File Table

- `id` (UUID) - Primary key
- `name` (String) - File name
- `folderId` (UUID) - Parent folder reference
- `content` (Bytes) - File binary content
- `size` (Int) - File size in bytes
- `mimeType` (String) - MIME type
- `path` (String, unique) - Full path including filename
- `createdAt` (DateTime)
- `updatedAt` (DateTime)

## Troubleshooting

### Database connection issues

- Ensure PostgreSQL is running: `docker compose ps`
- Check database URL in `backend/.env` (should be auto-generated)
- Run `bun run sync-env` to regenerate backend `.env`
- View logs: `bun run logs:postgres`

### Meilisearch connection issues

- Ensure Meilisearch is running: `docker compose ps`
- Check Meilisearch URL in `backend/.env`
- Run `bun run sync-env` to regenerate backend `.env`
- View logs: `bun run logs:meilisearch`

### Port conflicts

- Check if ports 3000, 5173, 7700, 5432, or 8080 are in use
- Modify ports in root `.env` file
- Run `bun run sync-env` to update backend configuration
- Restart services

### Frontend not loading

- In development: Ensure Vite dev server is running
- In production: Ensure frontend is built (`bun run build:frontend`)
- Check proxy logs for errors

### Environment sync issues

- Run `bun run sync-env` to manually sync configuration
- Check that root `.env` file exists and has correct values
- Backend `.env` should be auto-generated - do not edit manually

### Migration issues

- Ensure database services are running: `docker compose ps`
- Use `bun run db:migrate [name]` to run migrations
- Try resetting the database: `bun run db:reset` (⚠️ destroys data)

### Vite compatibility issues

If you see errors like `crypto.hash is not a function` or `Vite requires Node.js version 20.19+`:

- The project uses **Vite 5.x** which is fully compatible with Bun
- If you accidentally installed Vite 7.x, downgrade:

  ```bash
  cd frontend
  bun remove vite @vitejs/plugin-vue vite-plugin-vue-devtools vitest
  bun add -d vite@^5.4.11 @vitejs/plugin-vue@^5.2.1 vite-plugin-vue-devtools@^7.6.10 vitest@^2.1.8
  ```

- Vite 7.x requires Node.js 20.19+ and has compatibility issues with Bun's crypto API

## Migration from Docker-based Setup

If you're migrating from the old Docker-based setup, see [MIGRATION.md](MIGRATION.md) for detailed instructions.

## Future Improvements (TODO)

### 1. Async Processing for Scalability

To handle a large number of concurrent requests more efficiently, consider implementing:

- **Message Queue System**: Integrate a message queue (e.g., BullMQ, RabbitMQ) for file upload/processing tasks
- **Background Workers**: Offload heavy operations like file processing, thumbnail generation, and search indexing to background workers
- **Job Scheduling**: Implement job queuing for batch operations (bulk uploads, deletions, etc.)
- **Rate Limiting**: Add rate limiting middleware to prevent abuse and manage concurrent requests
- **Caching Layer**: Implement Redis or similar for caching frequently accessed metadata and search results

Benefits:

- Improved response times for API requests
- Better handling of large file uploads
- Prevents server overload during peak usage
- Enables horizontal scaling of worker processes

### 2. Authentication & User Data Ownership

Add user authentication and multi-tenancy support:

- **Authentication System**: Implement JWT-based authentication (e.g., using Lucia Auth, Passport, or Auth.js)
- **User Model**: Add User table to Prisma schema with relationships to folders and files
- **Ownership & Permissions**:
  - Add `userId` field to File and Folder models
  - Implement role-based access control (RBAC) or attribute-based access control (ABAC)
  - Support sharing files/folders between users with different permission levels (read, write, admin)
- **User Isolation**: Ensure users can only access their own files and folders
- **Audit Logging**: Track user actions for security and compliance
- **Storage Quotas**: Implement per-user storage limits and usage tracking

Benefits:

- Multi-user support for production deployment
- Enhanced security and data privacy
- Compliance with data protection regulations
- Support for team collaboration features

## License

MIT
