import { Link } from 'react-router'

export default function Wordmark({ onClick }) {
  return (
    <Link to="/" onClick={onClick} className="flex shrink-0 items-center gap-3 rounded-lg">
      <img src="/favicon.svg" alt="" width="34" height="34" />
      <span className="font-tech text-sm font-bold tracking-wider">Who are you?</span>
    </Link>
  )
}
