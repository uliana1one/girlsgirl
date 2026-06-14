import type { Field } from 'payload'

export const linkFields: Field[] = [
  { name: 'href', type: 'text', required: true },
  { name: 'label', type: 'text', required: true },
]
