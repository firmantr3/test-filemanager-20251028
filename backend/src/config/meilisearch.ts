import { MeiliSearch } from 'meilisearch'

const meiliUrl = process.env.MEILISEARCH_URL || 'http://localhost:7700'
const meiliKey = process.env.MEILISEARCH_KEY || 'masterKey'

const meiliClient = new MeiliSearch({
  host: meiliUrl,
  apiKey: meiliKey,
})

export const initializeMeilisearch = async () => {
  try {
    // Create indexes for folders and files
    const indexes = ['folders', 'files']
    
    for (const indexName of indexes) {
      try {
        await meiliClient.createIndex(indexName, { primaryKey: 'id' })
        console.log(`✓ Created Meilisearch index: ${indexName}`)
      } catch (error: any) {
        if (error.code === 'index_already_exists') {
          console.log(`✓ Meilisearch index already exists: ${indexName}`)
        } else {
          throw error
        }
      }
    }

    // Configure searchable attributes
    const foldersIndex = meiliClient.index('folders')
    await foldersIndex.updateSearchableAttributes(['name', 'path'])
    await foldersIndex.updateFilterableAttributes(['parentId', 'path'])

    const filesIndex = meiliClient.index('files')
    await filesIndex.updateSearchableAttributes(['name', 'path', 'mimeType'])
    await filesIndex.updateFilterableAttributes(['folderId', 'mimeType', 'path'])

    console.log('✓ Meilisearch initialized successfully')
  } catch (error) {
    console.error('Failed to initialize Meilisearch:', error)
    throw error
  }
}

export default meiliClient
