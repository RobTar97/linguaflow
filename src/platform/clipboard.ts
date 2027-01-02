/** Copies text. Where the browser refuses, it shows the text so people can copy it themselves. */
export async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    window.prompt("", text);
    return false;
  }
}
