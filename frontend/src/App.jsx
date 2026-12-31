import { useCallback, useEffect, useState } from 'react';
import { api } from './api';

async function request(path, options = {}) {
  const token = sessionStorage.getItem('grix_access_key') || '';
  const response = await fetch(path, {
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: 'Bearer ' + token } : {}),
      ...options.headers,
    },
  });
  const payload = response.headers.get('content-type')?.includes('application/json')
    ? await response.json()
    : await response.text();
  if (!response.ok) throw new Error(payload?.error || 'Request failed.');
  return payload;
}

function GenerationCard({ item, onRetry, onDelete }) {
  return (
    <article className="job-card">
      <div className="job-top">
        <div className="job-copy">
          <p className="job-prompt">{item.prompt}</p>
          <div className="chips">
            <span className={'chip ' + item.status}>{item.status}</span>
            <span className="chip">{item.durationSeconds}s</span>
            <span className="chip">{item.aspectRatio}</span>
          </div>
          {item.errorMessage && <p className="error-text">{item.errorMessage}</p>}
        </div>
        <time>{new Date(item.createdAt).toLocaleString()}</time>
      </div>
      {item.status === 'completed' && (
        <div className="video-result">
          <video controls playsInline src={'/api/generations/' + item.id + '/video'} />
          <a className="download-link" href={'/api/generations/' + item.id + '/video'} download={'grix-' + item.id + '.mp4'}>
            Download MP4
          </a>
        </div>
      )}
      <div className="job-actions">
        {item.status === 'failed' && <button className="secondary" onClick={() => onRetry(item.id)}>Retry</button>}
        <button className="secondary danger" onClick={() => onDelete(item.id)}>Delete</button>
      </div>
    </article>
  );
}

export default function App() {
  const [page, setPage] = useState('generate');
  const [prompt, setPrompt] = useState('');
  const [durationSeconds, setDurationSeconds] = useState(2);
  const [aspectRatio, setAspectRatio] = useState('9:16');
  const [health, setHealth] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [accessKey, setAccessKey] = useState(sessionStorage.getItem('grix_access_key') || '');

  const refreshHealth = useCallback(async () => {
    try {
      const data = await fetch('/api/health').then(r => r.json());
      setHealth(data);
    } catch {
      setHealth({ ok: false, generationReady: false });
    }
  }, []);

  const loadJobs = useCallback(async () => {
    try {
      const data = await request('/api/generations');
      let rows = data.generations || [];
      rows = await Promise.all(rows.map(async item => {
        if (item.status !== 'processing') return item;
        try {
          const latest = await request('/api/generations/' + item.id);
          return latest.generation || item;
        } catch {
          return item;
        }
      }));
      setJobs(rows);
    } catch (error) {
      setMessage(error.message);
    }
  }, []);

  useEffect(() => {
    refreshHealth();
  }, [refreshHealth]);

  useEffect(() => {
    if (!accessKey) return;
    loadJobs();
    const timer = setInterval(loadJobs, 9000);
    return () => clearInterval(timer);
  }, [accessKey, loadJobs]);

  const saveKey = () => {
    const value = accessKey.trim();
    if (!value) return;
    sessionStorage.setItem('grix_access_key', value);
    setAccessKey(value);
    setMessage('Access key saved for this browser session.');
  };

  const generate = async event => {
    event.preventDefault();
    if (prompt.trim().length < 8) {
      setMessage('Please enter at least 8 characters in your prompt.');
      return;
    }
    setBusy(true);
    setMessage('');
    try {
      await request('/api/generations', {
        method: 'POST',
        body: JSON.stringify({ prompt: prompt.trim(), durationSeconds, aspectRatio }),
      });
      setPrompt('');
      setPage('history');
      setMessage('Your generation job has been submitted.');
      await loadJobs();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  };

  const retry = async id => {
    try {
      await request('/api/generations/' + id + '/retry', { method: 'POST' });
      await loadJobs();
    } catch (error) {
      setMessage(error.message);
    }
  };

  const remove = async id => {
    if (!window.confirm('Delete this generation?')) return;
    try {
      await request('/api/generations/' + id, { method: 'DELETE' });
      await loadJobs();
    } catch (error) {
      setMessage(error.message);
    }
  };

  const ready = Boolean(health?.generationReady);
  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark">G</div>
          <div><strong>GRIX AI VIDEO</strong><small>Text-to-video generator</small></div>
        </div>
        <span className={'service-pill ' + (ready ? 'online' : '')}>{ready ? 'GPU connected' : 'GPU not connected'}</span>
      </header>

      {!accessKey ? (
        <section className="access-panel">
          <h2>Private access</h2>
          <p>Enter the access key supplied by the project owner.</p>
          <input type="password" value={accessKey} onChange={e => setAccessKey(e.target.value)} placeholder="Access key" />
          <button className="primary-button" onClick={saveKey}>Continue</button>
        </section>
      ) : (
        <>
          <nav className="tabs">
            <button className={page === 'generate' ? 'active' : ''} onClick={() => setPage('generate')}>Generate Video</button>
            <button className={page === 'history' ? 'active' : ''} onClick={() => { setPage('history'); loadJobs(); }}>My Generations</button>
          </nav>

          {page === 'generate' ? (
            <section>
              <div className="hero">
                <span className="eyebrow">TURN WORDS INTO MOTION</span>
                <h1>Create a video from your prompt.</h1>
                <p>Describe a scene, choose the format, and submit it to the connected AI model.</p>
              </div>
              <form className="generator-panel" onSubmit={generate}>
                <label htmlFor="prompt">Describe your video</label>
                <textarea id="prompt" maxLength={1200} value={prompt} onChange={e => setPrompt(e.target.value)} placeholder="A cinematic tracking shot through a rain-soaked neon street at night…" />
                <div className="character-count">{prompt.length}/1,200 characters</div>
                <div className="settings-grid">
                  <div><label htmlFor="duration">Duration</label><select id="duration" value={durationSeconds} onChange={e => setDurationSeconds(Number(e.target.value))}><option value={2}>2 seconds</option><option value={3}>3 seconds</option></select></div>
                  <div><label htmlFor="ratio">Aspect ratio</label><select id="ratio" value={aspectRatio} onChange={e => setAspectRatio(e.target.value)}><option value="9:16">Portrait · 9:16</option><option value="16:9">Landscape · 16:9</option></select></div>
                </div>
                {!ready && <div className="warning">The application and storage are provisioned, but the GPU Space URL has not been connected yet.</div>}
                <button className="primary-button" disabled={busy || !ready}>{busy ? 'Submitting…' : 'Generate Video'}</button>
                {message && <p className="message">{message}</p>}
              </form>
            </section>
          ) : (
            <section>
              <div className="section-heading"><h2>My Generations</h2><button className="secondary" onClick={loadJobs}>Refresh</button></div>
              {jobs.length ? <div className="job-list">{jobs.map(item => <GenerationCard key={item.id} item={item} onRetry={retry} onDelete={remove} />)}</div> : <div className="empty-state">No generations yet. Your videos will appear here.</div>}
              {message && <p className="message">{message}</p>}
            </section>
          )}
        </>
      )}
      <footer>Grix AI Video Generator · Private preview · No video editor</footer>
    </main>
  );
}
