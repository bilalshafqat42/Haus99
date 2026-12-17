// The name the brochure is saved under, whatever its file is called
export const BROCHURE_FILENAME = "HAUS-99-Brochure.pdf";

// Same-origin link with `download`: the browser saves the PDF rather than
// opening it, and the download carries on through a page change.
export function downloadBrochure(href) {
  const link = document.createElement("a");
  link.href = href;
  link.download = BROCHURE_FILENAME;
  document.body.appendChild(link);
  link.click();
  link.remove();
}
