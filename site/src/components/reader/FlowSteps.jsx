import { Fragment } from 'react'
import { RiArrowDownSLine, RiArrowRightLine } from '@remixicon/react'
import { RichText } from './RichText'

// Three-step flow: side by side on wide screens, stacked on phones.
export function FlowSteps({ steps }) {
  return (
    <ol className="grid gap-2 sm:grid-cols-[1fr_auto_1fr_auto_1fr] sm:items-center">
      {steps.map((step, i) => (
        <Fragment key={i}>
          <li className="flex items-center gap-3 rounded-2xl bg-background-secondary-default px-4 py-3 sm:justify-center">
            <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-background-primary-default text-caption-1-semibold text-text-secondary shadow-card sm:hidden">
              {i + 1}
            </span>
            <span className="text-body-medium text-text-primary sm:text-center">
              <RichText tokens={step} />
            </span>
          </li>
          {i < steps.length - 1 && (
            <li aria-hidden="true" className="flex justify-center">
              <RiArrowRightLine className="hidden size-4 text-foreground-icon-tertiary sm:block" />
              <RiArrowDownSLine className="size-4 text-foreground-icon-tertiary sm:hidden" />
            </li>
          )}
        </Fragment>
      ))}
    </ol>
  )
}
