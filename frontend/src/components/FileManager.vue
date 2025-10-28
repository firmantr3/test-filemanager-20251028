<script setup lang="ts">
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import { Separator } from '@/components/ui/separator'
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from '@/components/ui/sidebar'
import { UploadIcon } from 'lucide-vue-next'
import { onMounted, ref } from 'vue'
import { fileApi, folderApi, type FileItem, type Folder } from '../services/api'
import FileList from './FileList.vue'
import FolderList from './FolderList.vue'

const folders = ref<Folder[]>([])
const files = ref<FileItem[]>([])
const currentFolderId = ref<string | null>(null)
const currentFolder = ref<Folder | null>(null)
const selectedFile = ref<FileItem | null>(null)
const loading = ref(false)
const filesLoading = ref(false)
const breadcrumbs = ref<Array<{ id: string | null; name: string; path: string }>>([
  { id: null, name: 'Root', path: '/' },
])

const loadFolders = async (parentId?: string) => {
  loading.value = true
  try {
    // Load ALL folders, not just children of a parent
    // The FolderList component will build the tree structure
    const response = await folderApi.getFolders(parentId)
    folders.value = response.data.data
  } catch (error) {
    console.error('Failed to load folders:', error)
  } finally {
    loading.value = false
  }
}

const loadFiles = async (folderId: string | null) => {
  filesLoading.value = true
  try {
    const response = await fileApi.getFiles(folderId)
    files.value = response.data.data
  } catch (error) {
    console.error('Failed to load files:', error)
    files.value = []
  } finally {
    filesLoading.value = false
  }
}

const loadCurrentFolder = async (folderId: string | null) => {
  if (!folderId) {
    currentFolder.value = null
    breadcrumbs.value = [{ id: null, name: 'Root', path: '/' }]
    return
  }

  try {
    const response = await folderApi.getFolderById(folderId)
    currentFolder.value = response.data.data

    // Build breadcrumbs from path
    const pathParts = currentFolder.value.path.split('/').filter(Boolean)
    breadcrumbs.value = [{ id: null, name: 'Root', path: '/' }]

    let currentPath = ''
    for (const part of pathParts) {
      currentPath += `/${part}`
      breadcrumbs.value.push({
        id: currentPath === currentFolder.value.path ? currentFolder.value.id : '',
        name: part,
        path: currentPath,
      })
    }
  } catch (error) {
    console.error('Failed to load folder:', error)
  }
}

const selectFolder = async (folderId: string | null) => {
  currentFolderId.value = folderId
  // console.log('selectFolder click', { currentFolderId, folderId })
  await loadFolders(folderId)
  await loadCurrentFolder(folderId)
  // Don't reload folders - they're already loaded
  await loadFiles(folderId)
}

const createFolder = async (parentId: string | null) => {
  const name = prompt('Enter folder name:')
  if (!name) return

  try {
    await folderApi.createFolder({ name, parentId: parentId || undefined })
    await loadFolders() // Reload all folders to update tree
  } catch (error) {
    console.error('Failed to create folder:', error)
    alert('Failed to create folder')
  }
}

const deleteFolder = async (folder: Folder) => {
  if (!confirm(`Delete folder "${folder.name}"?`)) return

  try {
    await folderApi.deleteFolder(folder.id)
    await loadFolders() // Reload all folders to update tree
  } catch (error) {
    console.error('Failed to delete folder:', error)
    alert('Failed to delete folder')
  }
}

const uploadFile = async () => {
  const input = document.createElement('input')
  input.type = 'file'
  input.onchange = async (e: Event) => {
    const target = e.target as HTMLInputElement
    const file = target.files?.[0]
    if (!file) return

    try {
      await fileApi.uploadFile({
        file,
        folderId: currentFolderId.value,
      })
      await loadFiles(currentFolderId.value)
    } catch (error) {
      console.error('Failed to upload file:', error)
      alert('Failed to upload file')
    }
  }
  input.click()
}

const downloadFile = (file: FileItem) => {
  const url = fileApi.downloadFile(file.id)
  const a = document.createElement('a')
  a.href = url
  a.download = file.name
  a.click()
}

const deleteFile = async (file: FileItem) => {
  if (!confirm(`Delete file "${file.name}"?`)) return

  try {
    await fileApi.deleteFile(file.id)
    await loadFiles(currentFolderId.value)
  } catch (error) {
    console.error('Failed to delete file:', error)
    alert('Failed to delete file')
  }
}

const navigateToBreadcrumb = (index: number) => {
  const crumb = breadcrumbs.value[index]
  if (crumb) selectFolder(crumb.id)
}

onMounted(() => {
  loadFolders()
  loadFiles(null) // Load root files on mount
})
</script>

<template>
  <SidebarProvider>
    <Sidebar>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel> Folders </SidebarGroupLabel>
          <SidebarGroupContent>
            <FolderList
              :folders="folders"
              :current-folder-id="currentFolderId"
              :loading="loading"
              :currentFolder="currentFolder"
              @select="selectFolder"
              @create="createFolder"
              @delete="deleteFolder"
            />
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>

    <SidebarInset>
      <header class="flex h-16 shrink-0 items-center gap-2 border-b px-4">
        <SidebarTrigger class="-ml-1" />
        <Separator orientation="vertical" class="mr-2 h-4" />
        <Breadcrumb>
          <BreadcrumbList>
            <template v-for="(crumb, index) in breadcrumbs" :key="index">
              <BreadcrumbItem v-if="index < breadcrumbs.length - 1">
                <BreadcrumbLink as-child>
                  <button @click="navigateToBreadcrumb(index)" class="hover:underline">
                    {{ crumb.name }}
                  </button>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbItem v-else>
                <BreadcrumbPage>{{ crumb.name }}</BreadcrumbPage>
              </BreadcrumbItem>
              <BreadcrumbSeparator v-if="index < breadcrumbs.length - 1" />
            </template>
          </BreadcrumbList>
        </Breadcrumb>

        <button
          @click="uploadFile"
          class="ml-auto px-2 py-1 text-xs bg-green-500 text-white rounded hover:bg-green-600"
          title="Upload File"
        >
          <UploadIcon />
        </button>
      </header>

      <div class="flex flex-1 flex-col gap-4 p-4">
        <FileList
          :files="files"
          :loading="filesLoading"
          :selected-file-id="selectedFile?.id"
          @select="selectedFile = $event"
          @upload="uploadFile"
          @download="downloadFile"
          @delete="deleteFile"
        />
      </div>
    </SidebarInset>
  </SidebarProvider>
</template>
