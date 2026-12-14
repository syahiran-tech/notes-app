<script setup>
import { computed, onMounted, reactive, ref, watchEffect } from 'vue'
import { createNote, deleteNote, getNotes, updateNote } from './api.js'

const notes = ref([])
const search = ref('')
const loading = ref(true)
const busy = ref(false)
const error = ref('')
const editor = ref(null)
const confirmBox = ref(null)
const pendingDelete = ref(null)
const form = reactive({ id: null, title: '', content: '' })

const accents = ['border-t-primary', 'border-t-secondary', 'border-t-accent', 'border-t-info', 'border-t-success']

const dark = ref(window.matchMedia('(prefers-color-scheme: dark)').matches)
watchEffect(() => (document.documentElement.dataset.theme = dark.value ? 'dark' : 'light'))

const toast = ref('')
let toastTimer
function notify(message) {
  toast.value = message
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => (toast.value = ''), 2500)
}

const filtered = computed(() => {
  const q = search.value.trim().toLowerCase()
  return notes.value.filter((n) => `${n.title} ${n.content}`.toLowerCase().includes(q))
})

async function run(action) {
  busy.value = true
  error.value = ''
  try {
    await action()
  } catch (e) {
    error.value = e.message
  } finally {
    busy.value = false
  }
}

const refresh = async () => (notes.value = await getNotes())

onMounted(async () => {
  await run(refresh)
  loading.value = false
})

function openEditor(note) {
  error.value = ''
  Object.assign(form, { id: note?.id ?? null, title: note?.title ?? '', content: note?.content ?? '' })
  editor.value.showModal()
}

const save = () =>
  run(async () => {
    const data = { title: form.title, content: form.content }
    await (form.id ? updateNote(form.id, data) : createNote(data))
    editor.value.close()
    notify(form.id ? 'Note updated' : 'Note created')
    await refresh()
  })

function askDelete(note) {
  error.value = ''
  pendingDelete.value = note
  confirmBox.value.showModal()
}

const confirmDelete = () =>
  run(async () => {
    await deleteNote(pendingDelete.value.id)
    confirmBox.value.close()
    notify('Note deleted')
    await refresh()
  })
</script>

<template>
  <div class="min-h-screen bg-base-200">
    <header class="bg-gradient-to-r from-primary via-secondary to-accent text-white shadow-lg">
      <div class="max-w-5xl mx-auto px-4 py-8 flex flex-wrap items-center gap-4">
        <div class="flex-1">
          <h1 class="text-3xl font-extrabold">📂 My Notes</h1>
          <p class="opacity-90">{{ notes.length }} {{ notes.length === 1 ? 'note' : 'notes' }} saved</p>
        </div>
        <label class="swap swap-rotate text-2xl">
          <input v-model="dark" type="checkbox" aria-label="Toggle dark mode" />
          <span class="swap-on">🌙</span>
          <span class="swap-off">☀️</span>
        </label>
        <button class="btn bg-white text-black border-0 shadow-md hover:scale-105 transition" @click="openEditor()">+ New note</button>
      </div>
    </header>

    <main class="max-w-5xl mx-auto p-4">
      <input v-model="search" type="search" class="input w-full mb-4" placeholder="Search notes" aria-label="Search notes" />

      <div v-if="error" role="alert" class="alert alert-error mb-4">{{ error }}</div>

      <div v-if="loading" class="flex justify-center py-12">
        <span class="loading loading-spinner loading-lg"></span>
      </div>
      <p v-else-if="!filtered.length" class="text-center py-12 opacity-60">
        {{ notes.length ? 'No notes match your search.' : 'No notes yet. Create your first one.' }}
      </p>

      <TransitionGroup
        v-else
        tag="div"
        class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        enter-active-class="transition duration-300"
        enter-from-class="opacity-0 translate-y-4 scale-95"
        leave-active-class="transition duration-200"
        leave-to-class="opacity-0 scale-90"
        move-class="transition duration-300"
      >
        <article v-for="note in filtered" :key="note.id" :class="['card bg-base-100 border-t-4 shadow-md hover:-translate-y-1 hover:shadow-xl transition duration-300', accents[note.id % accents.length]]">
          <div class="card-body">
            <h2 class="card-title break-all">{{ note.title }}</h2>
            <p class="whitespace-pre-wrap break-words line-clamp-5">{{ note.content }}</p>
            <time class="text-xs opacity-60">{{ new Date(note.updated_at).toLocaleString() }}</time>
            <div class="card-actions justify-end">
              <button class="btn btn-sm btn-ghost" @click="openEditor(note)">Edit</button>
              <button class="btn btn-sm btn-ghost text-error" @click="askDelete(note)">Delete</button>
            </div>
          </div>
        </article>
      </TransitionGroup>
    </main>

    <Transition enter-active-class="transition duration-300" enter-from-class="opacity-0 translate-y-4" leave-active-class="transition duration-300" leave-to-class="opacity-0">
      <div v-if="toast" role="status" class="toast toast-end">
        <div class="alert alert-success">{{ toast }}</div>
      </div>
    </Transition>

    <dialog ref="editor" class="modal">
      <form class="modal-box" @submit.prevent="save">
        <h3 class="text-lg font-bold mb-3">{{ form.id ? 'Edit note' : 'New note' }}</h3>
        <input v-model="form.title" class="input w-full mb-3" placeholder="Title" aria-label="Title" maxlength="200" required />
        <textarea v-model="form.content" class="textarea w-full h-48" placeholder="Content" aria-label="Content"></textarea>
        <div v-if="error" role="alert" class="alert alert-error mt-3">{{ error }}</div>
        <div class="modal-action">
          <button type="button" class="btn" @click="editor.close()">Cancel</button>
          <button class="btn btn-primary" :disabled="busy">Save</button>
        </div>
      </form>
    </dialog>

    <dialog ref="confirmBox" class="modal">
      <div class="modal-box">
        <h3 class="text-lg font-bold">Delete note?</h3>
        <p class="py-3 break-all">"{{ pendingDelete?.title }}" will be permanently deleted.</p>
        <div v-if="error" role="alert" class="alert alert-error">{{ error }}</div>
        <div class="modal-action">
          <button class="btn" @click="confirmBox.close()">Cancel</button>
          <button class="btn btn-error" :disabled="busy" @click="confirmDelete">Delete</button>
        </div>
      </div>
    </dialog>
  </div>
</template>
