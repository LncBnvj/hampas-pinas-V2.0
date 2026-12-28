import Icon from './Icon'
// Spreadsheet-style table. columns: [{ label, options, suggest, calc }], rows: array of arrays of text.
// New rows go to the top; the arrows move a row up or down. calc(row) columns are filled in automatically.
// Pasting cells copied from Excel or Google Sheets fills across and down.
export default function Sheet({ columns, rows, onChange, id }) {
  const blank = () => columns.map(() => '')
  const add = (n) => onChange([...Array.from({ length: n }, blank), ...rows])
  const shift = (r, by) => { const next = [...rows]; [next[r], next[r + by]] = [next[r + by], next[r]]; onChange(next) }
  const set = (r, c, value) => onChange(rows.map((row, i) => (i === r ? columns.map((_, j) => (j === c ? value : row[j] ?? '')) : row)))
  const paste = (e, r, c) => {
    const text = e.clipboardData.getData('text')
    if (!/[\t\n]/.test(text)) return
    e.preventDefault()
    const next = rows.map((row) => [...row])
    text.replace(/\r/g, '').replace(/\n$/, '').split('\n').forEach((line, i) => {
      next[r + i] ||= blank()
      line.split('\t').forEach((cell, j) => { if (c + j < columns.length) next[r + i][c + j] = cell.trim() })
    })
    onChange(next)
  }
  // Arrow keys move between boxes. Left/right move once the cursor is at the edge of the text
  // (or the whole text is selected); up/down and Enter move between rows.
  const navigate = (e) => {
    const box = e.target
    if (e.shiftKey || e.ctrlKey || e.altKey || e.metaKey || !box.matches('input, select')) return
    const isSelect = box.tagName === 'SELECT'
    // up and down still pick from a dropdown or a list of suggestions
    if ((e.key === 'ArrowUp' || e.key === 'ArrowDown') && (isSelect || box.hasAttribute('list'))) return
    const grid = [...e.currentTarget.rows].map((tr) => [...tr.querySelectorAll('td input, td select')])
    let r = grid.findIndex((row) => row.includes(box))
    let c = grid[r].indexOf(box)
    const all = !isSelect && box.selectionStart === 0 && box.selectionEnd === box.value.length
    if (e.key === 'ArrowLeft') {
      if (!isSelect && !all && box.selectionEnd > 0) return
      c -= 1
      if (c < 0) { r -= 1; c = grid[r]?.length - 1 }
    } else if (e.key === 'ArrowRight') {
      if (!isSelect && !all && box.selectionStart < box.value.length) return
      c += 1
      if (c >= grid[r].length) { r += 1; c = 0 }
    } else if (e.key === 'ArrowUp') r -= 1
    else if (e.key === 'ArrowDown' || e.key === 'Enter') r += 1
    else return
    e.preventDefault() // also stops Enter from saving the whole form
    const next = grid[r]?.[c]
    if (next) { next.focus(); next.select?.() }
  }
  return (<div className="sheet-editor">
    <div className="sheet-scroll"><table>
      <thead><tr><th>#</th>{columns.map((c) => <th key={c.label}>{c.label}</th>)}<th>Order / remove</th></tr></thead>
      <tbody onKeyDown={navigate}>{rows.map((row, r) => <tr key={r}><td className="rowno">{r + 1}</td>{columns.map((col, c) => <td key={col.label}>
        {col.calc
          ? <output title="Calculated automatically">{col.calc(row)}</output>
          : col.options
          ? <select aria-label={`${col.label}, row ${r + 1}`} value={row[c] ?? ''} onChange={(e) => set(r, c, e.target.value)}><option value="">—</option>{[...new Set([...col.options, row[c]].filter(Boolean))].map((o) => <option key={o}>{o}</option>)}</select>
          : <input aria-label={`${col.label}, row ${r + 1}`} list={col.suggest ? `${id}-${c}` : undefined} value={row[c] ?? ''} onChange={(e) => set(r, c, e.target.value)} onPaste={(e) => paste(e, r, c)} />}
      </td>)}<td className="row-tools"><button type="button" className="x up" aria-label={`Move row ${r + 1} up`} disabled={!r} onClick={() => shift(r, -1)}>▲</button><button type="button" className="x up" aria-label={`Move row ${r + 1} down`} disabled={r === rows.length - 1} onClick={() => shift(r, 1)}>▼</button><button type="button" className="x" aria-label={`Remove row ${r + 1}`} onClick={() => onChange(rows.filter((_, i) => i !== r))}><Icon name="close" size={14} /></button></td></tr>)}</tbody>
    </table></div>
    {columns.map((col, c) => col.suggest && <datalist key={c} id={`${id}-${c}`}>{col.suggest.map((o) => <option key={o} value={o} />)}</datalist>)}
    <div className="sheet-actions"><button type="button" onClick={() => add(1)}><Icon name="plus" size={14} />Add row on top</button><button type="button" onClick={() => add(5)}><Icon name="plus" size={14} />Add 5 rows</button></div>
  </div>)
}