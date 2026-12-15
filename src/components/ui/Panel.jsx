export default function Panel({ as: Tag = 'div', className = '', ...props }) {
  return <Tag className={`rounded-2xl border border-line bg-surface/85 ${className}`} {...props} />
}
