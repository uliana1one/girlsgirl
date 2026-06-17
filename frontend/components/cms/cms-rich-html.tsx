'use client'

import { useEffect, useRef } from 'react'

interface CmsRichHtmlProps {
  html: string
  className?: string
}

function setupFaqAccordion(root: HTMLElement) {
  function onClick(event: MouseEvent) {
    const target = event.target
    if (!(target instanceof Element)) return

    const button = target.closest<HTMLButtonElement>('.faq-q')
    if (!button || !root.contains(button)) return

    const item = button.closest('.faq-item')
    if (!item) return

    const isOpen = item.classList.contains('open')

    root.querySelectorAll<HTMLElement>('.faq-item.open').forEach((openItem) => {
      openItem.classList.remove('open')
      openItem.querySelector<HTMLButtonElement>('.faq-q')?.setAttribute('aria-expanded', 'false')
    })

    if (!isOpen) {
      item.classList.add('open')
      button.setAttribute('aria-expanded', 'true')
    }
  }

  root.addEventListener('click', onClick)
  return () => root.removeEventListener('click', onClick)
}

export function CmsRichHtml({ html, className }: CmsRichHtmlProps) {
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    return setupFaqAccordion(root)
  }, [html])

  return (
    <div
      ref={rootRef}
      className={className}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}
