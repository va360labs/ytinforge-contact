import { useState } from 'react'
import { insforge } from './lib/insforge'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function App() {
  const [form, setForm] = useState({ name: '', email: '', message: '' })
  const [status, setStatus] = useState('idle')
  const [error, setError] = useState('')

  function update(field) {
    return (e) => {
      setForm((f) => ({ ...f, [field]: e.target.value }))
      if (status === 'success' || status === 'error') {
        setStatus('idle')
        setError('')
      }
    }
  }

  async function handleSubmit(e) {
    e.preventDefault()

    const name = form.name.trim()
    const email = form.email.trim().toLowerCase()
    const message = form.message.trim()

    if (!name || !email || !message) {
      setStatus('error')
      setError('Por favor, rellena todos los campos.')
      return
    }
    if (!EMAIL_RE.test(email)) {
      setStatus('error')
      setError('Introduce un email válido.')
      return
    }

    setStatus('submitting')
    setError('')

    const { error } = await insforge.database
      .from('contacts')
      .insert([{ name, email, message }])

    if (error) {
      const isDuplicate =
        error.code === '23505' ||
        /duplicate|already exists|contacts_email/i.test(error.message || '')
      setStatus('error')
      setError(
        isDuplicate
          ? 'Este email ya está registrado. Prueba con otro distinto.'
          : 'No se pudo enviar el formulario. Inténtalo de nuevo en unos momentos.'
      )
      return
    }

    setStatus('success')
    setForm({ name: '', email: '', message: '' })
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white/5 backdrop-blur rounded-2xl shadow-2xl border border-white/10 p-8">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-white">Contacto</h1>
            <p className="text-slate-400 text-sm mt-1">
              Déjanos tus datos y te escribimos.
            </p>
          </div>

          {status === 'success' && (
            <div className="mb-5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 px-4 py-3 text-emerald-300 text-sm">
              ¡Gracias! Hemos recibido tus datos correctamente.
            </div>
          )}

          {status === 'error' && (
            <div className="mb-5 rounded-lg bg-rose-500/10 border border-rose-500/30 px-4 py-3 text-rose-300 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-slate-300 mb-1">
                Nombre
              </label>
              <input
                id="name"
                type="text"
                value={form.name}
                onChange={update('name')}
                disabled={status === 'submitting'}
                className="w-full rounded-lg bg-slate-900/60 border border-white/10 text-white px-3 py-2.5 outline-none focus:border-indigo-400 focus:ring-1 focus:ring-indigo-400 transition placeholder:text-slate-500"
                placeholder="Tu nombre"
                autoComplete="name"
              />
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-slate-300 mb-1">
                Email
              </label>
              <input
                id="email"
                type="email"
                value={form.email}
                onChange={update('email')}
                disabled={status === 'submitting'}
                className="w-full rounded-lg bg-slate-900/60 border border-white/10 text-white px-3 py-2.5 outline-none focus:border-indigo-400 focus:ring-1 focus:ring-indigo-400 transition placeholder:text-slate-500"
                placeholder="tu@email.com"
                autoComplete="email"
              />
            </div>

            <div>
              <label htmlFor="message" className="block text-sm font-medium text-slate-300 mb-1">
                Mensaje
              </label>
              <textarea
                id="message"
                value={form.message}
                onChange={update('message')}
                disabled={status === 'submitting'}
                rows={4}
                className="w-full rounded-lg bg-slate-900/60 border border-white/10 text-white px-3 py-2.5 outline-none focus:border-indigo-400 focus:ring-1 focus:ring-indigo-400 transition placeholder:text-slate-500 resize-none"
                placeholder="Cuéntanos en qué podemos ayudarte"
              />
            </div>

            <button
              type="submit"
              disabled={status === 'submitting'}
              className="w-full rounded-lg bg-indigo-500 hover:bg-indigo-400 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold px-4 py-2.5 transition"
            >
              {status === 'submitting' ? 'Enviando…' : 'Enviar'}
            </button>
          </form>
        </div>
        <p className="text-center text-slate-500 text-xs mt-4">
          YT-VA360 · Powered by InsForge
        </p>
      </div>
    </div>
  )
}
