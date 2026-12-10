import { cx } from '@/utils/cx'
import { Callout } from './Callout'
import { CodeBlock } from './CodeBlock'
import { ContentTable } from './ContentTable'
import { FlowSteps } from './FlowSteps'
import { RichText } from './RichText'

export function Blocks({ blocks, taskMap }) {
  return blocks.map((block, i) => <Block key={i} block={block} taskMap={taskMap} />)
}

function Block({ block, taskMap }) {
  switch (block.type) {
    case 'p':
      return (
        <p className="prose-p text-text-primary">
          <RichText tokens={block.text} />
        </p>
      )
    case 'lead':
      return (
        <p className="prose-lead text-text-secondary">
          <RichText tokens={block.text} />
        </p>
      )
    case 'list':
      return <List block={block} />
    case 'flow':
      return <FlowSteps steps={block.steps} />
    case 'callout':
      return <Callout block={block} taskMap={taskMap} />
    case 'code':
      return <CodeBlock block={block} />
    case 'table':
      return <ContentTable block={block} />
    default:
      return null
  }
}

export function List({ block, className }) {
  const Tag = block.ordered ? 'ol' : 'ul'
  return (
    <Tag className={cx('prose-p list-outside space-y-1.5 ps-6 text-text-primary', block.ordered ? 'list-decimal' : 'list-disc', className)}>
      {block.items.map((item, i) => (
        <li key={i}>
          <RichText tokens={item} />
        </li>
      ))}
    </Tag>
  )
}
