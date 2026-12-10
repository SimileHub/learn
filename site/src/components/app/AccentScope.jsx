import { useMemo } from 'react'
import { buildCustomRamp } from '@/components/application/theme/accent'

const SHADES = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950]

// The eleven accent ramp variables for one booklet's cover colour. Only
// utilities that reference accent-* directly pick this up, so a stack can
// carry its own colour without re-tinting the app chrome.
export function accentVars(hex) {
  const ramp = buildCustomRamp(hex)
  if (!ramp) return undefined
  const vars = {}
  for (const shade of SHADES) vars['--color-accent-' + shade] = ramp[shade]
  return vars
}

export function AccentScope({ accent, children, ...rest }) {
  const style = useMemo(() => accentVars(accent), [accent])
  return (
    <div style={style} {...rest}>
      {children}
    </div>
  )
}
