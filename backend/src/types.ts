export interface IFile {
  id: string
  name: string
  folderId: string | null
  size: number
  mimeType: string
  createdAt: Date
  updatedAt: Date
  deletedAt: Date | null
  content?: string | Buffer
}
