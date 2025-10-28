import { afterAll, describe, expect, test } from "bun:test";
import { Elysia } from "elysia";
import prisma from "../config/database";
import { folderRoutes } from "../routes/folder.routes";

// Test app
const app = new Elysia().use(folderRoutes);

describe("Folder Routes", () => {
  let testFolderId: string;

  afterAll(async () => {
    // Cleanup test data
    await prisma.folder.deleteMany({
      where: {
        name: {
          startsWith: "test-",
        },
      },
    });
    await prisma.$disconnect();
  });

  test("POST /folders - create root folder", async () => {
    const response = await app
      .handle(
        new Request("http://localhost/folders", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: "test-root-folder",
          }),
        })
      )
      .then((res) => res.json());

    expect(response.success).toBe(true);
    expect(response.data.name).toBe("test-root-folder");
    expect(response.data.path).toBe("/test-root-folder");
    testFolderId = response.data.id;
  });

  test("POST /folders - create child folder", async () => {
    const response = await app
      .handle(
        new Request("http://localhost/folders", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: "test-child-folder",
            parentId: testFolderId,
          }),
        })
      )
      .then((res) => res.json());

    expect(response.success).toBe(true);
    expect(response.data.name).toBe("test-child-folder");
    expect(response.data.path).toBe("/test-root-folder/test-child-folder");
  });

  test("GET /folders - get root folders", async () => {
    const response = await app
      .handle(new Request("http://localhost/folders"))
      .then((res) => res.json());

    expect(response.success).toBe(true);
    expect(Array.isArray(response.data)).toBe(true);
  });

  test("GET /folders/:id - get folder by id", async () => {
    const response = await app
      .handle(new Request(`http://localhost/folders/${testFolderId}`))
      .then((res) => res.json());

    expect(response.success).toBe(true);
    expect(response.data.id).toBe(testFolderId);
  });

  test("PATCH /folders/:id - update folder", async () => {
    const response = await app
      .handle(
        new Request(`http://localhost/folders/${testFolderId}`, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: "test-root-folder-updated",
          }),
        })
      )
      .then((res) => res.json());

    expect(response.success).toBe(true);
    expect(response.data.name).toBe("test-root-folder-updated");
  });

  test("DELETE /folders/:id - delete folder", async () => {
    const response = await app
      .handle(
        new Request(`http://localhost/folders/${testFolderId}`, {
          method: "DELETE",
        })
      )
      .then((res) => res.json());

    expect(response.success).toBe(true);
  });
});
