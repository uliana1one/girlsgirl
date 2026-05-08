export const VERIFICATION_WORD_SETS = [
  ["sunshine", "butterfly", "rainbow"],
  ["flower", "sparkle", "dream"],
  ["ocean", "moonlight", "breeze"],
  ["blossom", "harmony", "grace"],
  ["crystal", "melody", "whisper"],
] as const

export function pickRandomWordSet(): string[] {
  const row = VERIFICATION_WORD_SETS[Math.floor(Math.random() * VERIFICATION_WORD_SETS.length)]
  return [...row]
}
