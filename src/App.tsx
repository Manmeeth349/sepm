import {useRef, useState} from 'react';
import {DevOpsEthicsSection} from './components/DevOpsEthicsSection.tsx';
import {Header} from './components/Header.tsx';
import {HeroBaseline} from './components/HeroBaseline.tsx';
import {ScrumQaSection} from './components/ScrumQaSection.tsx';
import {SdlcVModelSection} from './components/SdlcVModelSection.tsx';
import {VisitWorkbench} from './components/VisitWorkbench.tsx';
import {CASE_BASELINE} from './data/case55Data.ts';

export default function App() {
  const participantInputRef = useRef<HTMLInputElement | null>(null);
  const [highlightCounter, setHighlightCounter] = useState<number>(0);

  const jumpToWorkbench = () => {
    setHighlightCounter((c) => c + 1);
    const el = document.getElementById('workbench');
    el?.scrollIntoView({behavior: 'smooth'});
    setTimeout(() => {
      participantInputRef.current?.focus();
    }, 250);
  };

  const jumpToRepo = () => {
    const el = document.getElementById('devops');
    el?.scrollIntoView({behavior: 'smooth'});
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Header onNewVisit={jumpToWorkbench} />

      <main className="flex-1">
        <HeroBaseline
          onJumpToWorkbench={jumpToWorkbench}
          onJumpToRepo={jumpToRepo}
        />
        <VisitWorkbench
          participantInputRef={participantInputRef}
          onHighlightForm={highlightCounter}
        />
        <SdlcVModelSection />
        <ScrumQaSection />
        <DevOpsEthicsSection />
      </main>

      <footer className="bg-white border-t border-slate-200 py-8">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500">
          <div>
            Case {CASE_BASELINE.caseNumber} · {CASE_BASELINE.title} ·{' '}
            {CASE_BASELINE.studentName} ({CASE_BASELINE.usn},{' '}
            {CASE_BASELINE.section})
          </div>
          <div className="flex items-center gap-4">
            <a href="#workbench" className="hover:text-slate-900">
              Workbench
            </a>
            <a href="#sdlc" className="hover:text-slate-900">
              V-Model
            </a>
            <a href="#scrum-qa" className="hover:text-slate-900">
              Scrum &amp; QA
            </a>
            <a href="#devops" className="hover:text-slate-900">
              Repository
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
