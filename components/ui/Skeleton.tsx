/**
 * A quiet placeholder that stands where a picture is about to land. Put it
 * directly before the <Image> it belongs to, in the same positioned box.
 *
 * It costs nothing when it is not needed: it stays invisible for the first
 * moment, so a cached or fast picture never shows it, and the small script in
 * app/layout.tsx (PICTURE_LOADED) removes it the instant the picture arrives.
 * Styles: `.sk` in globals.css.
 */
export function Skeleton() {
  // The script may mark it as done before React takes over the page.
  return <span className="sk" aria-hidden="true" suppressHydrationWarning />
}

/**
 * `load` and `error` do not bubble, so one listener catches them on the way
 * down (on document: they never reach window). Inline and first in the page: pictures can land before React does.
 */
export const PICTURE_LOADED =
  "(function(){function d(e){var i=e.target,p=i&&i.tagName==='IMG'&&i.parentElement;if(!p)return;for(var c=p.firstElementChild;c;c=c.nextElementSibling)if(c.className==='sk')c.setAttribute('data-done','')}document.addEventListener('load',d,true);document.addEventListener('error',d,true)})()"
