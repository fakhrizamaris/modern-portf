export function validateContact(value: unknown) {
  if (!value || typeof value !== "object") return "invalid";
  const { name, email, message, website } = value as Record<string, unknown>;
  if (website) return "invalid";
  if (
    typeof name !== "string" ||
    !name.trim() ||
    name.length > 80 ||
    /[\r\n\0]/.test(name)
  )
    return "name";
  if (
    typeof email !== "string" ||
    email.length > 254 ||
    !/^[-a-z0-9_+.]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(email) ||
    email.includes("..")
  )
    return "email";
  if (
    typeof message !== "string" ||
    !message.trim() ||
    message.length > 3000 ||
    message.includes("\0")
  )
    return "message";
  return null;
}
