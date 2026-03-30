export default function SignalMarker({ status }) {
  return (
    <div className={`signal-marker ${status}`}>
      {status === 'GREEN' ? '▲' : status === 'YELLOW' ? '●' : '■'}
    </div>
  )
}
