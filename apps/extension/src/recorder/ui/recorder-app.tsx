import { Button, Logo, Notice } from '@onlyroi/ui';
import { useMemo, useState } from 'react';
import { checklistOf } from '../checklist';
import { RECORDER_COPY } from '../copy';
import { recordSite, stopRecording } from '../site-recording';
import { ChecklistView } from './checklist-view';
import { Review } from './review';
import { Step } from './step';
import { TabList } from './tab-list';
import { useRecording } from './use-recording';
import { useTabs, type OpenTab } from './use-tabs';

/** Where a trader records what their firm's pages load, reads what was kept, and saves it as one file. */
export function RecorderApp() {
  const text = RECORDER_COPY;
  const [reviewing, setReviewing] = useState(false);
  const [sites, setSites] = useState<Map<string, string>>(new Map());
  const [refused, setRefused] = useState(false);
  const [recording, clear] = useRecording(!reviewing);
  const [tabs, refresh] = useTabs();
  const list = useMemo(() => checklistOf(recording.exchanges), [recording]);

  // Started inside the click: the browser asks to read the site only then.
  const record = async (tab: OpenTab) => {
    const pattern = await recordSite(tab.id, tab.url, [...sites.values()]);
    setRefused(pattern === null);
    if (pattern) setSites((current) => new Map(current).set(tab.host, pattern));
  };

  const stop = async () => {
    await stopRecording([...sites.values()]);
    setReviewing(true);
  };

  const again = () => {
    clear();
    setSites(new Map());
    setReviewing(false);
  };

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-3xl flex-col gap-5 px-5 py-8 text-ink">
      <header className="flex flex-col gap-3">
        <Logo className="text-[19px]" />
        <h1 className="text-2xl font-semibold tracking-[-.03em]">{text.title}</h1>
        <p className="text-sm text-ink-muted">{text.lead}</p>
      </header>
      {reviewing ? (
        <Review raw={recording} onAgain={again} />
      ) : (
        <>
          <Step number={1} title={text.steps.choose.title} body={text.steps.choose.body}>
            <TabList
              tabs={tabs}
              recorded={new Set(sites.keys())}
              onRecord={(tab) => void record(tab)}
              onRefresh={refresh}
            />
            {refused ? <Notice tone="warning">{text.steps.choose.refused}</Notice> : null}
            {sites.size > 0 ? <p className="text-xs text-ink-dim">{text.steps.browse.reloaded}</p> : null}
          </Step>
          <Step number={2} title={text.steps.browse.title} body={text.steps.browse.body}>
            <ChecklistView list={list} />
          </Step>
          <Step number={3} title={text.steps.finish.title}>
            <div className="flex flex-wrap items-center gap-3">
              <Button disabled={list.requests === 0} onClick={() => void stop()}>
                {text.steps.finish.stop}
              </Button>
              {list.requests === 0 ? <p className="text-sm text-ink-muted">{text.steps.finish.nothing}</p> : null}
            </div>
          </Step>
        </>
      )}
    </main>
  );
}
