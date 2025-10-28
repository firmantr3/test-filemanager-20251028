import { cors } from '@elysiajs/cors';
import { Elysia } from "elysia";
import prisma from './config/database';
import { initializeMeilisearch } from './config/meilisearch';
import { fileRoutes } from './routes/file.routes';
import { folderRoutes } from './routes/folder.routes';

const PORT = parseInt(process.env.PORT || "3000");

// Initialize the application
const initialize = async () => {
  try {
    // Test database connection
    await prisma.$connect()
    console.log('✓ Database connected successfully')

    // Initialize Meilisearch
    await initializeMeilisearch()

    console.log('✓ All services initialized successfully')
  } catch (error) {
    console.error('Failed to initialize services:', error)
    process.exit(1)
  }
}

const app = new Elysia()
  .use(cors({
    origin: ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:4173'],
    credentials: true,
  }))
  .get("/", () => ({
    message: "File Manager API",
    version: "1.0.0",
    endpoints: {
      folders: "/api/folders",
      files: "/api/files"
    }
  }))
  .group('/api', (app) =>
    app
      .use(folderRoutes)
      .use(fileRoutes)
  )
  .listen(PORT);

// Initialize services and start server
initialize().then(() => {
  console.log(
    `🦊 Elysia is running at ${app.server?.hostname}:${app.server?.port}`
  );
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  await prisma.$disconnect()
  process.exit(0)
})
