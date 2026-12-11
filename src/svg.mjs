const XML_ENTITIES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" };

export function escapeXml(text) {
  return String(text ?? "").replace(/[&<>"']/g, (char) => XML_ENTITIES[char]);
}
