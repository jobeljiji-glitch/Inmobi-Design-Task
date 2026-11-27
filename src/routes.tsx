import { createHashRouter } from 'react-router-dom'
import { PhoneFrame } from './demo/PhoneFrame'
import { ReviewerStart } from './demo/ReviewerStart'
import { LockScreen } from './screens/lock/LockScreen'
import { Consent } from './screens/app/Consent'
import { LookHub } from './screens/app/LookHub'
import { AskFamily } from './screens/app/AskFamily'
import { Checkout } from './screens/app/Checkout'
import { Ordered } from './screens/app/Ordered'
import { Settings } from './screens/app/Settings'
import { VotePage } from './screens/web/VotePage'
import { CaseStudy } from './screens/CaseStudy'
import { DesignSystem } from './screens/DesignSystem'
import { NotFound } from './screens/NotFound'

// Hash routing so GitHub Pages never 404s on refresh (AGENTS.md).
export const router = createHashRouter([
  { path: '/', element: <ReviewerStart /> },
  { path: '/case', element: <CaseStudy /> },
  { path: '/ds', element: <DesignSystem /> },
  {
    element: <PhoneFrame />,
    children: [
      { path: '/lock/:n', element: <LockScreen /> },
      { path: '/app/consent', element: <Consent /> },
      { path: '/app/look', element: <LookHub /> },
      { path: '/app/ask', element: <AskFamily /> },
      { path: '/app/checkout', element: <Checkout /> },
      { path: '/app/ordered', element: <Ordered /> },
      { path: '/app/settings', element: <Settings /> },
      { path: '/v/sanjay', element: <VotePage /> },
      { path: '*', element: <NotFound /> },
    ],
  },
])
