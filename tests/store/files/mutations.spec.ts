import { describe, expect, it } from 'vitest'
import { getDefaultState } from '@/store/files'
import { mutations } from '@/store/files/mutations'
import type { FileStateFile } from '@/store/files/types'

const createRoot = () => {
    const state = getDefaultState()
    mutations.createRootDir(state, {
        name: 'gcodes',
        permissions: 'rw',
    })
    return state
}

const usbDirectory = {
    item: {
        path: 'U盘',
        root: 'gcodes',
        permissions: 'rw',
        modified: new Date(),
    },
}

describe('files directory mutations', () => {
    it('keeps repeated create_dir events idempotent', () => {
        const state = createRoot()

        mutations.setCreateDir(state, usbDirectory)
        mutations.setCreateDir(state, usbDirectory)

        expect(state.filetree[0].childrens).toHaveLength(1)
        expect(state.filetree[0].childrens?.[0].filename).toBe('U盘')
    })

    it('removes all stale directory duplicates on delete_dir', () => {
        const state = createRoot()
        const children = state.filetree[0].childrens as FileStateFile[]
        const staleDirectory = {
            isDirectory: true,
            filename: 'U盘',
            modified: new Date(),
            permissions: 'rw',
            childrens: [],
        }
        children.push({ ...staleDirectory }, { ...staleDirectory })

        mutations.setDeleteDir(state, usbDirectory)

        expect(children).toHaveLength(0)
    })
})
