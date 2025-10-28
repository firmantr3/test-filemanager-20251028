<script setup lang="ts">
import { ArrowBigDown, Trash } from 'lucide-vue-next'
import type { FileItem } from '../services/api'

interface Props {
  files: FileItem[]
  loading?: boolean
  selectedFileId?: string | null
}

defineProps<Props>()

const emit = defineEmits<{
  select: [file: FileItem]
  download: [file: FileItem]
  delete: [file: FileItem]
  upload: []
}>()

const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i]
}

const formatDate = (dateString: string): string => {
  const date = new Date(dateString)
  return date.toLocaleString()
}
</script>

<template>
  <div class="h-full flex flex-col bg-white">
    <div class="flex-1 overflow-y-auto">
      <div v-if="loading" class="text-center text-gray-500 text-sm py-4">Loading...</div>

      <div v-else-if="files.length === 0" class="text-center text-gray-500 text-sm py-4">
        No files in this folder
      </div>

      <table v-else class="w-full text-sm">
        <thead class="bg-gray-100 border-b border-gray-300 sticky top-0">
          <tr>
            <th class="text-left px-4 py-2 font-semibold">Name</th>
            <th class="text-left px-4 py-2 font-semibold">Size</th>
            <th class="text-left px-4 py-2 font-semibold">Type</th>
            <th class="text-left px-4 py-2 font-semibold">Modified</th>
            <th class="text-left px-4 py-2 font-semibold">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="file in files"
            :key="file.id"
            :class="[
              'border-b border-gray-200 hover:bg-blue-50 cursor-pointer',
              selectedFileId === file.id ? 'bg-blue-100' : '',
            ]"
            @click="emit('select', file)"
          >
            <td class="px-4 py-2 flex items-center gap-2">
              <span>📄</span>
              <span class="truncate">{{ file.name }}</span>
            </td>
            <td class="px-4 py-2 text-gray-600">{{ formatFileSize(file.size) }}</td>
            <td class="px-4 py-2 text-gray-600">{{ file.mimeType.split('/')[1] || 'file' }}</td>
            <td class="px-4 py-2 text-gray-600">{{ formatDate(file.updatedAt) }}</td>
            <td class="px-4 py-2">
              <div class="flex gap-2">
                <button
                  @click.stop="emit('download', file)"
                  class="px-2 py-1 text-xs bg-blue-500 text-white rounded hover:bg-blue-600"
                  title="Download"
                >
                  <ArrowBigDown />
                </button>
                <button
                  @click.stop="emit('delete', file)"
                  class="px-2 py-1 text-xs bg-red-500 text-white rounded hover:bg-red-600"
                  title="Delete"
                >
                  <Trash />
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
