import { useLocation } from 'react-router-dom'
import { Placeholder } from './Placeholder'

export function NotFound() {
  const { pathname } = useLocation()
  return <Placeholder id="404" name="Screen not found" route={pathname} />
}
