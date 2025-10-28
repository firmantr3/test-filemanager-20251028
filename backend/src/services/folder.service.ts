import prisma from '../config/database'
import meiliClient from '../config/meilisearch'

export interface CreateFolderDto {
  name: string
  parentId?: string
}

export interface UpdateFolderDto {
  name: string
}

export const folderService = {
  async createFolder(data: CreateFolderDto) {
    // Build the path based on parent
    let path = `/${data.name}`
    
    if (data.parentId) {
      const parent = await prisma.folder.findUnique({
        where: { id: data.parentId }
      })
      
      if (!parent) {
        throw new Error('Parent folder not found')
      }
      
      path = `${parent.path}/${data.name}`
    }

    const folder = await prisma.folder.create({
      data: {
        name: data.name,
        parentId: data.parentId || null,
        path,
      },
      include: {
        children: true,
        files: true,
      }
    })

    // Index in Meilisearch
    await meiliClient.index('folders').addDocuments([{
      id: folder.id,
      name: folder.name,
      path: folder.path,
      parentId: folder.parentId,
      createdAt: folder.createdAt.toISOString(),
    }])

    return folder
  },

  async getFolders(parentId?: string) {
    return prisma.folder.findMany({
      where: {
        parentId: parentId || null,
      },
      include: {
        children: true,
        _count: {
          select: { files: true, children: true }
        }
      },
      orderBy: { name: 'asc' }
    })
  },

  async getFolderById(id: string) {
    return prisma.folder.findUnique({
      where: { id },
      include: {
        children: true,
        files: {
          select: {
            id: true,
            name: true,
            size: true,
            mimeType: true,
            createdAt: true,
            updatedAt: true,
          }
        },
        parent: true,
      }
    })
  },

  async updateFolder(id: string, data: UpdateFolderDto) {
    const folder = await prisma.folder.findUnique({
      where: { id },
      include: { parent: true }
    })

    if (!folder) {
      throw new Error('Folder not found')
    }

    // Build new path
    const newPath = folder.parent 
      ? `${folder.parent.path}/${data.name}`
      : `/${data.name}`

    const updated = await prisma.folder.update({
      where: { id },
      data: {
        name: data.name,
        path: newPath,
      },
      include: {
        children: true,
        files: true,
      }
    })

    // Update in Meilisearch
    await meiliClient.index('folders').updateDocuments([{
      id: updated.id,
      name: updated.name,
      path: updated.path,
      parentId: updated.parentId,
    }])

    return updated
  },

  async deleteFolder(id: string) {
    const folder = await prisma.folder.delete({
      where: { id }
    })

    // Remove from Meilisearch
    await meiliClient.index('folders').deleteDocument(id)

    return folder
  },

  async searchFolders(query: string) {
    const results = await meiliClient.index('folders').search(query)
    return results.hits
  }
}
