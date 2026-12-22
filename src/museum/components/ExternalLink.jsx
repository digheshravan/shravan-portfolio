export function ExternalLink({ href, children, ...rest }) {
  return (
    <a target="_blank" rel="noopener" href={href} {...rest}>
      {children} ↗
    </a>
  )
}
