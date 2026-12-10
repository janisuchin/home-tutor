/**
 * Tutor side of tutor accounts: a tutor signed in with their own account enters a parent's invite
 * code and then sees only the children that parent shared. They can log a session and mark lessons
 * done together; they cannot delete anything except their own session notes, for 24 hours after
 * writing them (round 15, D-136). The parent can remove them at any time.
 */
import React, { useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { Button, Card, Chip, Field, Grid, Notice, Pill, Row, Screen, Section, Txt } from '../ui/kit';
import { ParentGate } from '../ui/ParentGate';
import { colors, useTheme } from '../ui/theme';
import { useT } from '../i18n';
import { useAppState } from '../data/store';
import { useCatalog } from '../data/hooks';
import { ApiError } from '../data/api';
import { acceptTutorInvite, addTutorEvent, addTutorNote, clearNoteRefused, deleteOwnNote, editOwnNote, loadTutoring, syncTutoring, useTutoring, type TutoredFamily } from '../data/tutoring';
import { useCatalogLadders } from '../data/ladder-hooks';
import { applyNoteOps, noteEditable, noteStepChoices, notesForChild, NOTE_FIELD_MAX, NOTE_MAX_STEPS, type TutorNote } from '../core/engine/tutor-notes';
import { confirmAsync } from '../ui/confirm';
import { SUBJECT_EMOJI } from '../core/subjects';
import { NoteLines } from '../ui/TutorNoteLines';
import { SubjectBars } from '../ui/Subjects';
import { deriveProgress } from '../core/engine/progress';
import { recommend } from '../core/engine/recommend';
import { tutorInsights } from '../core/engine/insights';
import { ageBandFor, ageFromBirth, type Child } from '../core/model';
import { reasonText } from '../ui/reasons';

export default function TutoringScreen() {
  const t = useT();
  return (
    <ParentGate title={t('tutoring.title')} optional>
      <Tutoring />
    </ParentGate>
  );
}

function Tutoring() {
  const t = useT();
  const account = useAppState((s) => s.account);
  const families = useTutoring((s) => s.families);
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void loadTutoring().then(() => (account ? syncTutoring() : undefined));
  }, [account]);

  if (!account) {
    return (
      <Screen title={t('tutoring.title')} testID="tutoring">
        <Txt>{t('tutoring.intro')}</Txt>
        <Notice text={t('tutoring.needAccount')} icon="☁️" />
        <Button testID="tutoring-sign-in" label={t('parent.signIn')} onPress={() => router.push('/account')} />
      </Screen>
    );
  }

  const accept = async () => {
    setError('');
    setBusy(true);
    try {
      const link = await acceptTutorInvite(code);
      setCode('');
      setMsg(t('tutoring.joined', { family: link.familyLabel || t('tutoring.aFamily') }));
    } catch (e) {
      const c = e instanceof ApiError ? e.code : String(e);
      setError(c === 'invalid_invite' ? t('tutoring.badCode') : c === 'own_invite' ? t('tutoring.ownCode') : t('account.err.generic', { code: c }));
    } finally {
      setBusy(false);
    }
  };

  const list = Object.values(families);
  return (
    <Screen title={t('tutoring.title')} testID="tutoring">
      <Txt>{t('tutoring.intro')}</Txt>
      <Card>
        <Field testID="invite-input" label={t('tutoring.code')} value={code} onChangeText={setCode} placeholder="ABCD-EFGH-JKLM" />
        {error ? <Notice tone="danger" text={error} /> : null}
        {msg ? <Notice tone="ok" text={msg} /> : null}
        <Row wrap>
          <Button testID="accept-invite" icon="🤝" label={busy ? t('common.loading') : t('tutoring.join')} disabled={busy || code.replace(/[^A-Za-z0-9]/g, '').length < 12} onPress={accept} />
          <Button small variant="ghost" icon="🔄" testID="tutoring-sync" label={t('account.syncNow')} onPress={() => void syncTutoring()} />
        </Row>
      </Card>
      {list.length === 0 ? <Txt variant="small">{t('tutoring.none')}</Txt> : null}
      {list.map((f) => (
        <FamilyBlock key={f.id} f={f} />
      ))}
      <Txt variant="small">{t('tutoring.rules')}</Txt>
    </Screen>
  );
}

