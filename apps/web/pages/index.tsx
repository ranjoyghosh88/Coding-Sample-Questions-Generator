import { useEffect, useMemo, useState } from 'react';

type Lang = 'javascript'|'python'|'java'|'typescript';

type Solution = {
  id: string;
  title: string;
  code: string;
  approach: string;
  timeComplexity: string;
  spaceComplexity: string;
};

type Item = {
  id: string;
  language: Lang;
  title: string;
  prompt: string;
  solutions: Solution[];
  tags: string[];
  createdAt: string;
};

const API = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:4001';

export default function Home(){
  const [language, setLanguage] = useState<Lang>('javascript');
  const [current, setCurrent] = useState<Item|null>(null);
  const [history, setHistory] = useState<Item[]>(() => {
    if (typeof window === 'undefined') return [];
    try { return JSON.parse(localStorage.getItem('history') || '[]'); } catch { return []; }
  });
  const [loading, setLoading] = useState(false);
  const [userId] = useState('demo');

  useEffect(() => {
    localStorage.setItem('history', JSON.stringify(history));
  }, [history]);

  async function fetchLanguages(){
    // Not strictly needed here, hard coded on UI for speed
  }

  async function generate(){
    setLoading(true);
    try {
      const r = await fetch(`${API}/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ language, userId })
      });
      const data: Item = await r.json();
      setCurrent(data);
      setHistory(prev => [data, ...prev].slice(0, 50));
    } finally {
      setLoading(false);
    }
  }

  async function loadHistory(){
    const r = await fetch(`${API}/history?userId=${encodeURIComponent(userId)}`);
    const { items } = await r.json();
    // Merge server history with local, dedupe by id
    const map = new Map<string, Item>();
    [...items, ...history].forEach((x: Item) => map.set(x.id, x));
    const combined = Array.from(map.values()).sort((a,b) => b.createdAt.localeCompare(a.createdAt));
    setHistory(combined);
  }

  useEffect(() => { loadHistory(); }, []);

  const langs: Lang[] = ['javascript','python','java','typescript'];

  return (
    <main style={{maxWidth: 1100, margin: '24px auto', fontFamily: 'Inter, system-ui, sans-serif'}}>
      <h1>Coding Sample Questions Generator</h1>
      <p>Select a language, generate a question, view multiple solutions with complexities, and refresh to explore more. History is preserved.</p>

      <div style={{display:'flex', gap:12, alignItems:'center', margin:'12px 0'}}>
        <label>
          Language:&nbsp;
          <select value={language} onChange={e => setLanguage(e.target.value as Lang)}>
            {langs.map(l => <option key={l} value={l}>{l}</option>)}
          </select>
        </label>
        <button onClick={generate} disabled={loading}>{loading ? 'Generating...' : 'Generate'}</button>
        <button onClick={generate} disabled={loading}>Refresh</button>
      </div>

      {current && (
        <section style={{marginTop: 16}}>
          <h2>{current.title}</h2>
          <p><strong>Language:</strong> {current.language} | <strong>Tags:</strong> {current.tags.join(', ')}</p>
          <p style={{whiteSpace:'pre-wrap'}}>{current.prompt}</p>

          <div style={{display:'grid', gap:16, marginTop: 12}}>
            {current.solutions.map(s => (
              <article key={s.id} style={{border:'1px solid #ddd', borderRadius: 8, padding: 12}}>
                <h3>{s.title}</h3>
                <p><strong>Approach:</strong> {s.approach}</p>
                <p><strong>Time Complexity:</strong> {s.timeComplexity} | <strong>Space Complexity:</strong> {s.spaceComplexity}</p>
                <pre style={{background:'#f7f7f7', padding:12, overflowX:'auto'}}><code>{s.code}</code></pre>
              </article>
            ))}
          </div>
        </section>
      )}

      <section style={{marginTop: 24}}>
        <h2>History</h2>
        <div style={{display:'grid', gap: 8}}>
          {history.map(h => (
            <div key={h.id} style={{border:'1px solid #eee', borderRadius: 6, padding: 8}}>
              <div style={{display:'flex', justifyContent:'space-between'}}>
                <div>
                  <strong>{h.title}</strong> <em>({h.language})</em>
                </div>
                <button onClick={() => setCurrent(h)}>View</button>
              </div>
              <small>{new Date(h.createdAt).toLocaleString()}</small>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
