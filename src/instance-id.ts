let seq = 0

export function createInstanceId(): string {
  seq += 1
  return `tl-${Date.now().toString(36)}-${seq.toString(36)}`
}