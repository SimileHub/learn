import { Table, TableBody, TableCell, TableColumn, TableHeader, TableRow } from '@/components/base/table/table'
import { Blocks } from './Blocks'
import { RichText } from './RichText'

function Cell({ cell }) {
  if (cell && cell.blocks) return <Blocks blocks={cell.blocks} />
  return <RichText tokens={cell} />
}

export function ContentTable({ block }) {
  // Tables with a header row render as a real table; two-column
  // term -> meaning tables render as a definition list.
  if (block.header) {
    const [head, ...body] = block.rows
    return (
      <Table aria-label="数据表" size="sm">
        <TableHeader>
          {head.map((cell, i) => (
            <TableColumn key={i} id={'c' + i} isRowHeader={i === 0}>
              <Cell cell={cell} />
            </TableColumn>
          ))}
        </TableHeader>
        <TableBody>
          {body.map((row, r) => (
            <TableRow key={r} id={'r' + r}>
              {row.map((cell, c) => (
                <TableCell key={c}>
                  <Cell cell={cell} />
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    )
  }

  return (
    <dl className="divide-y divide-dashed divide-separator-border rounded-2xl bg-background-secondary-default px-4">
      {block.rows.map((row, r) => (
        <div key={r} className="grid gap-x-4 gap-y-1 py-3 sm:grid-cols-[minmax(0,15rem)_1fr]">
          <dt className="text-body-medium break-words text-text-primary">
            <Cell cell={row[0]} />
          </dt>
          <dd className="text-body-regular text-text-secondary">
            <Cell cell={row[1]} />
          </dd>
        </div>
      ))}
    </dl>
  )
}
