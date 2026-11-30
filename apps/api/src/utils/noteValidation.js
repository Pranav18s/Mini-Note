export function validateNoteInput(title, content) {
  if (typeof title !== "string" || !title.trim()) {
    return { valid: false, message: "A valid title is required" };
  }

  if (typeof content !== "string" || !content.trim()) {
    return { valid: false, message: "Note content is required" };
  }

  return {
    valid: true,
    data: { title: title.trim(), content: content.trim() },
  };
}
