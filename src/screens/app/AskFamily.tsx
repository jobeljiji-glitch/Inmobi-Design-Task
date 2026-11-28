import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { BottomSheet, Button, Icon, RadioRow, TopAppBar } from '../../ds'
import { copy } from '../../data/copy'
import { ASK_GROUPS, dispatch, selectGroup, useProto, useEnterApp } from '../../store/useProto'
import { lockClockParts } from '../../store/clock'
import { ChatMock } from '../mocks/ChatMock'
import { ShareSheetMock } from '../mocks/ShareSheetMock'
import { SharedLook } from '../shared/SharedLook'
import { SIZES } from '../shared/images'

type Step = 'preview' | 'groups' | 'share' | 'chat'

/**
 * A2 · Get opinions. A link preview of exactly what gets shared (the look, the question, two answers), who it
 * goes to (the most likely group, pre-selected, with Change: single choice), and one privacy line. Send → share sheet (simulated) → chat (simulated) → back to A1, which shows the count.
 */
export function AskFamily() {
  const navigate = useNavigate()
  const point = useProto((s) => s.point)
  const group = useProto(selectGroup)
  useEnterApp()
  const [step, setStep] = useState<Step>('preview')
  const time = lockClockParts(point === 'ls0' ? 'ls1' : point).time

  const back = () => {
    const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0
    if (idx > 0) navigate(-1)
    else navigate('/app/look')
  }

  return (
    <div className="flex min-h-full flex-col bg-surface">
      <TopAppBar title={copy.a2.title} onBack={back} />

      <div className="flex flex-1 flex-col px-4 pb-4">
        {/* Link preview: what the people asked will see. The answer pills are a static preview. */}
        {/* 11f: the preview is the screen's subject, so it is shown large: full-width image (4:3 at least, grows into the free height), question, both answers. */}
        <section aria-label={copy.a2.title} className="flex flex-1 basis-0 flex-col overflow-hidden rounded-m border border-outline-variant bg-surface-container-low">
          <SharedLook priority sizes={SIZES.screen} className="min-h-[calc(75cqw-2rem)] w-full flex-1 basis-0" />
          <div className="shrink-0 p-3">
            <p className="type-title-m text-on-surface">{copy.a2.question}</p>
            <ul className="mt-3 grid grid-cols-2 gap-2" aria-label="Answers">
              {copy.a2.answers.map((a, i) => (
                <li
                  key={a}
                  className="type-label-l flex min-h-touch items-center justify-center gap-2 rounded-full bg-surface px-3 text-on-surface outline outline-1 -outline-offset-1 outline-outline-variant"
                >
                  <Icon name={i === 0 ? 'thumb_up' : 'autorenew'} size="s" />
                  {a}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <div className="type-body-m mt-2 flex min-h-row items-center gap-3 border-b border-outline-variant text-on-surface">
          <Icon name="groups" size="m" className="shrink-0 text-on-surface-variant" />
          <span className="min-w-0 flex-1">{group.label}</span>
          <Button variant="text" size="s" className="-mr-3 shrink-0" aria-label={copy.a2Extra.changeAria(group.label)} onClick={() => setStep('groups')}>
            {copy.a2Extra.change}
          </Button>
        </div>

        <p className="type-label-m mt-3 flex gap-1 font-normal text-on-surface-variant">
          <Icon name="lock" size="s" className="shrink-0" />
          {copy.a2.privacy}
        </p>
      </div>

      <div className="sticky bottom-0 bg-surface px-4 pb-2 pt-2">
        <Button icon="share" fullWidth onClick={() => setStep('share')}>
          {copy.a2.cta}
        </Button>
      </div>

      <BottomSheet open={step === 'groups'} onClose={() => setStep('preview')} title={copy.a2Extra.groupsTitle}>
        <div role="radiogroup" aria-label={copy.a2Extra.groupsTitle} className="-mx-4">
          {ASK_GROUPS.map((g, i) => (
            <RadioRow
              key={g.id}
              name="ask-group"
              title={g.label}
              description={g.id === 'contacts' ? copy.a2Extra.contactsSub(g.members.length) : copy.a2Extra.groupSub(g.members.length)}
              checked={g.id === group.id}
              divider={i < ASK_GROUPS.length - 1}
              onChange={() => {
                dispatch({ type: 'setAskGroup', groupId: g.id })
                setStep('preview')
              }}
            />
          ))}
        </div>
      </BottomSheet>

      <ShareSheetMock open={step === 'share'} onClose={() => setStep('preview')} onPick={() => setStep('chat')} />
      {step === 'chat' && (
        <ChatMock
          title={group.chat}
          time={time}
          onClose={() => setStep('preview')}
          onSend={() => dispatch({ type: 'sendToGroup' })}
          onBack={() => navigate('/app/look')}
        />
      )}
    </div>
  )
}
