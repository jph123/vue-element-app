import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import notesData from '@/data/notes.json'

export const useNotesStore = defineStore('notes', () => {
  const notes = ref(notesData)

  // 分类列表
  const categories = computed(() => {
    const map = new Map()
    notes.value.forEach((note) => {
      if (!map.has(note.category)) {
        map.set(note.category, [])
      }
      map.get(note.category).push(note)
    })
    return Array.from(map.entries()).map(([name, items]) => ({ name, items }))
  })

  // 按 id 查找
  function getNoteById(id) {
    return notes.value.find((n) => n.id === id)
  }

  // 搜索
  function search(keyword) {
    if (!keyword || !keyword.trim()) return []
    const kw = keyword.toLowerCase().trim()
    const results = []
    notes.value.forEach((note) => {
      note.qa.forEach((qa) => {
        if (
          qa.question.toLowerCase().includes(kw) ||
          note.title.toLowerCase().includes(kw)
        ) {
          results.push({
            noteId: note.id,
            noteTitle: note.title,
            num: qa.num,
            question: qa.question
          })
        }
      })
    })
    return results
  }

  return { notes, categories, getNoteById, search }
})
