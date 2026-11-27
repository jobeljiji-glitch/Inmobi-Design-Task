import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button, Icon, TopAppBar } from '../../ds'
import { copy } from '../../data/copy'
import { dispatch, useProto } from '../../store/useProto'
import { lockClockParts } from '../../store/clock'
import { ChatMock } from '../mocks/ChatMock'
import { ShareSheetMock } from '../mocks/ShareSheetMock'
import { SharedLook } from '../shared/SharedLook'
import { SIZES } from '../shared/images'

type Step = 'preview' | 'share' | 'chat'

/**
 * A2 · Ask the family. A link preview of exactly what gets shared (the look, the question, two answers), who it
 * goes to, and one privacy line. Send → share sheet (simulated) → chat (simulated) → back to A1, which shows the count.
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
    <div className="flex min-h-full flex-col bg-surface">
      <TopAppBar title={copy.a2.title} onBack={back} />

      <div className="flex flex-1 flex-col px-4 pb-4">
        {/* Link preview: what the family will see. The answer pills are a static preview. */}
        <section aria-label={copy.a2.title} className="flex gap-3 rounded-m border border-outline-variant bg-surface-container-low p-3">
          <SharedLook priority label={false} sizes={SIZES.thumb} className="h-thumb-l w-thumb-l shrink-0 rounded-s" />
          <div className="min-w-0 flex-1">
            <p className="type-title-m text-on-surface">{copy.a2.question}</p>
            <p className="type-caption mt-px flex items-center gap-1 text-on-surface-variant">
              <Icon name="visibility" size="s" />
              {copy.a1.preview}
            </p>
            <ul className="mt-2 flex flex-wrap gap-1" aria-label="Answers">
              {copy.a2.answers.map((a, i) => (
                <li
                  key={a}
                  className="type-label-m inline-flex min-h-[1.75rem] items-center gap-1 rounded-full bg-surface px-2 text-on-surface outline outline-1 -outline-offset-1 outline-outline-variant"
                >
                  <Icon name={i === 0 ? 'thumb_up' : 'autorenew'} size="s" />
                  {a}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <p className="type-body-m mt-2 flex min-h-row items-center gap-3 border-b border-outline-variant text-on-surface">
          <Icon name="groups" size="m" className="shrink-0 text-on-surface-variant" />
          {copy.a2.to}
        </p>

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
