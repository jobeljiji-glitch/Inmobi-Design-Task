import { useState } from 'react'
import { Button, Icon } from '../../ds'
import { copy } from '../../data/copy'
import { nextVoter } from '../../logic/votes'
import type { VoteChoice } from '../../logic/types'
import { showFlatLay } from '../../logic/lock'
import { dispatch, productById, selectGroup, selectVoted, useProto, useEnterApp } from '../../store/useProto'
import { SharedLook } from '../shared/SharedLook'

/**
 * Mock mobile-Chrome toolbar. Only inside the laptop frame: on a real phone the real browser's bar is there,
 * so this page is just its content (.frame-only hides below 500 px).
 */
function ChromeBar() {
  return (
    <div className="frame-only flex h-14 shrink-0 items-center gap-2 bg-surface-container px-2" aria-hidden="true">
      <span className="flex size-10 items-center justify-center text-on-surface-variant">
        <Icon name="home" size="m" />
      </span>
      <span className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-full bg-surface-container-high px-3 text-on-surface">
        <Icon name="tune" size="s" className="text-on-surface-variant" />
        <span className="type-body-m truncate">{copy.w1Extra.url}</span>
      </span>
      <span className="type-label-m flex size-6 items-center justify-center rounded-xs text-on-surface outline outline-2 -outline-offset-2 outline-on-surface">
        1
      </span>
      <span className="flex size-10 items-center justify-center text-on-surface-variant">
        <Icon name="more_vert" size="m" />
      </span>
    </div>
  )
}

/**
 * W1 · vote page for whoever he asked, public by link: no app, no login. It shows only what A2 promised: the look (or just the
 * jacket with hide-my-photo on), the question, the jacket's own price, and counts. No surname, no phone numbers,
 * no other prices. Each visit is simulated as the next person asked who hasn't voted.
 */
export function VotePage() {
  const s = useProto()
  useEnterApp()
  const voted = selectVoted(s)
  const members = selectGroup(s).members
  const total = members.length
  const voter = nextVoter(s.votes, members.map((id) => ({ id })))
  const [thanks, setThanks] = useState(false)
  const parts = copy.a1Extra.swapParts(s.swapChoice)
  const product = productById(s.swapChoice)

  const vote = (choice: VoteChoice) => {
    if (!voter) return
    dispatch({ type: 'vote', memberId: voter, choice })
    setThanks(true)
  }

  return (
    <div className="flex min-h-full flex-col bg-surface">
      <ChromeBar />
      <div className="mx-auto flex w-full max-w-[30rem] flex-1 flex-col px-4 pb-4 pt-4">
        <p className="type-label-m text-on-surface-variant">{copy.w1.title}</p>
        <h1 className="type-title-l mt-1 text-on-surface">{copy.w1.question}</h1>

        <figure className="mt-3">
          <SharedLook priority className={`${showFlatLay(s.settings) ? 'aspect-square' : 'aspect-[4/5] max-h-[52cqh]'} w-full rounded-m`} />
          <figcaption className="type-label-m mt-1 font-normal text-on-surface-variant">
            {copy.w1Extra.caption(`${parts.desc} Nehru jacket`, product.price)}
          </figcaption>
        </figure>

        <div className="mt-3" aria-live="polite">
          {thanks ? (
            <p className="type-title-m flex min-h-touch items-center justify-center gap-2 px-4 text-center text-on-surface">
              <Icon name="check_circle" size="m" fill className="text-success" />
              {copy.w1.thanks}
            </p>
          ) : voter ? (
            <div className="flex gap-3">
              <Button icon="thumb_up" className="min-w-0 flex-1" onClick={() => vote('yes')}>
                {copy.w1.yes}
              </Button>
              <Button variant="outlined" icon="autorenew" className="min-w-0 flex-1" onClick={() => vote('tryAnother')}>
                {copy.w1.no}
              </Button>
            </div>
          ) : (
            <p className="type-title-m flex min-h-touch items-center justify-center px-4 text-center text-on-surface">
              {copy.w1Extra.closed}
            </p>
          )}
          <p className="type-label-l mt-2 text-center text-on-surface">{copy.w1Extra.count(voted, total)}</p>
          <p className="type-label-m mt-1 text-center text-on-surface-variant">{copy.w1.note}</p>
        </div>
      </div>
    </div>
  )
}
