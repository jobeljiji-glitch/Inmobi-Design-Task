import { useParams } from 'react-router-dom'
import { Placeholder } from '../Placeholder'
import { NotFound } from '../NotFound'
import { phoneScreens } from '../../demo/screens'

export function LockScreen() {
  const { n } = useParams()
  const screen = phoneScreens.find((s) => s.path === `/lock/${n}`)
  if (!screen) return <NotFound />
  return <Placeholder id={screen.id} name={screen.name} route={screen.path} />
}