function FamilyBlock({ f }: { f: TutoredFamily }) {
  const t = useT();
  const kids = Object.values(f.children).filter((c) => !c.deleted && f.childIds.includes(c.id));
  return (
    <Section title={`👪 ${f.familyLabel || t('tutoring.aFamily')}`} testID={`tutored-family-${f.familyLabel}`}>
      {kids.length === 0 ? <Txt variant="small">{t('common.loading')}</Txt> : null}
      {f.noteRefusedAt ? (
        <Row wrap>
          <View style={{ flex: 1, minWidth: 220 }}>
            <Notice tone="warn" text={t('tutorNotes.tooLate')} />
          </View>
          <Button small variant="ghost" testID={`note-refused-ok-${f.familyLabel}`} label={t('common.done')} onPress={() => clearNoteRefused(f.id)} />
        </Row>
      ) : null}
      {kids.map((c) => (
        <ChildBlock
          key={c.id}
          linkId={f.id}
          c={c}
          events={f.events}
          notes={applyNoteOps([...(f.pendingNotes ?? []), ...(f.notes ?? [])], f.noteOps ?? [])}
          pending={new Set((f.pendingNotes ?? []).map((n) => n.id))}
          changing={new Set((f.noteOps ?? []).map((o) => o.noteId))}
        />
      ))}
    </Section>
  );
}

