import { useState } from 'react'

// Web3Forms erişim anahtarı herkese açık olacak şekilde tasarlanmıştır, repoda durabilir.
// web3forms.com'dan aldığın anahtarı buraya yapıştır.
const WEB3FORMS_KEY = 'BURAYA_WEB3FORMS_ANAHTARINI_YAPISTIR'

type Status = 'idle' | 'sending' | 'ok' | 'error'

export default function AnonMessage() {
  const [message, setMessage] = useState('')
  const [status, setStatus] = useState<Status>('idle')
  const [error, setError] = useState('')

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    if (message.trim().length < 3) {
      setError('Mesaj en az 3 karakter olmalı.')
      return
    }
    setError('')
    setStatus('sending')
    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: WEB3FORMS_KEY,
          subject: 'Kuytu: yeni anonim mesaj',
          message: message.trim(),
          botcheck: (form.elements.namedItem('botcheck') as HTMLInputElement).checked,
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data.success) throw new Error(data.message || 'Gönderilemedi')
      setStatus('ok')
      setMessage('')
    } catch {
      setStatus('error')
    }
  }

  return (
    <form className="card add-form anon" onSubmit={submit}>
      <h3>Anonim mesaj bırak</h3>
      <p className="hint">Adın ya da e-postan istenmez. Öneri, hata ya da sadece bir merhaba.</p>
      <input type="checkbox" name="botcheck" style={{ display: 'none' }} tabIndex={-1} autoComplete="off" />
      <textarea name="message" rows={4} maxLength={2000} value={message} onChange={(e) => { setMessage(e.target.value); if (status !== 'sending') setStatus('idle') }} placeholder="Mesajın..." required />
      {error && <p className="error" role="alert">{error}</p>}
      {status === 'ok' && <p className="success" role="status">Teşekkürler, mesajın ulaştı.</p>}
      {status === 'error' && <p className="error" role="alert">Mesaj gönderilemedi. İnternet bağlantını kontrol edip tekrar dene.</p>}
      <div className="buttons">
        <button type="submit" disabled={status === 'sending'}>{status === 'sending' ? 'Gönderiliyor…' : 'Anonim gönder'}</button>
      </div>
    </form>
  )
}
