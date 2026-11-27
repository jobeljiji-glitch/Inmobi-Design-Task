import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button, Icon, TopAppBar } from '../../ds'
import { copy } from '../../data/copy'
import { dispatch, useProto } from '../../store/useProto'
import { lockClockParts } from '../../store/clock'
import { ChatMock } from '../mocks/ChatMock'
import { ShareSheetMock } from '../mocks/ShareSheetMock'
import { SharedLook } from '../shared/SharedLook'

type Step = 'preview' | 'share' | 'chat'

/**
 * A2 · Ask the family. A preview of exactly what gets shared (the look, the question, two answers), who it goes
 * to, and the privacy line. Send → share sheet (simulated) → chat (simulated) → back to A1, which shows the count.
 */
export function AskFamily() {
  const navigate = useNavigate()
  const point = useProto((s) => s.point)
  const [step, setStep] = useState<Step>('preview')
  const time = lockClockParts(point === 'ls0' ? 'ls1' : point).time

  const back = () => {
    const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0
    if (idx > 0) navigate(-1)
    else navigate('/app/look')
  }

  return (
    <div className="flex min-h-full flex-col">
      <TopAppBar title={copy.a2.title} onBack={back} />

      <div className="flex flex-1 flex-col gap-4 px-4 pb-4">
        {/* Poll card: what the family will see. The answer pills are a static preview. */}
        <section aria-label={copy.a2.title} className="overflow-hidden rounded-xl bg-surface-container-low shadow-e1">
          <SharedLook priority className="aspect-square w-full" />
          <div className="p-4">
            <p className="type-title-l text-on-surface">{copy.a2.question}</p>
            <ul className="mt-3 flex flex-wrap gap-2" aria-label="Answers">
              {copy.a2.answers.map((a, i) => (
                <li
                  key={a}
                  className="type-label-l inline-flex min-h-10 items-center gap-2 rounded-full px-4 text-on-surface outline outline-1 -outline-offset-1 outline-outline-variant"
                >
                  <Icon name={i === 0 ? 'thumb_up' : 'autorenew'} size="s" />
                  {a}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <div className="flex min-h-touch items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary-container text-on-secondary-container">
            <Icon name="groups" size="m" />
          </span>
          <p className="type-body-l text-on-surface">{copy.a2.to}</p>
        </div>

        <p className="type-body-m flex gap-2 text-on-surface-variant">
          <Icon name="lock" size="s" className="shrink-0 pt-px" />
          {copy.a2.privacy}
        </p>
      </div>

      <div className="sticky bottom-0 bg-surface px-4 pb-3 pt-3">
        <Button icon="share" fullWidth onClick={() => setStep('share')}>
          {copy.a2.cta}
        </Button>
      </div>

      <ShareSheetMock open={step === 'share'} onClose={() => setStep('preview')} onPick={() => setStep('chat')} />
      {step === 'chat' && (
        <ChatMock
          time={time}
          onClose={() => setStep('preview')}
          onSend={() => dispatch({ type: 'sendToFamily' })}
          onBack={() => navigate('/app/look')}
        />
      )}
    </div>
  )
}
