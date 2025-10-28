import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { Elysia } from "elysia";
import prisma from "../config/database";
import { fileRoutes } from "../routes/file.routes";
import { folderRoutes } from "../routes/folder.routes";

// Test app
const app = new Elysia().use(folderRoutes).use(fileRoutes);

describe("File Routes", () => {
  let testFolderId: string;
  let testFileId: string;

  beforeAll(async () => {
    // Create a test folder
    const folder = await prisma.folder.create({
      data: {
        name: "test-file-folder",
        path: "/test-file-folder",
      },
    });
    testFolderId = folder.id;
  });

  afterAll(async () => {
    // Cleanup test data
    await prisma.file.deleteMany({
      where: {
        name: {
          startsWith: "test-",
        },
      },
    });
    await prisma.folder.deleteMany({
      where: {
        name: "test-file-folder",
      },
    });
    await prisma.$disconnect();
  });

  test("POST /files - create file", async () => {
    const formData = new FormData();
    const blob = new Blob(["Hello, World!"], { type: "text/plain" });
    const file = new File([blob], "test-file.txt", { type: "text/plain" });

    formData.append("file", file);
    formData.append("folderId", testFolderId);
    formData.append("name", "test-file.txt");

    const response = await app
      .handle(
        new Request("http://localhost/files", {
          method: "POST",
          body: formData,
        })
      )
      .then((res) => res.json());

    expect(response.success).toBe(true);
    expect(response.data.name).toBe("test-file.txt");
    expect(response.data.mimeType).toContain("text/plain");
    testFileId = response.data.id;
  });

  test("GET /files - get files by folder", async () => {
    const response = await app
      .handle(new Request(`http://localhost/files?folderId=${testFolderId}`))
      .then((res) => res.json());

    expect(response.success).toBe(true);
    expect(Array.isArray(response.data)).toBe(true);
    expect(response.data.length).toBeGreaterThan(0);
  });

  test("GET /files/:id - get file by id", async () => {
    const response = await app
      .handle(new Request(`http://localhost/files/${testFileId}`))
      .then((res) => res.json());

    expect(response.success).toBe(true);
    expect(response.data.id).toBe(testFileId);
  });

  test("GET /files/:id/download - download file", async () => {
    const response = await app.handle(
      new Request(`http://localhost/files/${testFileId}/download`)
    );

    expect(response.status).toBe(200);
    expect(response.headers.get("Content-Type")).toContain("text/plain");
  });

  test("DELETE /files/:id - delete file", async () => {
    const response = await app
      .handle(
        new Request(`http://localhost/files/${testFileId}`, {
          method: "DELETE",
        })
      )
      .then((res) => res.json());

    expect(response.success).toBe(true);
  });
});
