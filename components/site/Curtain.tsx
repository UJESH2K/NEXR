/**
 * The load curtain: the name and one thin line that fills. Plain server HTML,
 * so it is in the very first paint. Styles: `.curtain` in globals.css.
 * Preloader fills the line and takes it away.
 */
export function Curtain() {
  return (
    <div id="nexr-curtain" className="curtain" role="status" aria-label="Loading NEXR">
      <p className="curtain__word" aria-hidden="true">NEXR</p>
      <span className="curtain__line" aria-hidden="true" />
    </div>
  )
}
