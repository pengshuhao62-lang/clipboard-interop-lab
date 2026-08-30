export function installClipboardEventObservers(
  source: HTMLElement,
  textarea: HTMLTextAreaElement,
  editor: HTMLElement,
  onCopy: (types: string[]) => void,
  onPaste: (target: "textarea" | "contenteditable", types: string[], event: ClipboardEvent) => void,
): () => void {
  const copyHandler = (event: ClipboardEvent) => {
    onCopy(Array.from(event.clipboardData?.types ?? []).sort());
  };
  const pasteHandler = (target: "textarea" | "contenteditable") => (event: ClipboardEvent) => {
    onPaste(target, Array.from(event.clipboardData?.types ?? []).sort(), event);
  };
  document.addEventListener("copy", copyHandler);
  const textareaHandler = pasteHandler("textarea");
  const editorHandler = pasteHandler("contenteditable");
  textarea.addEventListener("paste", textareaHandler);
  editor.addEventListener("paste", editorHandler);
  return () => {
    document.removeEventListener("copy", copyHandler);
    textarea.removeEventListener("paste", textareaHandler);
    editor.removeEventListener("paste", editorHandler);
  };
}
