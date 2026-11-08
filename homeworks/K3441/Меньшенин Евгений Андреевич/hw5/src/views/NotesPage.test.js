import { afterEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { flushPromises, mount } from '@vue/test-utils'
import NotesPage from './NotesPage.vue'
import { createNotesPinia } from '../stores'
import useNotesStore from '../stores/notes'

const sample = { id: '1', name: 'Идея для завтрака', text: 'Добавить к сырникам лимонную цедру.', userId: 1 }
const wrappers = []
const memoryStorage = () => {
  const values = new Map()
  return { getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) }
}

function render(api, storage = memoryStorage()) {
  const pinia = createNotesPinia({ api, storage })
  const wrapper = mount(NotesPage, { global: { plugins: [pinia], stubs: { RouterLink: { template: '<a><slot /></a>' } } } })
  wrappers.push(wrapper)
  return { wrapper, store: useNotesStore(pinia) }
}

afterEach(() => wrappers.splice(0).forEach((wrapper) => wrapper.unmount()))

describe('Кулинарный блокнот', () => {
  it('loads notes on mount and passes name/text to real cards', async () => {
    let finish
    const api = { getAll: vi.fn(() => new Promise((resolve) => { finish = resolve })) }
    const { wrapper } = render(api)
    expect(wrapper.get('[role="status"]').text()).toContain('Загружаем')
    finish({ data: [sample] })
    await flushPromises()
    expect(wrapper.get('article h3').text()).toBe(sample.name)
    expect(wrapper.get('article p').text()).toBe(sample.text)
    expect(api.getAll).toHaveBeenCalledTimes(1)
  })

  it('shows an empty state after an empty response', async () => {
    const { wrapper } = render({ getAll: async () => ({ data: [] }) })
    await flushPromises()
    expect(wrapper.get('[data-testid="empty-state"]').text()).toContain('Пока нет заметок')
    expect(wrapper.find('article').exists()).toBe(false)
  })

  it('creates via POST, reloads and clears the reactive model before a second submission', async () => {
    const notes = []
    const api = {
      getAll: vi.fn(async () => ({ data: [...notes] })),
      createNote: vi.fn(async (note) => { notes.push({ ...note, id: String(notes.length + 1) }); return { data: notes.at(-1) } }),
    }
    const { wrapper, store } = render(api)
    await flushPromises()
    await wrapper.get('#note-name').setValue('  Соус к пасте  ')
    await wrapper.get('#note-text').setValue('  Оставить немного воды от варки.  ')
    await wrapper.get('form').trigger('submit')
    await flushPromises()
    expect(api.createNote).toHaveBeenCalledWith({ name: 'Соус к пасте', text: 'Оставить немного воды от варки.', userId: 1 })
    expect(api.getAll).toHaveBeenCalledTimes(2)
    expect(Array.isArray(store.notes)).toBe(true)
    expect(wrapper.get('#note-name').element.value).toBe('')
    expect(wrapper.get('#note-text').element.value).toBe('')
    expect(wrapper.vm.form).toEqual({ name: '', text: '', userId: 1 })
    await wrapper.get('form').trigger('submit')
    await flushPromises()
    expect(api.createNote).toHaveBeenCalledTimes(1)
    expect(wrapper.get('[data-testid="validation-error"]').text()).toContain('название')
  })

  it('retains the draft after a failed POST and supports retry', async () => {
    const api = { getAll: async () => ({ data: [] }), createNote: vi.fn().mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce({ data: sample }) }
    const { wrapper } = render(api)
    await flushPromises()
    await wrapper.get('#note-name').setValue(sample.name)
    await wrapper.get('#note-text').setValue(sample.text)
    await wrapper.get('form').trigger('submit')
    await flushPromises()
    expect(wrapper.get('[data-testid="submit-error"]').text()).toContain('Не удалось сохранить')
    expect(wrapper.get('#note-name').element.value).toBe(sample.name)
    await wrapper.get('form').trigger('submit')
    await flushPromises()
    expect(api.createNote).toHaveBeenCalledTimes(2)
    expect(wrapper.get('#note-name').element.value).toBe('')
  })

  it('shows a load error with a working retry and never mistakes it for an empty list', async () => {
    const api = { getAll: vi.fn().mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce({ data: [sample] }) }
    const { wrapper } = render(api)
    await flushPromises()
    expect(wrapper.get('[data-testid="load-error"]').text()).toContain('Не удалось загрузить')
    expect(wrapper.find('[data-testid="empty-state"]').exists()).toBe(false)
    await wrapper.get('[data-testid="retry-load"]').trigger('click')
    await flushPromises()
    expect(wrapper.get('article h3').text()).toBe(sample.name)
  })

  it('does not offer a duplicate POST when creation succeeds but refreshing fails', async () => {
    const api = { getAll: vi.fn().mockResolvedValueOnce({ data: [] }).mockRejectedValueOnce(new Error('offline')), createNote: vi.fn(async () => ({ data: sample })) }
    const { wrapper } = render(api)
    await flushPromises()
    await wrapper.get('#note-name').setValue(sample.name)
    await wrapper.get('#note-text').setValue(sample.text)
    await wrapper.get('form').trigger('submit')
    await flushPromises()
    expect(wrapper.get('[data-testid="submit-success"]').text()).toContain('сохранена')
    expect(wrapper.get('[data-testid="load-error"]').text()).toContain('Не удалось загрузить')
    expect(wrapper.vm.form.name).toBe('')
    expect(api.createNote).toHaveBeenCalledTimes(1)
  })

  it('prevents duplicate creation while a request is pending', async () => {
    let finish
    const api = { getAll: async () => ({ data: [] }), createNote: vi.fn(() => new Promise((resolve) => { finish = resolve })) }
    const { wrapper } = render(api)
    await flushPromises()
    await wrapper.get('#note-name').setValue(sample.name)
    await wrapper.get('#note-text').setValue(sample.text)
    await wrapper.get('form').trigger('submit')
    await wrapper.get('form').trigger('submit')
    expect(api.createNote).toHaveBeenCalledTimes(1)
    expect(wrapper.get('button[type="submit"]').element.disabled).toBe(true)
    finish({ data: sample })
    await flushPromises()
  })

  it('persists notes in localStorage and keeps cached cards visible when offline', async () => {
    const storage = memoryStorage()
    const first = render({ getAll: async () => ({ data: [sample] }) }, storage)
    await flushPromises()
    await nextTick()
    first.wrapper.unmount()
    const second = render({ getAll: async () => { throw new Error('offline') } }, storage)
    await flushPromises()
    expect(second.wrapper.get('article h3').text()).toBe(sample.name)
    expect(second.wrapper.get('[data-testid="load-error"]').text()).toContain('сохранённые')
    expect(second.wrapper.find('[data-testid="empty-state"]').exists()).toBe(false)
  })
})
