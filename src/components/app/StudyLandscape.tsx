import { memo } from 'react'

/** 看板背景。山脊沿卡片底边延展，纸飞机保持原始比例。 */
export const StudyLandscape = memo(function StudyLandscape() {
  return (
    <div className="study-landscape pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-[inherit]" aria-hidden="true">
      <svg viewBox="0 0 1000 220" preserveAspectRatio="none" className="absolute inset-0 size-full" fill="currentColor">
        <path opacity=".2" d="M175 220 355 173 390 176 455 151 492 145 566 100 601 124 615 123 657 145 702 126 744 134 782 114 811 120 902 72 947 89 1000 64V220Z" />
        <path opacity=".25" d="M252 220 425 199 504 174 560 177 631 153 694 156 757 127 794 143 823 144 876 163 939 121 1000 105V220Z" />
        <path opacity=".48" d="M380 220Q500 213 568 188T671 170Q742 182 801 179T918 151L1000 111V220Z" />
        <path opacity=".66" d="M565 220Q670 193 781 196T1000 158V220Z" />
        <path opacity=".85" d="M767 220Q853 212 904 194T1000 171V220Z" />
      </svg>
      <svg viewBox="0 0 270 130" className="absolute end-[25%] top-[10%] hidden w-[30%] max-w-76 sm:block" fill="none">
        <path d="M7 104C45 104 118 60 95 44C70 27 61 132 191 53" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeDasharray="4 6" />
        <path d="M169 34 250 9 211 64 199 48 188 57 189 43Z" fill="var(--color-accent-500)" />
        <path d="m189 43 61-34-52 38-10 10Z" fill="var(--color-accent-200)" />
        <path d="m188 57 10-10 5 6Z" fill="var(--color-accent-700)" />
        <path d="m169 34 81-25-61 34Z" fill="var(--color-accent-400)" />
      </svg>
    </div>
  )
})
