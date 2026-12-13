import { useCallback, type AnchorHTMLAttributes, type MouseEvent } from 'react'
import { navigate } from '../lib/router'

export default function Link({ href, onClick, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement>) {
  const handle = useCallback(
    (e: MouseEvent<HTMLAnchorElement>) => {
      onClick?.(e)
      const plain = e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey
      if (e.defaultPrevented || !plain || !href?.startsWith('/')) return
      e.preventDefault()
      navigate(href)
      window.scrollTo(0, 0)
    },
    [href, onClick],
  )
  return <a href={href} onClick={handle} {...rest} />
}
