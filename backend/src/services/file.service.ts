import prisma from '../config/database'
import meiliClient from '../config/meilisearch'
import { IFile } from '../types'

export interface CreateFileDto {
  name: string
  folderId: string | null
  content: Buffer
  mimeType?: string
}

export interface UpdateFileDto {
  name?: string
  content?: Buffer
  mimeType?: string
}

export const fileService = {
  async createFile(data: CreateFileDto) {
    let path: string
    
    if (data.folderId) {
      const folder = await prisma.folder.findUnique({
        where: { id: data.folderId }
      })

      if (!folder) {
        throw new Error('Folder not found')
      }

      path = `${folder.path}/${data.name}`
    } else {
      // File is in root
      path = `/${data.name}`
    }

    const fileData: any = {
      name: data.name,
      content: data.content,
      size: data.content.length,
      mimeType: data.mimeType || 'application/octet-stream',
      path,
    }
    
    if (data.folderId) {
      fileData.folderId = data.folderId
    }

    const file = await prisma.file.create({
      data: fileData
    })

    // Index in Meilisearch (without binary content)
    await meiliClient.index('files').addDocuments([{
      id: file.id,
      name: file.name,
      path: file.path,
      folderId: file.folderId,
      size: file.size,
      mimeType: file.mimeType,
      createdAt: file.createdAt.toISOString(),
    }])

    return file
  },

  async getFilesByFolder(folderId: string | null) {
    return prisma.file.findMany({
      where: { folderId: folderId ?? undefined },
      select: {
        id: true,
        name: true,
        size: true,
        mimeType: true,
        path: true,
        folderId: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: { name: 'asc' }
    })
  },

  async getFileById(id: string, includeContent = false): Promise<Partial<IFile> | null> {
    if (includeContent) {
      return prisma.file.findUnique({
        where: { id }
      })
    }
    
    return prisma.file.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        folderId: true,
        size: true,
        mimeType: true,
        path: true,
        createdAt: true,
        updatedAt: true,
      }
    })
  },

  async updateFile(id: string, data: UpdateFileDto) {
    const file = await prisma.file.findUnique({
      where: { id },
      include: { folder: true }
    })

    if (!file) {
      throw new Error('File not found')
    }

    const updateData: any = {}
    
    if (data.name) {
      updateData.name = data.name
      if (file.folder) {
        updateData.path = `${file.folder.path}/${data.name}`
      } else {
        updateData.path = `/${data.name}`
      }
    }
    
    if (data.content) {
      updateData.content = data.content
      updateData.size = data.content.length
    }
    
    if (data.mimeType) {
      updateData.mimeType = data.mimeType
    }

    const updated = await prisma.file.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        name: true,
        folderId: true,
        size: true,
        mimeType: true,
        path: true,
        createdAt: true,
        updatedAt: true,
      }
    })

    // Update in Meilisearch
    await meiliClient.index('files').updateDocuments([{
      id: updated.id,
      name: updated.name,
      path: updated.path,
      folderId: updated.folderId,
      size: updated.size,
      mimeType: updated.mimeType,
    }])

    return updated
  },

  async deleteFile(id: string) {
    const file = await prisma.file.delete({
      where: { id }
    })

    // Remove from Meilisearch
    await meiliClient.index('files').deleteDocument(id)

    return file
  },

  async searchFiles(query: string) {
    const results = await meiliClient.index('files').search(query)
    return results.hits
  }
}
