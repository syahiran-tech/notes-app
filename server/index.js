import express from 'express'
import { fileURLToPath } from 'node:url'
import * as notes from './db.js'

const app = express()
app.use(express.json())

const notFound = (res) => res.status(404).json({ error: 'Note not found' })

function validate(req, res, next) {
  const { title, content = '' } = req.body ?? {}
  if (typeof title !== 'string' || !title.trim() || title.length > 200) {
    return res.status(400).json({ error: 'Title is required (max 200 characters)' })
  }
  if (typeof content !== 'string') {
    return res.status(400).json({ error: 'Content must be text' })
  }
  req.note = { title: title.trim(), content }
  next()
}

app.get('/api/notes', (req, res) => res.json(notes.list()))

app.get('/api/notes/:id', (req, res) => {
  const note = notes.get(Number(req.params.id))
  note ? res.json(note) : notFound(res)
})

app.post('/api/notes', validate, (req, res) => res.status(201).json(notes.create(req.note)))

app.put('/api/notes/:id', validate, (req, res) => {
  const note = notes.update(Number(req.params.id), req.note)
  note ? res.json(note) : notFound(res)
})

app.delete('/api/notes/:id', (req, res) => {
  notes.remove(Number(req.params.id)) ? res.status(204).end() : notFound(res)
})

app.use(express.static(fileURLToPath(new URL('../dist', import.meta.url))))

app.use((err, req, res, next) => {
  const status = err.status || 500
  if (status === 500) console.error(err)
  res.status(status).json({ error: status === 500 ? 'Server error' : 'Invalid request' })
})

const port = process.env.PORT || 3000
app.listen(port, () => console.log(`Server running on port ${port}`))
