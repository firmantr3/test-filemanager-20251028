<script setup lang="ts">
import { Button } from '@/components/ui/button'
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar'
import { ChevronUp, FolderIcon, Home, Plus, X } from 'lucide-vue-next'
import { computed } from 'vue'
import type { Folder } from '../services/api'

interface Props {
  folders: Folder[]
  currentFolderId: string | null
  loading?: boolean
  currentFolder: Folder | null
}

const props = defineProps<Props>()

const emit = defineEmits<{
  select: [folderId: string | null]
  create: [parentId: string | null]
  delete: [folder: Folder]
}>()

// Get folders to display - only children of current folder
const currentFolders = computed(() => {
  return props.folders.filter((folder) => {
    // If no folder is selected, show root folders (parentId === null)
    if (props.currentFolderId === null) {
      return folder.parentId === null
    }
    // Otherwise, show folders whose parent is the current folder
    return folder.parentId === props.currentFolderId
  })
})

// Get current folder name for display
const currentFolderName = computed(() => {
  // console.log('currentFolderName', { folderId: props.currentFolderId, props })
  if (!props.currentFolderId) return 'Root'
  return props.currentFolder.name ?? '-'
})

const goToParent = () => {
  // console.log('up clicked', props.currentFolderId)
  if (!props.currentFolderId) return
  if (props.currentFolder?.parentId) {
    emit('select', props.currentFolder.parentId)
  } else {
    emit('select', null)
  }
}
</script>

<template>
  <div class="flex flex-col h-full">
    <!-- Current Folder Header with actions -->
    <div class="flex items-center justify-between px-3 py-2 border-b">
      <div class="flex items-center gap-2 flex-1 min-w-0">
        <Home v-if="!currentFolderId" class="h-4 w-4 shrink-0" />
        <FolderIcon v-else class="h-4 w-4 shrink-0" />
        <span class="text-sm font-medium truncate">{{ currentFolderName }}</span>
      </div>
      <div class="flex items-center gap-1 shrink-0">
        <button
          v-if="currentFolderId"
          @click="goToParent"
          class="h-7 w-7 inline-flex items-center justify-center rounded-md hover:bg-accent hover:text-accent-foreground"
          title="Go to parent folder"
        >
          <ChevronUp class="h-4 w-4" />
        </button>
        <button
          @click="emit('create', currentFolderId)"
          class="h-7 w-7 inline-flex items-center justify-center rounded-md hover:bg-accent hover:text-accent-foreground"
          title="New folder"
        >
          <Plus class="h-4 w-4" />
        </button>
      </div>
    </div>

    <!-- Folder List -->
    <div class="flex-1 overflow-y-auto">
      <div v-if="loading" class="text-center text-muted-foreground text-sm py-4">Loading...</div>

      <SidebarMenu v-else>
        <!-- Current Folder's Children -->
        <SidebarMenuItem v-for="folder in currentFolders" :key="folder.id">
          <SidebarMenuButton
            :is-active="currentFolderId === folder.id"
            @click="emit('select', folder.id)"
            class="w-full justify-between group"
          >
            <div class="flex items-center min-w-0 flex-1">
              <FolderIcon class="mr-2 h-4 w-4 flex-shrink-0" />
              <span class="truncate">{{ folder.name }}</span>
              <span v-if="folder._count?.files" class="ml-2 text-xs text-muted-foreground">
                {{ folder._count.files }}
              </span>
            </div>
            <Button
              variant="ghost"
              size="icon"
              class="h-6 w-6 opacity-0 group-hover:opacity-100 flex-shrink-0"
              @click.stop="emit('delete', folder)"
            >
              <X class="h-3 w-3" />
            </Button>
          </SidebarMenuButton>
        </SidebarMenuItem>

        <SidebarMenuItem v-if="!loading && currentFolders.length === 0">
          <div class="px-2 py-1.5 text-sm text-muted-foreground">No folders yet</div>
        </SidebarMenuItem>
      </SidebarMenu>
    </div>
  </div>
</template>
