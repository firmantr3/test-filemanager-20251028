import { Elysia, t } from 'elysia'
import { fileService } from '../services/file.service'

export const fileRoutes = new Elysia({ prefix: '/files' })
  .get('/', async ({ query }) => {
    const files = await fileService.getFilesByFolder(query.folderId || null)
    return { success: true, data: files }
  }, {
    query: t.Object({
      folderId: t.Optional(t.String())
    })
  })
  
  .get('/:id', async ({ params, query, set }) => {
    try {
      const file = await fileService.getFileById(params.id, query.includeContent === 'true')
      if (!file) {
        set.status = 404
        return { success: false, message: 'File not found' }
      }
      return { success: true, data: file }
    } catch (err: any) {
      set.status = 500
      return { success: false, message: err.message }
    }
  }, {
    query: t.Object({
      includeContent: t.Optional(t.String())
    })
  })
  
  .get('/:id/download', async ({ params, set }) => {
    try {
      const file = await fileService.getFileById(params.id, true)
      if (!file || !file.content) {
        set.status = 404
        return { success: false, message: 'File not found' }
      }
      
      set.headers['Content-Type'] = file.mimeType || 'application/octet-stream'
      set.headers['Content-Disposition'] = `attachment; filename="${file.name}"`
      
      return file.content
    } catch (err: any) {
      set.status = 500
      return { success: false, message: err.message }
    }
  })
  
  .post('/', async ({ body, set }) => {
    try {
      // Handle file upload
      const content = await body.file.arrayBuffer()
      const buffer = Buffer.from(content)
      
      const file = await fileService.createFile({
        name: body.name || body.file.name,
        folderId: body.folderId || null,
        content: buffer,
        mimeType: body.file.type || 'application/octet-stream'
      })
      
      return { success: true, data: file }
    } catch (err: any) {
      set.status = 400
      return { success: false, message: err.message }
    }
  }, {
    body: t.Object({
      file: t.File(),
      folderId: t.Optional(t.String()),
      name: t.Optional(t.String())
    })
  })
  
  .patch('/:id', async ({ params, body, set }) => {
    try {
      let content: Buffer | undefined
      
      if (body.file) {
        const arrayBuffer = await body.file.arrayBuffer()
        content = Buffer.from(arrayBuffer)
      }
      
      const file = await fileService.updateFile(params.id, {
        name: body.name,
        content,
        mimeType: body.file?.type
      })
      
      return { success: true, data: file }
    } catch (err: any) {
      set.status = 400
      return { success: false, message: err.message }
    }
  }, {
    body: t.Object({
      name: t.Optional(t.String()),
      file: t.Optional(t.File())
    })
  })
  
  .delete('/:id', async ({ params, set }) => {
    try {
      await fileService.deleteFile(params.id)
      return { success: true, message: 'File deleted successfully' }
    } catch (err: any) {
      set.status = 400
      return { success: false, message: err.message }
    }
  })
  
  .get('/search/:query', async ({ params }) => {
    const results = await fileService.searchFiles(params.query)
    return { success: true, data: results }
  })
