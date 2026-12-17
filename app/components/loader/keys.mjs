/*
 * The "Rise" preloader shows once per browser session. Shared by the
 * component and the inline script the layout runs before first paint.
 */
export const LOADER_SEEN_KEY = "h99-loader-seen";

// Before first paint: a session that has seen the loader hides it at once
// (data-loader-seen); otherwise the page is marked as loading, which locks
// scrolling until the loader has gone.
//
// The 5s hard maximum also starts here, not in the component: on a slow
// connection the page's JavaScript can take far longer than 5s to arrive,
// and the loader must not hold the (already readable) page until then.
// h99-loader-expired fades it out with CSS alone, 5s after the page was
// requested (performance.now() counts from then).
export const LOADER_MAX_MS = 5000;
export const LOADER_SCRIPT = `try{if(sessionStorage.getItem(${JSON.stringify(LOADER_SEEN_KEY)})){document.documentElement.setAttribute("data-loader-seen","")}else{document.documentElement.classList.add("h99-loading");setTimeout(function(){var r=document.documentElement;r.classList.add("h99-loader-expired");r.classList.remove("h99-loading")},Math.max(0,${LOADER_MAX_MS}-performance.now()))}}catch(e){document.documentElement.setAttribute("data-loader-seen","")}`;
