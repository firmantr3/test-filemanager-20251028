import { Elysia, t } from 'elysia'
import { folderService } from '../services/folder.service'

export const folderRoutes = new Elysia({ prefix: '/folders' })
  .get('/', async ({ query }) => {
    const folders = await folderService.getFolders(query.parentId)
    return { success: true, data: folders }
  }, {
    query: t.Object({
      parentId: t.Optional(t.String())
    })
  })
  
  .get('/:id', async ({ params, set }) => {
    try {
      const folder = await folderService.getFolderById(params.id)
      if (!folder) {
        set.status = 404
        return { success: false, message: 'Folder not found' }
      }
      return { success: true, data: folder }
    } catch (err: any) {
      set.status = 500
      return { success: false, message: err.message }
    }
  })
  
  .post('/', async ({ body, set }) => {
    try {
      const folder = await folderService.createFolder(body)
      return { success: true, data: folder }
    } catch (err: any) {
      set.status = 400
      return { success: false, message: err.message }
    }
  }, {
    body: t.Object({
      name: t.String({ minLength: 1 }),
      parentId: t.Optional(t.String())
    })
  })
  
  .patch('/:id', async ({ params, body, set }) => {
    try {
      const folder = await folderService.updateFolder(params.id, body)
      return { success: true, data: folder }
    } catch (err: any) {
      set.status = 400
      return { success: false, message: err.message }
    }
  }, {
    body: t.Object({
      name: t.String({ minLength: 1 })
    })
  })
  
  .delete('/:id', async ({ params, set }) => {
    try {
      await folderService.deleteFolder(params.id)
      return { success: true, message: 'Folder deleted successfully' }
    } catch (err: any) {
      set.status = 400
      return { success: false, message: err.message }
    }
  })
  
  .get('/search/:query', async ({ params }) => {
    const results = await folderService.searchFolders(params.query)
    return { success: true, data: results }
  })
