import { useState } from 'react'

const CONTACT_EMAIL = 'cavaleironi@gmail.com'

const ContactForm = () => {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)

  const validate = () => {
    if (!name.trim() || !email.trim() || !message.trim()) {
      setError('Por favor preencha todos os campos.')
      return false
    }
    // simple email regex
    const re = /\S+@\S+\.\S+/
    if (!re.test(email)) {
      setError('Email inválido')
      return false
    }
    setError('')
    return true
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return

    const subject = encodeURIComponent(`Contato de ${name}`)
    const body = encodeURIComponent(`Nome: ${name}%0AEmail: ${email}%0A%0A${message}`)
    const mailto = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`

    // open mail client in new tab/window
    window.open(mailto, '_blank')
    setSent(true)
  }

  return (
    <div className="contact-page">
      <h2>Fale Conosco</h2>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      {sent ? (
        <p>Abra seu cliente de e-mail para enviar a mensagem.</p>
      ) : (
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxWidth: 480 }}>
          <input placeholder="Nome" value={name} onChange={e => setName(e.target.value)} />
          <input placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} />
          <textarea placeholder="Mensagem" value={message} onChange={e => setMessage(e.target.value)} />
          <button type="submit">Enviar</button>
        </form>
      )}
    </div>
  )
}

export default ContactForm
