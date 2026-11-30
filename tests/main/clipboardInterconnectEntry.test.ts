import { describe, expect, it } from 'vitest'
import { buildInterconnectEntry } from '../../internal-plugins/system/src/utils/clipboardPayload.js'

describe('clipboard interconnect entry', () => {
  it('sends text entries with their full content', () => {
    expect(buildInterconnectEntry({ type: 'text', content: '一段文字' })).toEqual({
      type: 'text',
      text: '一段文字'
    })
  })

  it('ignores empty text entries', () => {
    expect(buildInterconnectEntry({ type: 'text', content: '' })).toBeNull()
    expect(buildInterconnectEntry(null)).toBeNull()
  })

  it('keeps a single clipboard image as an image payload', () => {
    expect(buildInterconnectEntry({ type: 'image', imagePath: 'C:\\data\\picture.png' })).toEqual({
      type: 'image',
      imagePath: 'C:\\data\\picture.png'
    })
  })

  it('treats one image file as an image and multiple images as a file collection', () => {
    expect(
      buildInterconnectEntry({
        type: 'file',
        category: 'image',
        files: [{ name: 'a.png', path: 'C:\\data\\a.png', exists: true }]
      })
    ).toEqual({ type: 'image', imagePath: 'C:\\data\\a.png' })

    expect(
      buildInterconnectEntry({
        type: 'file',
        category: 'image',
        files: [
          { name: 'a.png', path: 'C:\\data\\a.png', exists: true },
          { name: 'b.png', path: 'C:\\data\\b.png', exists: true }
        ]
      })
    ).toEqual({ type: 'file', files: ['C:\\data\\a.png', 'C:\\data\\b.png'] })
  })

  it('drops missing files and folders from the transfer payload', () => {
    expect(
      buildInterconnectEntry({
        type: 'file',
        files: [
          { name: 'a.txt', path: 'C:\\data\\a.txt', exists: true },
          { name: 'gone.txt', path: 'C:\\data\\gone.txt', exists: false },
          { name: 'folder', path: 'C:\\data\\folder', isDirectory: true, exists: true }
        ]
      })
    ).toEqual({ type: 'file', files: ['C:\\data\\a.txt'] })

    expect(
      buildInterconnectEntry({
        type: 'file',
        files: [{ name: 'folder', path: 'C:\\data\\folder', isDirectory: true, exists: true }]
      })
    ).toBeNull()
  })
})
