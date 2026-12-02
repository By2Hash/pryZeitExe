export function Logo({ size = 'md' }) {
  return (
    <span className={`logo logo--${size}`}>
      <img
        className="logo__mark"
        src="/brand/mark-ivory.png"
        alt=""
        width="48"
        height="48"
        decoding="async"
      />
      <span className="logo__word">
        <span className="logo__brand">zeit</span>
        <span className="logo__suffix">.exe</span>
      </span>
    </span>
  )
}
