export function matchPattern(content: string, pattern: string): boolean {
  const escaped = pattern.replace(/[.+^${}()|[\]\\]/g, '\\$&')
  const regexPattern = escaped
    .replace(/\\\*\\\*/g, '.*')
    .replace(/\\\*/g, '[^/]*')
    .replace(/\\\?/g, '.')

  const regex = new RegExp(`^${regexPattern}$`)
  return regex.test(content)
}
