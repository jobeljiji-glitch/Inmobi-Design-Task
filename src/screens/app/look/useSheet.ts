import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'

export type SheetName = 'worth' | 'fit' | 'swap' | 'notme' | 'why'
const SHEETS: SheetName[] = ['worth', 'fit', 'swap', 'notme', 'why']

/**
 * Sheets live in the query (?sheet=worth) so every sheet is linkable from the reviewer panel.
 * Opening pushes a history entry, so Android back closes the sheet; a sheet loaded directly closes by replace.
 */
export function useSheet() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const location = useLocation()
  const raw = params.get('sheet')
  const sheet = SHEETS.includes(raw as SheetName) ? (raw as SheetName) : null
  const fromHub = (location.state as { fromHub?: boolean } | null)?.fromHub === true

  const open = (name: SheetName) => navigate({ search: `?sheet=${name}` }, { state: { fromHub: true } })
  /** Swap one sheet for another without growing history (Fit → Not me). */
  const replace = (name: SheetName) => navigate({ search: `?sheet=${name}` }, { replace: true, state: location.state })
  const close = () => (fromHub ? navigate(-1) : navigate({ search: '' }, { replace: true }))

  return { sheet, open, replace, close }
}
