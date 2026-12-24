'use client'

import { useId, useState, type FormEvent } from 'react'
import { ArrowRight, Check } from 'lucide-react'
import { CONTACT_EMAIL } from '@/lib/contact'
import { CONNECT } from '@/lib/content/connect'

/**
 * The contact form: one framed panel, the same on the home scene and on every
 * page. "Are you a" is a row of buttons (radio inputs underneath). `role`
 * preselects the "Are you a" choice on pages written for one audience.
 *
 * There is no form backend yet, so a completed form opens in the visitor's
 * mail app. When there is one, only `onSubmit` changes.
 */
export function ConnectForm({ role = '', className = '' }: { role?: string; className?: string }) {
  const base = useId()
  const [sent, setSent] = useState(false)

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    if (!form.reportValidity()) return
    const data = new FormData(form)
    const lines = CONNECT.fields.map((f) => `${f.label}: ${String(data.get(f.name) ?? '').trim()}`)
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(CONNECT.heading)}&body=${encodeURIComponent(lines.join('\n'))}`
    setSent(true)
  }

  return (
    <form onSubmit={onSubmit} noValidate className={`scene-form pointer-events-auto ${className}`}>
      <p className="scene-form__heading">{CONNECT.details}</p>
      {CONNECT.fields.map((f) => {
        const id = `${base}-${f.name}`
        if (f.options) {
          return (
            <fieldset key={f.name} className="scene-form__choice">
              <legend>{f.label}</legend>
              <div className="scene-form__options">
                {f.options.map((option) => (
                  <label key={option} className="scene-form__option">
                    <input type="radio" name={f.name} value={option} required defaultChecked={option === role} />
                    <span>
                      <Check aria-hidden="true" size={15} strokeWidth={3} />
                      {option}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
          )
        }
        return (
          <label key={f.name} htmlFor={id} className="scene-form__field" data-field={f.name}>
            <span>{f.label}</span>
            <input
              id={id}
              name={f.name}
              type={f.type}
              autoComplete={f.autoComplete}
              // One space: lets the phone layout tell an empty field from a filled one.
              placeholder=" "
              required
              // At least one visible character; ten digits or more for a phone.
              pattern={f.type === 'tel' ? '[+0-9 \\(\\)\\-]{10,}' : f.type === 'text' ? '.*\\S.*' : undefined}
            />
          </label>
        )
      })}
      <button type="submit" className="scene-btn scene-form__submit">
        {CONNECT.submit}
        <ArrowRight aria-hidden="true" size={17} strokeWidth={2} className="scene-btn__arrow" />
      </button>
      {sent ? (
        <p role="status" className="scene-form__sent">
          {CONTACT_EMAIL}
        </p>
      ) : null}
    </form>
  )
}
