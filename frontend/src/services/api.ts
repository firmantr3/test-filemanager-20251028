import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api'

console.log('API Base URL:', API_BASE_URL)

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

export interface Folder {
  id: string
  name: string
  path: string
  parentId: string | null
  createdAt: string
  updatedAt: string
  children?: Folder[]
  files?: FileItem[]
  _count?: {
    files: number
    children: number
  }
}

export interface FileItem {
  id: string
  name: string
  folderId: string | null
  size: number
  mimeType: string
  path: string
  createdAt: string
  updatedAt: string
}

export const folderApi = {
  getFolders: (parentId?: string) =>
    api.get<{ success: boolean; data: Folder[] }>('/folders', {
      params: { parentId },
    }),

  getFolderById: (id: string) =>
    api.get<{ success: boolean; data: Folder }>(`/folders/${id}`),

  createFolder: (data: { name: string; parentId?: string }) =>
    api.post<{ success: boolean; data: Folder }>('/folders', data),

  updateFolder: (id: string, data: { name: string }) =>
    api.patch<{ success: boolean; data: Folder }>(`/folders/${id}`, data),

  deleteFolder: (id: string) =>
    api.delete<{ success: boolean; message: string }>(`/folders/${id}`),

  searchFolders: (query: string) =>
    api.get<{ success: boolean; data: any[] }>(`/folders/search/${query}`),
}

export const fileApi = {
  getFiles: (folderId?: string | null) =>
    api.get<{ success: boolean; data: FileItem[] }>('/files', {
      params: folderId !== null && folderId !== undefined ? { folderId } : {},
    }),

  getFileById: (id: string, includeContent = false) =>
    api.get<{ success: boolean; data: FileItem }>(`/files/${id}`, {
      params: { includeContent: includeContent.toString() },
    }),

  downloadFile: (id: string) => `${API_BASE_URL}/files/${id}/download`,

  uploadFile: (data: { file: File; folderId?: string | null; name?: string }) => {
    const formData = new FormData()
    formData.append('file', data.file)
    if (data.folderId) formData.append('folderId', data.folderId)
    if (data.name) formData.append('name', data.name)

    return api.post<{ success: boolean; data: FileItem }>('/files', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
  },

  updateFile: (id: string, data: { name?: string; file?: File }) => {
    const formData = new FormData()
    if (data.name) formData.append('name', data.name)
    if (data.file) formData.append('file', data.file)

    return api.patch<{ success: boolean; data: FileItem }>(`/files/${id}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
  },

  deleteFile: (id: string) =>
    api.delete<{ success: boolean; message: string }>(`/files/${id}`),

  searchFiles: (query: string) =>
    api.get<{ success: boolean; data: any[] }>(`/files/search/${query}`),
}

export default api