function ChildBlock({ linkId, c, events, notes, pending, changing }: { linkId: string; c: Child; events: TutoredFamily['events']; notes: TutorNote[]; pending: Set<string>; changing: Set<string> }) {
  const t = useT();
  const th = useTheme();
  const catalog = useCatalog();
  const ladders = useCatalogLadders();
  const mine = useMemo(() => events.filter((e) => e.childId === c.id), [events, c.id]);
  // Round 14 (D-129): the steps a note may name, and the step titles in the UI language.
  const choices = useMemo(() => (ladders ? noteStepChoices(ladders, mine, ageBandFor(ageFromBirth(c.birth))) : []), [ladders, mine, c.birth]);
  const stepInfo = useMemo(() => new Map((ladders ?? []).flatMap((l) => l.steps.map((s) => [s.id, { title: s.title, subject: l.subject }] as const))), [ladders]);
  const [practised, setPractised] = useState('');
  const [wentWell, setWentWell] = useState('');
  const [next, setNext] = useState('');
  const [steps, setSteps] = useState<string[]>([]);
  const [saved, setSaved] = useState<'' | 'note' | 'change'>('');
  // Round 15 (D-136): the note being changed, if any (its texts and steps fill the form).
  const [editing, setEditing] = useState<TutorNote | undefined>();
  const hasText = !!(practised.trim() || wentWell.trim() || next.trim());
  const clear = () => {
    setPractised('');
    setWentWell('');
    setNext('');
    setSteps([]);
    setEditing(undefined);
  };
  const startEdit = (n: TutorNote) => {
    setPractised(n.practised);
    setWentWell(n.wentWell);
    setNext(n.next);
    setSteps(n.stepIds);
    setEditing(n);
    setSaved('');
  };
  const saveChange = () => {
    if (!editing || !hasText) return;
    editOwnNote(linkId, editing.id, { practised: practised.trim(), wentWell: wentWell.trim(), next: next.trim(), stepIds: steps });
    clear();
    setSaved('change');
  };
  const remove = async (n: TutorNote) => {
    if (!(await confirmAsync(t('tutorNotes.deleteOwnConfirm')))) return;
    if (editing?.id === n.id) clear();
    deleteOwnNote(linkId, n.id);
  };
  // A step the note names stays on offer while it is changed, even if it is no longer a usual choice.
  const chips = useMemo(
    () => [...choices.map((s) => ({ id: s.id, title: s.title })), ...steps.filter((id) => !choices.some((s) => s.id === id)).map((id) => ({ id, title: stepInfo.get(id)?.title ?? id }))],
    [choices, steps, stepInfo],
  );
  const save = (minutes?: number) => {
    if (minutes) addTutorEvent(linkId, { childId: c.id, type: 'minutes', minutes });
    if (hasText) {
      addTutorNote(linkId, { childId: c.id, at: Date.now(), ...(minutes ? { minutes } : {}), practised: practised.trim(), wentWell: wentWell.trim(), next: next.trim(), stepIds: steps });
      clear();
      setSaved('note');
    }
  };
  const recentNotes = notesForChild(notes, c.id, 3);
  const data = useMemo(() => {
    if (!catalog) return undefined;
    const p = deriveProgress(c, mine, catalog);
    return { p, recs: recommend(c, undefined, catalog, mine, { progress: p }).slice(0, 3), insights: tutorInsights(c, undefined, catalog, mine) };
  }, [c, mine, catalog]);
  if (!data || !catalog) return <Txt variant="small">{t('common.loading')}</Txt>;
  const sessions = mine.filter((e) => e.by === 'tutor' && e.type === 'minutes').length;
  return (
    <Card testID={`tutored-${c.name}`}>
      <Row>
        <Txt variant="title">{c.avatar}</Txt>
        <View style={{ flex: 1 }}>
          <Txt variant="h3">{c.name}</Txt>
          <Txt variant="small">{t('picker.age', { age: ageFromBirth(c.birth) })}</Txt>
        </View>
      </Row>
      <Row wrap>
        <Pill text={t('parent.completed', { n: data.p.completed.size })} />
        <Pill text={t('tutoring.sessions', { n: sessions })} bg={colors.tealSoft} fg={colors.teal} />
        {c.interests.map((i) => (
          <Pill key={i} text={t(`interest.${i}`)} />
        ))}
      </Row>
      <SubjectBars child={c} catalog={catalog} completed={data.p.completed} />
      <Button small variant="soft" icon="🪜" testID={`tutor-ladder-${c.name}`} label={t('ladder.adultTitle')} onPress={() => router.push(`/parent/ladder?child=${c.id}&link=${linkId}`)} />
      {data.insights.slice(0, 2).map((i, k) => (
        <Notice key={k} text={t(i.reason.key, i.reason.vars)} icon={i.kind === 'safety' ? '⚠️' : '💡'} />
      ))}
      <Txt variant="label">📌 {t('tutor.suggested')}</Txt>
      <Grid columns={th.layout === 'phone' ? 1 : 3}>
        {data.recs.map((r) => (
          <Card key={r.item.id} tint={colors.surfaceAlt}>
            <Txt bold>
              {r.item.emoji} {r.item.title}
            </Txt>
            <Txt variant="small">{reasonText(t, r)}</Txt>
            <Button
              small
              variant="ghost"
              icon="✅"
              testID={`tutor-done-${r.item.id}`}
              label={t('tutoring.doneTogether')}
              onPress={() => addTutorEvent(linkId, { childId: c.id, type: 'completed', itemId: r.item.id })}
            />
          </Card>
        ))}
      </Grid>
      <View testID={`note-form-${c.name}`} style={{ gap: 6 }}>
        <Txt variant="label">📝 {t('tutorNotes.title')}</Txt>
        <Txt variant="small">{t('tutorNotes.hint')}</Txt>
        {editing ? (
          <View testID={`note-changing-${c.name}`}>
            <Notice icon="✏️" text={t('tutorNotes.changing', { date: new Date(editing.at).toLocaleDateString() })} />
          </View>
        ) : null}
        <Field testID={`note-practised-${c.name}`} label={t('tutorNotes.practised')} value={practised} onChangeText={(v) => (setPractised(v.slice(0, NOTE_FIELD_MAX)), setSaved(''))} multiline />
        <Field testID={`note-well-${c.name}`} label={t('tutorNotes.wentWell')} value={wentWell} onChangeText={(v) => (setWentWell(v.slice(0, NOTE_FIELD_MAX)), setSaved(''))} multiline />
        <Field testID={`note-next-${c.name}`} label={t('tutorNotes.next')} value={next} onChangeText={(v) => (setNext(v.slice(0, NOTE_FIELD_MAX)), setSaved(''))} multiline />
        {chips.length ? (
          <>
            <Txt variant="small">{t('tutorNotes.steps')}</Txt>
            <Row wrap>
              {chips.map((s) => {
                const on = steps.includes(s.id);
                const subject = stepInfo.get(s.id)?.subject;
                return (
                  <Chip
                    key={s.id}
                    testID={`note-step-${s.id}`}
                    label={`${subject ? SUBJECT_EMOJI[subject] : '🪜'} ${stepInfo.get(s.id)?.title ?? s.title}`}
                    selected={on}
                    onPress={() => setSteps(on ? steps.filter((x) => x !== s.id) : [...steps, s.id].slice(0, NOTE_MAX_STEPS))}
                  />
                );
              })}
            </Row>
          </>
        ) : null}
        {editing ? (
          <Row wrap>
            <Button small variant="secondary" icon="💾" testID={`save-note-change-${c.name}`} label={t('tutorNotes.saveChange')} disabled={!hasText} onPress={saveChange} />
            <Button small variant="ghost" testID={`cancel-note-change-${c.name}`} label={t('common.cancel')} onPress={clear} />
          </Row>
        ) : (
          <Row wrap>
            {[30, 45, 60].map((m) => (
              <Button key={m} small variant="secondary" icon="⏱️" testID={`log-${c.name}-${m}`} label={t('tutoring.logSession', { n: m })} onPress={() => save(m)} />
            ))}
            <Button small variant="ghost" icon="📝" testID={`save-note-${c.name}`} label={t('tutorNotes.save')} disabled={!hasText} onPress={() => save()} />
          </Row>
        )}
        {saved ? <Notice tone="ok" text={t(saved === 'change' ? 'tutorNotes.changeSaved' : 'tutorNotes.saved')} /> : null}
      </View>
      {recentNotes.length ? (
        <View testID={`tutor-notes-${c.name}`} style={{ gap: 2 }}>
          <Txt variant="label">{t('tutorNotes.yours', { name: c.name })}</Txt>
          <Txt variant="small">{t('tutorNotes.window')}</Txt>
          {recentNotes.map((n) => (
            <Row key={n.id} wrap>
              <View style={{ flex: 1, minWidth: 220 }}>
                <NoteLines n={n} stepTitle={(id) => stepInfo.get(id)?.title} pending={pending.has(n.id)} changePending={changing.has(n.id)} />
              </View>
              {pending.has(n.id) || noteEditable(n) ? (
                <>
                  <Button small variant="ghost" icon="✏️" testID={`edit-note-${n.id}`} label={t('tutorNotes.change')} onPress={() => startEdit(n)} />
                  <Button small variant="ghost" icon="🗑️" testID={`delete-note-${n.id}`} label={t('tutorNotes.deleteOwn')} onPress={() => void remove(n)} />
                </>
              ) : null}
            </Row>
          ))}
        </View>
      ) : null}
      {mine
        .filter((e) => e.by === 'tutor' && e.type === 'minutes' && e.text)
        .slice(-3)
        .reverse()
        .map((e) => (
          <Txt key={e.id} variant="small">
            📝 {new Date(e.at).toLocaleDateString()}: {e.text}
          </Txt>
        ))}
    </Card>
  );
}

