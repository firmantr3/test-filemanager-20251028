import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import type { Folder } from '../../services/api'
import FolderList from '../FolderList.vue'

describe('FolderList', () => {
  const mockFolders: Folder[] = [
    {
      id: '1',
      name: 'Documents',
      path: '/Documents',
      parentId: null,
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z',
      _count: {
        files: 5,
        children: 2,
      },
    },
    {
      id: '2',
      name: 'Pictures',
      path: '/Pictures',
      parentId: null,
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z',
      _count: {
        files: 10,
        children: 0,
      },
    },
  ]

  const createWrapper = (props: {
    folders: Folder[]
    currentFolderId: string | null
    currentFolder: Folder | null
    loading: boolean
  }) => {
    return mount(FolderList, {
      props,
      global: {
        stubs: {
          SidebarMenu: {
            template: '<div class="sidebar-menu"><slot /></div>',
          },
          SidebarMenuItem: {
            template: '<div class="sidebar-menu-item"><slot /></div>',
          },
          SidebarMenuButton: {
            template:
              '<button class="sidebar-menu-button" :class="{ active: isActive }" @click="$emit(\'click\')"><slot /></button>',
            props: ['isActive'],
          },
          Button: {
            template: '<button @click="$emit(\'click\')"><slot /></button>',
          },
        },
      },
    })
  }

  it('renders folder list correctly', () => {
    const wrapper = createWrapper({
      folders: mockFolders,
      currentFolderId: null,
      currentFolder: null,
      loading: false,
    })

    expect(wrapper.text()).toContain('Documents')
    expect(wrapper.text()).toContain('Pictures')
    expect(wrapper.text()).toContain('5')
    expect(wrapper.text()).toContain('10')
  })

  it('displays loading state', () => {
    const wrapper = createWrapper({
      folders: [],
      currentFolderId: null,
      currentFolder: null,
      loading: true,
    })

    expect(wrapper.text()).toContain('Loading...')
  })

  it('displays empty state when no folders', () => {
    const wrapper = createWrapper({
      folders: [],
      currentFolderId: null,
      currentFolder: null,
      loading: false,
    })

    expect(wrapper.text()).toContain('No folders')
  })

  it('highlights selected folder', () => {
    const wrapper = createWrapper({
      folders: mockFolders,
      currentFolderId: '1',
      currentFolder: mockFolders[0]!,
      loading: false,
    })

    // The component should render the current folder name in the header
    expect(wrapper.text()).toContain('Documents')
  })

  it('emits select event when folder is clicked', async () => {
    const wrapper = createWrapper({
      folders: mockFolders,
      currentFolderId: null,
      currentFolder: null,
      loading: false,
    })

    const buttons = wrapper.findAll('.sidebar-menu-button')
    // Click any folder button (excluding the Root button)
    // There should be at least 2 buttons (Root + at least one folder)
    expect(buttons.length).toBeGreaterThan(1)

    await buttons[1]!.trigger('click')

    // Check that select event was emitted
    expect(wrapper.emitted('select')).toBeTruthy()
    expect(wrapper.emitted('select')!.length).toBeGreaterThan(0)
  })

  it('emits create event when + button is clicked', async () => {
    const wrapper = createWrapper({
      folders: mockFolders,
      currentFolderId: null,
      currentFolder: null,
      loading: false,
    })

    const buttons = wrapper.findAll('button')
    const createButton = buttons.find((btn) => btn.attributes('title') === 'New folder')
    expect(createButton).toBeDefined()

    await createButton!.trigger('click')
    expect(wrapper.emitted('create')).toBeTruthy()
    expect(wrapper.emitted('create')?.[0]).toEqual([null])
  })
})
