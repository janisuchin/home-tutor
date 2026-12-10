/** Round 14 (D-129): one tutor session note, as the tutor (Tutoring) and the parent (the child's page) read it. */
import React from 'react';
import { View } from 'react-native';
import { Pill, Txt } from './kit';
import { colors } from './theme';
import { useT } from '../i18n';
import type { TutorNote } from '../core/engine/tutor-notes';

export function NoteLines({
  n,
  stepTitle,
  pending,
  changePending,
  who,
  isNew,
}: {
  n: TutorNote;
  stepTitle: (id: string) => string | undefined;
  pending?: boolean;
  changePending?: boolean;
  who?: string;
  /** Round 16 (D-137): the parent has not seen this note (or its latest change) yet. */
  isNew?: boolean;
}) {
  const t = useT();
  const steps = n.stepIds.map((id) => stepTitle(id)).filter((x): x is string => !!x);
  return (
    <View testID={`tutor-note-${n.id}`} style={{ gap: 1, borderLeftWidth: 3, borderColor: isNew ? colors.amber : colors.teal, paddingLeft: 6 }}>
      {isNew ? (
        <View style={{ flexDirection: 'row' }} testID={`tutor-note-new-${n.id}`}>
          <Pill text={`🆕 ${t('tutorNotes.new')}`} bg={colors.amberSoft} fg={colors.text} />
        </View>
      ) : null}
      <Txt variant="small" bold>
        {new Date(n.at).toLocaleDateString()}
        {who ? ` · ${who}` : ''}
        {n.minutes ? ` · ${t('tutorNotes.minutes', { n: n.minutes })}` : ''}
        {pending ? ` · ${t('tutorNotes.notSent')}` : ''}
        {!pending && changePending ? ` · ${t('tutorNotes.changeNotSent')}` : ''}
        {n.editedAt ? ` · ${t('tutorNotes.edited')}` : ''}
      </Txt>
      {n.practised ? <Txt variant="small">{t('tutorNotes.practisedShort', { text: n.practised })}</Txt> : null}
      {n.wentWell ? <Txt variant="small">{t('tutorNotes.wentWellShort', { text: n.wentWell })}</Txt> : null}
      {n.next ? <Txt variant="small">{t('tutorNotes.nextShort', { text: n.next })}</Txt> : null}
      {steps.length ? <Txt variant="small">{t('tutorNotes.stepsShort', { steps: steps.join('; ') })}</Txt> : null}
    </View>
  );
}
