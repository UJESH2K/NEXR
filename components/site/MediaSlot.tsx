import type { MediaSlot as Slot } from '@/lib/content/types'

/**
 * A picture with a fixed shape, so the page is laid out around the image
 * whether or not the image has arrived yet.
 *
 * With no `src`, the slot is a warm, quiet frame in the room's colours with
 * the MeloWorld mark at its centre — it reads as a deliberate panel, not a
 * broken image. In development the brief's REF is pinned to the corner so
 * whoever drops the final file in knows which one goes where.
 */
export function MediaSlot({
  slot,
  tint = ['#a25f20', '#321c08'],
  className = '',
  priority = false,
  veil = true,
}: {
  slot: Slot
  tint?: [string, string]
  className?: string
  priority?: boolean
  veil?: boolean
}) {
  const dev = process.env.NODE_ENV !== 'production'
  return (
    <figure
      className={`media-slot ${className}`}
      data-shape={slot.shape}
      data-image-ref={slot.ref}
      style={{ backgroundImage: `radial-gradient(120% 90% at 30% 20%, ${tint[0]}, ${tint[1]})` }}
    >
      {slot.src ? (
        <img
          src={slot.src}
          alt={slot.alt ?? ''}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          className="opacity-90 mix-blend-luminosity"
        />
      ) : (
        <div className="media-slot__empty" aria-hidden="true">
          <img src="/brand/meloworld-mark.webp" alt="" />
        </div>
      )}
      {veil ? <div className="media-slot__veil" aria-hidden="true" /> : null}
      {dev && !slot.src ? <span className="media-slot__ref">{slot.ref}</span> : null}
    </figure>
  )
}
