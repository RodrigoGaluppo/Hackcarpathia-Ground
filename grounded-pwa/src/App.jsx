import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Icon } from './components/Icons.jsx';
import { Orb } from './components/Orb.jsx';
import './app.css';

async function postApi(url, body) {
  try {
    await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body ?? {}),
    });
  } catch {
    // ignore (offline / API not running)
  }
}

function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function useStoredState(key, fallback) {
  const [value, setValue] = useState(() => loadJSON(key, fallback));
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* ignore */ }
  }, [key, value]);
  return [value, setValue];
}

function BottomNav({ active, onChange, onFab }) {
  return (
    <div className="bottom-nav">
      <button className={`nav-btn ${active === 'home' ? 'active' : ''}`} onClick={() => onChange('home')}>
        <Icon.home /><span>Home</span>
      </button>
      <button className={`nav-btn ${active === 'diary' ? 'active' : ''}`} onClick={() => onChange('diary')}>
        <Icon.book /><span>Diary</span>
      </button>
      <button className="fab" onClick={onFab} aria-label="Check in">
        <span className="fab-core"><Icon.check /></span>
        <span className="fab-text">Check-in</span>
      </button>
      <button className={`nav-btn ${active === 'coach' ? 'active' : ''}`} onClick={() => onChange('coach')}>
        <Icon.chat /><span>Coach</span>
      </button>
      <button className={`nav-btn ${active === 'journey' ? 'active' : ''}`} onClick={() => onChange('journey')}>
        <Icon.star /><span>Journey</span>
      </button>
    </div>
  );
}

function OnbProgress({ step, total = 7 }) {
  return (
    <div className="onb-progress">
      {Array.from({ length: total }).map((_, i) => <div key={i} className={`onb-dot ${i + 1 === step ? 'active' : ''}`} />)}
    </div>
  );
}

function OnbConsent({ onNext, consent, setConsent, requestNotifications }) {
  const [choices, setChoices] = useState(consent);
  const toggle = (key) => setChoices((c) => ({ ...c, [key]: !c[key] }));
  const continueOn = () => {
    setConsent(choices);
    postApi('/api/consent', choices);
    if (choices.notifications) requestNotifications?.();
    onNext();
  };
  const rows = [
    { key: 'local', icon: <Icon.lock />, title: 'Keep my care data on this device', sub: 'Diary, check-ins, health context, and trends stay local in this prototype.' },
    { key: 'trends', icon: <Icon.chart />, title: 'Collect personal trends', sub: 'Grounded can notice patterns like sleep, anxiety, SOS use, and breathing wins.' },
    { key: 'notifications', icon: <Icon.bell />, title: 'Send gentle notifications', sub: 'Reminders are quiet, opt-in, and never shame you for missing a day.' },
    { key: 'parentAlarm', icon: <Icon.siren />, title: 'Allow parent alarm setup', sub: 'For teens or anyone who wants a guardian safety ping during SOS.' },
  ];
  return (
    <div className="onb-slide onb-consent">
      <div style={{ width: '100%' }}>
        <div style={{ width: 72, height: 72, borderRadius: 22, background: '#ECFDF5', color: '#059669', margin: '0 auto 18px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icon.shield width={34} height={34} />
        </div>
        <h2 style={{ marginTop: 0 }}>Before we begin.</h2>
        <p>Grounded needs your consent before collecting trends or sending reminders. You can change this later.</p>
        <div className="consent-list">
          {rows.map((r) => (
            <button key={r.key} className={`consent-row ${choices[r.key] ? 'selected' : ''}`} onClick={() => toggle(r.key)}>
              <div className="consent-icon">{React.cloneElement(r.icon, { width: 19, height: 19 })}</div>
              <div className="consent-copy">
                <div>{r.title}</div>
                <span>{r.sub}</span>
              </div>
              <span className="switch-pill">{choices[r.key] ? 'On' : 'Off'}</span>
            </button>
          ))}
        </div>
      </div>
      <div style={{ width: '100%' }}>
        <OnbProgress step={1} />
        <button className="btn-primary mint" onClick={continueOn}>I consent</button>
        <div className="fine-print">Grounded is wellness support, not a medical device, diagnosis, or emergency service.</div>
      </div>
    </div>
  );
}

function OnbWelcome({ onNext }) {
  return (
    <div className="onb-slide" style={{ justifyContent: 'space-between', background: 'linear-gradient(180deg, #ECFDF5 0%, #FFFBF4 60%)' }}>
      <div />
      <div>
        <Orb size={180} mood="happy" theme="mint" hat="flower" pattern="freckles" aura="spark" />
        <h2>Meet Groundy.</h2>
        <p>A calm little friend for the moments when your mind won't slow down.</p>
      </div>
      <div style={{ width: '100%' }}>
        <OnbProgress step={2} />
        <button className="btn-primary mint" onClick={onNext}>Say hi to Groundy</button>
        <button className="btn-secondary" type="button">I already have an account</button>
      </div>
    </div>
  );
}

function OnbName({ onNext, profile, setProfile }) {
  const [name, setName] = useState(profile.name || 'Maya');
  const continueOn = () => {
    setProfile((p) => ({ ...p, name: name.trim() || 'Maya' }));
    onNext();
  };
  return (
    <div className="onb-slide" style={{ justifyContent: 'space-between' }}>
      <div />
      <div>
        <Orb size={140} mood="happy" theme="mint" pattern="freckles" />
        <h2>What should I call you?</h2>
        <p>Just your first name. It never leaves this device.</p>
        <input className="text-input" style={{ marginTop: 24, textAlign: 'center' }} value={name} onChange={(e) => setName(e.target.value)} />
      </div>
      <div style={{ width: '100%' }}>
        <OnbProgress step={3} />
        <button className="btn-primary mint" onClick={continueOn}>Continue</button>
      </div>
    </div>
  );
}

function OnbSurvey({ onNext, profile, setProfile }) {
  const [age, setAge] = useState(profile.age || '16-17');
  const [support, setSupport] = useState(profile.support || 'parent');
  const [conditions, setConditions] = useState(profile.conditions || ['sensory']);
  const conditionOptions = [
    ['asthma', 'Asthma or breathing limits'],
    ['heart', 'Heart rhythm or blood pressure notes'],
    ['panic', 'Panic attacks or fainting history'],
    ['sensory', 'Sound, light, or touch sensitivity'],
    ['meds', 'Medication may affect heart rate'],
    ['none', 'None of these right now'],
  ];
  const toggleCondition = (id) => {
    if (id === 'none') { setConditions(['none']); return; }
    setConditions((v) => {
      const clean = v.filter((x) => x !== 'none');
      return clean.includes(id) ? clean.filter((x) => x !== id) : [...clean, id];
    });
  };
  const continueOn = () => {
    setProfile((p) => ({ ...p, age, support, conditions }));
    onNext();
  };
  return (
    <div className="onb-slide" style={{ justifyContent: 'space-between' }}>
      <div style={{ width: '100%' }}>
        <h2 style={{ marginTop: 0 }}>What should Groundy know?</h2>
        <p>This helps avoid the wrong kind of coping suggestion. It is not a diagnosis.</p>
        <div className="survey-block">
          <div className="label">Age range</div>
          <div className="segmented">
            {['13-15', '16-17', '18-25', '26+'].map((x) => (
              <button key={x} className={age === x ? 'active' : ''} onClick={() => setAge(x)} type="button">{x}</button>
            ))}
          </div>
        </div>
        <div className="survey-block">
          <div className="label">Support circle</div>
          <div className="segmented">
            {[['parent', 'Parent'], ['friend', 'Friend'], ['clinician', 'Clinician']].map(([id, label]) => (
              <button key={id} className={support === id ? 'active' : ''} onClick={() => setSupport(id)} type="button">{label}</button>
            ))}
          </div>
        </div>
        <div className="survey-block">
          <div className="label">Health context</div>
          <div className="condition-grid">
            {conditionOptions.map(([id, label]) => (
              <button key={id} className={conditions.includes(id) ? 'selected' : ''} onClick={() => toggleCondition(id)} type="button">
                {conditions.includes(id) && <Icon.check width={12} height={12} />}
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
      <div style={{ width: '100%' }}>
        <OnbProgress step={4} />
        <button className="btn-primary mint" onClick={continueOn}>Save context</button>
      </div>
    </div>
  );
}

function OnbTier({ onNext, selectedTier, setTier }) {
  const [tier, setLocalTier] = useState(selectedTier || 'tier3');
  const tiers = [
    { id: 'tier1', name: 'Just my phone', sub: 'Self-report only', icon: <Icon.phone /> },
    { id: 'tier2', name: 'Fitness band', sub: 'Mi Band, Fitbit', icon: <Icon.heart /> },
    { id: 'tier3', name: 'Smart watch', sub: 'Apple Watch, Pixel Watch', icon: <Icon.watch /> },
  ];
  const continueOn = () => { setTier(tier); onNext(); };
  return (
    <div className="onb-slide" style={{ justifyContent: 'space-between' }}>
      <div />
      <div style={{ width: '100%' }}>
        <h2 style={{ marginTop: 0 }}>What do you wear?</h2>
        <p>We use what you have. No pressure to buy anything.</p>
        <div style={{ display: 'grid', gap: 10, marginTop: 24, textAlign: 'left' }}>
          {tiers.map((t) => (
            <button key={t.id} onClick={() => setLocalTier(t.id)}
              style={{
                padding: 16, borderRadius: 16,
                border: tier === t.id ? '2px solid var(--sky-500)' : '1px solid var(--line)',
                background: tier === t.id ? '#F0F9FF' : '#fff',
                display: 'flex', alignItems: 'center', gap: 14,
              }} type="button">
              <div style={{ width: 40, height: 40, borderRadius: 12, background: 'var(--sky-50)', color: 'var(--sky-600)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {React.cloneElement(t.icon, { width: 22, height: 22 })}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--ink-800)' }}>{t.name}</div>
                <div style={{ fontSize: 11, color: 'var(--ink-500)' }}>{t.sub}</div>
              </div>
              {tier === t.id && <Icon.check width={18} height={18} style={{ color: 'var(--sky-600)' }} />}
            </button>
          ))}
        </div>
      </div>
      <div style={{ width: '100%' }}>
        <OnbProgress step={5} />
        <button className="btn-primary mint" onClick={continueOn}>Continue</button>
      </div>
    </div>
  );
}

function OnbParent({ onNext, parentAlarm, setParentAlarm }) {
  const [enabled, setEnabled] = useState(parentAlarm.enabled);
  const [contact, setContact] = useState(parentAlarm.contact || 'Mom');
  const [threshold, setThreshold] = useState(parentAlarm.threshold || 'SOS used or Calm Score below 35');
  const continueOn = () => {
    setParentAlarm((p) => ({ ...p, enabled, contact, threshold }));
    onNext();
  };
  return (
    <div className="onb-slide" style={{ justifyContent: 'space-between' }}>
      <div style={{ width: '100%' }}>
        <div style={{ width: 72, height: 72, borderRadius: 22, background: '#FFE4E6', color: '#BE123C', margin: '0 auto 18px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icon.siren width={34} height={34} />
        </div>
        <h2 style={{ marginTop: 0 }}>Parent alarm.</h2>
        <p>Choose who gets a safety ping if SOS gets serious. Diary content is never shared.</p>
        <button className={`alarm-toggle ${enabled ? 'selected' : ''}`} onClick={() => setEnabled((v) => !v)} type="button">
          <span>{enabled ? 'Parent alarm armed' : 'Parent alarm off'}</span>
          <strong>{enabled ? 'On' : 'Off'}</strong>
        </button>
        <div className="survey-block" style={{ marginTop: 16 }}>
          <div className="label">Guardian or trusted adult</div>
          <input className="text-input" value={contact} onChange={(e) => setContact(e.target.value)} />
        </div>
        <div className="survey-block">
          <div className="label">When to alert</div>
          <select className="text-input" value={threshold} onChange={(e) => setThreshold(e.target.value)}>
            <option>SOS used or Calm Score below 35</option>
            <option>Only when I tap Parent Alarm</option>
            <option>After 2 unresolved SOS sessions in a day</option>
          </select>
        </div>
      </div>
      <div style={{ width: '100%' }}>
        <OnbProgress step={6} />
        <button className="btn-primary mint" onClick={continueOn}>Save safety plan</button>
        <button className="btn-secondary" onClick={() => { setParentAlarm((p) => ({ ...p, enabled: false, contact, threshold })); onNext(); }} type="button">Skip for now</button>
      </div>
    </div>
  );
}

function OnbTrust({ onNext, state }) {
  return (
    <div className="onb-slide" style={{ justifyContent: 'space-between' }}>
      <div />
      <div style={{ width: '100%' }}>
        <div style={{ width: 72, height: 72, borderRadius: 20, background: '#EEF2FF', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto', color: 'var(--indigo-600)' }}>
          <Icon.shield width={32} height={32} />
        </div>
        <h2>Your turn to trust me.</h2>
        <p style={{ maxWidth: 280, margin: '12px auto 0' }}>Everything runs on your phone. No cloud, no account, nothing sold, ever. You can export or delete at any time.</p>
        <div style={{ textAlign: 'left', marginTop: 28, display: 'grid', gap: 10 }}>
          {[
            'Journaling stays on-device, encrypted',
            `${state.profile.conditions.length} health context note${state.profile.conditions.length === 1 ? '' : 's'} saved for safer suggestions`,
            state.parentAlarm.enabled ? `Parent alarm ready for ${state.parentAlarm.contact}` : 'Parent alarm skipped for now',
            'Trends and reminders can be paused from Settings',
          ].map((t, i) => (
            <div key={i} style={{ display: 'flex', gap: 12, alignItems: 'center', fontSize: 13, color: 'var(--ink-700)' }}>
              <div style={{ width: 20, height: 20, borderRadius: '50%', background: 'var(--sky-100)', color: 'var(--sky-700)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Icon.check width={12} height={12} />
              </div>
              {t}
            </div>
          ))}
        </div>
      </div>
      <div style={{ width: '100%' }}>
        <OnbProgress step={7} />
        <button className="btn-primary mint" onClick={onNext}>Enter Grounded</button>
      </div>
    </div>
  );
}

function HomeView({ state, onSOS, onTrends }) {
  const derivedMood = useMemo(() => {
    if (state.spikeActive) return 'anxious';
    if (state.streak >= 14) return 'proud';
    if (state.streak >= 7) return 'cozy';
    return 'calm';
  }, [state.streak, state.spikeActive]);

  const baseGreeting = state.spikeActive
    ? "Spike detected. I'm here with you. Want to open SOS?"
    : 'Calm baseline. Sleep was restful, worry down 12%.';
  const [moodOverride, setMoodOverride] = useState(null);
  const [greetingOverride, setGreetingOverride] = useState(null);
  const mood = moodOverride || derivedMood;
  const greeting = greetingOverride || baseGreeting;

  const handleTap = () => {
    setMoodOverride('happy');
    setGreetingOverride("Hehe, that tickles. You're doing great today.");
    setTimeout(() => {
      setMoodOverride(null);
      setGreetingOverride(null);
    }, 3500);
  };

  const calmScore = state.spikeActive ? 34 : 72;
  const calmDelta = state.spikeActive ? '-24 in 2 min' : '+4 since morning';

  return (
    <div className="ph-body fade-in" style={{ padding: '52px 20px 120px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', paddingTop: 8 }}>
        <div className="greeting">
          <h1>Hi, {state.profile.name || 'Maya'}.</h1>
          <div className="greeting-pills">
            <span className="pill sky"><Icon.flame width={12} height={12} /> {state.streak} days</span>
            <span className="pill amber">
              <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l4 6h6l-5 5 2 9-7-4-7 4 2-9-5-5h6z" /></svg>
              {state.sparks}
            </span>
            <span className="pill mint">Lvl {state.level}</span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <button className={`demo-pill ${state.demoSpike ? 'active' : ''}`} onClick={state.toggleDemoSpike} type="button">
            {state.demoSpike ? 'Clear demo' : 'Demo spike'}
          </button>
          <button
            onClick={() => state.setTier(state.tier === 'tier3' ? 'tier1' : 'tier3')}
            type="button"
            style={{ width: 40, height: 40, borderRadius: '50%', border: '1px solid var(--line)', background: '#fff', color: 'var(--ink-600)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            aria-label="Toggle device tier"
          >
            {state.tier === 'tier3' ? <Icon.watch width={18} height={18} style={{ color: 'var(--sky-500)' }} /> : <Icon.phone width={18} height={18} />}
          </button>
        </div>
      </div>

      <div className={`orb-hero ${state.spikeActive ? 'spike' : ''}`}>
        <div className="ring" />
        <Orb
          size={180}
          mood={mood}
          theme={state.wardrobe.theme}
          hat={state.wardrobe.hat}
          accessory={state.wardrobe.accessory}
          pattern={state.wardrobe.pattern}
          aura={state.wardrobe.aura}
          level={state.level}
          onTap={handleTap}
        />
      </div>
      <div style={{ textAlign: 'center', fontSize: 13, color: 'var(--ink-600)', margin: '0 12px 20px', minHeight: 40, lineHeight: 1.5, fontWeight: 500 }}>
        {greeting}
      </div>

      {state.spikeActive && (
        <div className="spike-banner">
          <div className="spike-left">
            <span className="label">Spike detected</span>
            <strong>Want to activate SOS?</strong>
            <small>We can do a 90-second reset together.</small>
          </div>
          <button className="spike-cta" onClick={onSOS} type="button">Open SOS</button>
        </div>
      )}

      <div className="calm-meter">
        <div className="top">
          <span>Calm Score</span>
          <span className="conf">● {state.tier === 'tier3' ? 'High confidence' : 'Low confidence'}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
          <div className="big">{calmScore}<span style={{ fontSize: 14, color: 'var(--ink-400)', fontWeight: 500 }}>/100</span></div>
          <div style={{ fontSize: 11, color: 'var(--ink-500)' }}>{calmDelta}</div>
        </div>
        <div className="bar"><i style={{ width: `${calmScore}%` }} /></div>
      </div>

      <button className="notification-strip" onClick={onTrends} type="button">
        <div>
          <span className="label">Notifications</span>
          <strong>{state.notifications[0]?.title || 'Quiet reminders ready'}</strong>
          <small>{state.notifications[0]?.body || 'Breathing nudges, parent alarm, and trend summaries are on.'}</small>
        </div>
        <Icon.bell width={20} height={20} />
      </button>

      <div style={{ marginTop: 16 }}>
        <button className="sos-cta" onClick={onSOS} type="button">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 40, height: 40, borderRadius: 14, background: '#fff', color: 'var(--indigo-600)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Icon.shield width={20} height={20} />
            </div>
            <div style={{ textAlign: 'left' }}>
              <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--ink-800)' }}>Need a moment?</div>
              <div style={{ fontSize: 11, color: 'var(--ink-500)' }}>Grounding SOS - under 3 minutes</div>
            </div>
          </div>
          <Icon.chevronR width={18} height={18} style={{ color: 'var(--ink-400)' }} />
        </button>
      </div>

      <div className="label" style={{ marginTop: 24, marginBottom: 10, paddingLeft: 4 }}>
        Signals - {state.tier === 'tier3' ? 'Watch + Phone' : 'Phone only'}
      </div>
      <div style={{ display: 'grid', gap: 10 }}>
        {state.tier === 'tier3' && (
          <div className="card signal-card">
            <div className="signal-icon" style={{ background: '#FEE2E2', color: 'var(--rose-500)' }}>
              <Icon.heart width={20} height={20} />
            </div>
            <div className="signal-main">
              <div className="row"><span className="name">Resting HR</span><span className="val" style={{ color: 'var(--rose-500)' }}>62 bpm</span></div>
              <div className="sub">Watch - stable baseline</div>
            </div>
          </div>
        )}
        <div className="card signal-card">
          <div className="signal-icon" style={{ background: '#DBEAFE', color: 'var(--sky-600)' }}>
            <Icon.moon width={20} height={20} />
          </div>
          <div className="signal-main">
            <div className="row"><span className="name">Sleep</span><span className="val" style={{ color: 'var(--sky-600)' }}>7h 15m</span></div>
            <div className="sub">{state.tier === 'tier3' ? 'Deep sleep +20m - Groundy slept well too' : 'Phone usage proxy'}</div>
          </div>
        </div>
        <button className="card signal-card" onClick={onTrends} type="button" style={{ cursor: 'pointer', textAlign: 'left', width: '100%', border: '1px solid var(--line)' }}>
          <div className="signal-icon" style={{ background: '#ECFDF5', color: '#059669' }}>
            <Icon.chart width={20} height={20} />
          </div>
          <div className="signal-main">
            <div className="row"><span className="name">Trends collected</span><span className="val" style={{ color: '#059669', fontSize: 11 }}>{state.trendLog.length} days</span></div>
            <div className="sub">Sleep, anxiety, coping wins, and parent alarm history</div>
          </div>
        </button>
        <button className="card signal-card" onClick={state.toggleDemoSpike} type="button" style={{ cursor: 'pointer', textAlign: 'left', width: '100%', border: '1px solid var(--line)' }}>
          <div className="signal-icon" style={{ background: '#FFF1F2', color: '#F43F5E' }}>
            <Icon.zap width={20} height={20} />
          </div>
          <div className="signal-main">
            <div className="row"><span className="name">Demo: stress spike</span><span className="val" style={{ color: '#F43F5E', fontSize: 11 }}>{state.demoSpike ? 'On' : 'Off'}</span></div>
            <div className="sub">Changes the whole screen and prompts SOS</div>
          </div>
        </button>
      </div>
    </div>
  );
}

function CoachView({ state }) {
  const [messages, setMessages] = useState([
    { role: 'memory', text: 'Context synced - 3 recent entries, 1 SOS recovery' },
    { role: 'ai', text: "Hi Maya. I noticed you got through yesterday's spike with the Focus Dots - that's the second Tuesday in a row that worked. How are you holding up today?" },
  ]);
  const [input, setInput] = useState('');
  const [mood, setMood] = useState('calm');
  const [pet, setPet] = useState(false);
  const [thinking, setThinking] = useState(false);
  const endRef = useRef(null);

  const petTap = () => {
    setPet(true);
    setMood('happy');
    setTimeout(() => setPet(false), 650);
  };

  const send = async () => {
    const t = input.trim();
    if (!t || thinking) return;
    setMessages((prev) => [...prev, { role: 'me', text: t }]);
    setInput('');
    setMood('listening');
    setPet(true);
    setThinking(true);
    setTimeout(() => setPet(false), 650);

    const diary = (state.entries || []).slice(0, 3).map((e) => `- ${e.summary}`).join('\n');
    const system = `You are Groundy, a calm supportive coach inside a private mental health PWA.\nRules:\n- Be brief and kind.\n- Don’t diagnose.\n- Suggest breathing first if stress is spiking.\n- Offer 1-3 next actions.\n`;
    const user = `Recent diary snippets:\n${diary || '(none)'}\n\nUser message:\n${t}`;

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          mode: 'micro',
          messages: [
            { role: 'system', content: system },
            { role: 'user', content: user },
          ],
        }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.content) throw new Error(json?.error || 'AI unavailable');
      setMessages((prev) => [...prev, { role: 'ai', text: json.content }]);
      setMood('happy');
    } catch {
      setMessages((prev) => [...prev, { role: 'ai', text: "I’m offline right now. Want a 90-second grounding, or to write one sentence about what feels loud?" }]);
      setMood('calm');
    } finally {
      setThinking(false);
    }
  };

  useEffect(() => {
    if (!endRef.current) return;
    endRef.current.scrollTop = endRef.current.scrollHeight;
  }, [messages]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div className="coach-head">
        <div className={`coach-orb ${pet ? 'pet' : ''}`}>
          <Orb
            size={40}
            mood={mood}
            float={false}
            theme={state.wardrobe.theme}
            hat={state.wardrobe.hat}
            accessory={state.wardrobe.accessory}
            pattern={state.wardrobe.pattern}
            aura={state.wardrobe.aura}
            level={state.level}
            onTap={petTap}
          />
        </div>
        <div>
          <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--ink-800)' }}>Groundy</div>
          <div style={{ fontSize: 10, color: 'var(--sky-600)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.12em' }}>On-device AI</div>
        </div>
      </div>
      <div ref={endRef} style={{ flex: 1, overflowY: 'auto', padding: '20px 20px 140px', display: 'flex', flexDirection: 'column' }}>
        {messages.map((m, i) => <div key={i} className={`bubble ${m.role}`}>{m.text}</div>)}
      </div>
      <div style={{ position: 'fixed', left: '50%', transform: 'translateX(-50%)', bottom: 88, width: '100%', maxWidth: 480, padding: '12px 18px', background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(12px)', borderTop: '1px solid var(--line)' }}>
        <div style={{ position: 'relative' }}>
          <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && send()}
            placeholder="Write privately to Groundy..."
            style={{ width: '100%', padding: '12px 44px 12px 16px', borderRadius: 999, border: '1px solid var(--line)', background: 'var(--ink-50)', fontSize: 13, outline: 'none' }} />
          <button onClick={send} style={{ position: 'absolute', right: 4, top: 4, width: 32, height: 32, borderRadius: '50%', background: 'var(--sky-500)', color: '#fff', border: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }} type="button">
            <Icon.send width={14} height={14} />
          </button>
        </div>
      </div>
    </div>
  );
}

function DiaryView({ state, onNewVoice }) {
  const [text, setText] = useState('');

  const sendText = () => {
    const t = text.trim();
    if (!t) return;
    const now = new Date();
    const entry = {
      id: Date.now(),
      type: 'audio',
      title: 'Text note',
      time: now.toLocaleString([], { weekday: 'short', hour: 'numeric', minute: '2-digit' }),
      duration: null,
      summary: t,
      tags: ['#note'],
    };
    state.setEntries?.((prev) => [entry, ...(prev || [])]);
    postApi('/api/diary/entry', entry);
    setText('');
    state.setSparks?.((s) => s + 40);
    state.notify?.('Journal saved', 'Saved locally. +40 gems.', 'trend');
  };

  return (
    <div className="ph-body fade-in" style={{ padding: '52px 20px 120px' }}>
      <h1 style={{ fontSize: 26, fontWeight: 700, color: 'var(--ink-800)', margin: '8px 0 4px', letterSpacing: '-0.01em' }}>Private Diary</h1>
      <p style={{ fontSize: 12, color: 'var(--ink-500)', margin: '0 0 20px' }}>
        <Icon.lock width={11} height={11} style={{ display: 'inline', verticalAlign: '-1px', marginRight: 4 }} />
        Encrypted - on-device only
      </p>

      <div className="diary-input">
        <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="How was your day? (processed locally)" />
        <div className="bar">
          <button onClick={onNewVoice} type="button" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'var(--ink-50)', color: 'var(--ink-700)', padding: '8px 14px', borderRadius: 999, fontSize: 12, fontWeight: 600, border: 0 }}>
            <Icon.mic width={14} height={14} /> Voice note
          </button>
          <button onClick={sendText} type="button" style={{ background: 'var(--sky-500)', color: '#fff', width: 36, height: 36, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', border: 0 }}>
            <Icon.send width={14} height={14} />
          </button>
        </div>
      </div>

      <div className="label" style={{ margin: '24px 0 12px', paddingLeft: 4 }}>Recent memories - AI sorted</div>

      {(state.entries || []).map((e) => (
        <div key={e.id} className="entry-card">
          <div className="entry-head">
            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <div className="entry-avatar" style={{ background: e.type === 'system' ? '#EEF2FF' : '#F0F9FF', color: e.type === 'system' ? 'var(--indigo-600)' : 'var(--sky-600)' }}>
                {e.type === 'system' ? <Icon.zap width={14} height={14} /> : <Icon.mic width={14} height={14} />}
              </div>
              <div>
                <div className="entry-title">{e.title}</div>
                <div className="entry-time">{e.time}</div>
              </div>
            </div>
            {e.duration && <span style={{ background: 'var(--ink-50)', color: 'var(--ink-500)', fontSize: 10, fontWeight: 700, padding: '4px 8px', borderRadius: 8 }}>{e.duration}</span>}
          </div>
          <div className={`summary-box ${e.type === 'system' ? 'indigo' : 'sky'}`}>
            <Icon.zap width={11} height={11} style={{ display: 'inline', verticalAlign: '-1px', marginRight: 4 }} />
            <b>Summary:</b> {e.summary}
          </div>
          <div className="entry-tags">{(e.tags || []).map((t, i) => <span key={i} className="entry-tag">{t}</span>)}</div>
        </div>
      ))}
    </div>
  );
}

function VoiceView({ onDone }) {
  const [elapsed, setElapsed] = useState(0);
  const bars = useMemo(() => {
    const frac = (x) => x - Math.floor(x);
    return Array.from({ length: 24 }).map((_, i) => ({
      h: frac(Math.sin((i + 1) * 12.9898) * 43758.5453),
      o: frac(Math.sin((i + 1) * 78.233) * 12345.678),
    }));
  }, []);
  useEffect(() => { const id = setInterval(() => setElapsed((e) => e + 1), 1000); return () => clearInterval(id); }, []);
  return (
    <div className="ph-body fade-in" style={{ padding: '60px 24px 0', display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%' }}>
      <div className="label">Recording - on-device</div>
      <div style={{ position: 'relative', margin: '60px 0 40px' }}>
        <div style={{ position: 'absolute', inset: -40, borderRadius: '50%', background: 'radial-gradient(circle, rgba(244,63,94,0.15), transparent 70%)', animation: 'pulseRing 2s ease-out infinite' }} />
        <div style={{ width: 120, height: 120, borderRadius: '50%', background: 'linear-gradient(135deg, #F43F5E, #BE123C)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', boxShadow: '0 20px 40px rgba(244,63,94,0.3)' }}>
          <Icon.mic width={44} height={44} />
        </div>
      </div>
      <div style={{ fontFamily: 'var(--mono)', fontSize: 36, fontWeight: 600, color: 'var(--ink-800)', letterSpacing: '0.02em' }}>
        0:{String(elapsed).padStart(2, '0')}
      </div>
      <div style={{ display: 'flex', gap: 4, margin: '24px 0', height: 40, alignItems: 'center' }}>
        {bars.map((b, i) => (
          <div key={i} style={{ width: 3, height: `${20 + Math.sin(i + elapsed) * 15 + b.h * 10}px`, background: 'var(--rose-500)', borderRadius: 2, opacity: 0.6 + b.o * 0.4 }} />
        ))}
      </div>
      <p style={{ fontSize: 13, color: 'var(--ink-500)', textAlign: 'center', maxWidth: 280 }}>Speak freely. I'll transcribe and summarize when you're done - privately.</p>
      <div style={{ flex: 1 }} />
      <button className="btn-primary" onClick={onDone} style={{ marginBottom: 20 }} type="button">Done</button>
    </div>
  );
}

function CheckInView({ onComplete }) {
  const [mood, setMood] = useState(2);
  const [anxiety, setAnxiety] = useState(4);
  const [energy, setEnergy] = useState(6);
  const [sleep, setSleep] = useState(7);
  const emojis = ['😭', '😟', '😐', '🙂', '😁'];
  return (
    <div className="ph-body fade-in" style={{ padding: '52px 20px 120px' }}>
      <div style={{ textAlign: 'center', marginTop: 8 }}>
        <h1 style={{ fontSize: 26, fontWeight: 700, color: 'var(--ink-800)', margin: '0 0 4px', letterSpacing: '-0.01em' }}>How are you?</h1>
        <p style={{ fontSize: 12, color: 'var(--ink-500)', margin: 0 }}>Takes 30 seconds - +50 Gems</p>
      </div>

      <div className="card" style={{ marginTop: 24, padding: 18 }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--ink-700)', marginBottom: 14 }}>Overall mood</div>
        <div className="mood-row">
          {emojis.map((e, i) => (
            <button key={i} className={`mood-btn ${mood === i ? 'selected' : ''}`} onClick={() => setMood(i)} type="button">{e}</button>
          ))}
        </div>
      </div>

      <div className="slider-card" style={{ marginTop: 12 }}>
        <div className="slider-label"><span>Anxiety</span><span className="n" style={{ color: 'var(--indigo-500)' }}>{anxiety}/10</span></div>
        <input type="range" min="1" max="10" value={anxiety} onChange={(e) => setAnxiety(+e.target.value)} className="indigo" />
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: 'var(--ink-400)', marginTop: 8, fontWeight: 600 }}>
          <span>Calm</span><span>Panic</span>
        </div>
      </div>

      <div className="slider-card" style={{ marginTop: 12 }}>
        <div className="slider-label"><span>Energy</span><span className="n" style={{ color: 'var(--sky-500)' }}>{energy}/10</span></div>
        <input type="range" min="1" max="10" value={energy} onChange={(e) => setEnergy(+e.target.value)} />
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: 'var(--ink-400)', marginTop: 8, fontWeight: 600 }}>
          <span>Exhausted</span><span>Wired</span>
        </div>
      </div>

      <div className="slider-card" style={{ marginTop: 12 }}>
        <div className="slider-label"><span>Sleep quality</span><span className="n" style={{ color: 'var(--sky-500)' }}>{sleep}/10</span></div>
        <input type="range" min="1" max="10" value={sleep} onChange={(e) => setSleep(+e.target.value)} />
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: 'var(--ink-400)', marginTop: 8, fontWeight: 600 }}>
          <span>Awful</span><span>Restful</span>
        </div>
      </div>

      <button className="btn-primary" style={{ marginTop: 20, marginBottom: 20 }} onClick={onComplete} type="button">
        <Icon.check width={16} height={16} style={{ display: 'inline', verticalAlign: '-3px', marginRight: 8 }} />
        Save & earn 50 Gems
      </button>
    </div>
  );
}

function JourneyView({ state, onCustomize, onSettings, justEarned }) {
  const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  const activeDays = [true, true, true, true, false, false, false];
  const progress = Math.min(100, ((state.streak % 3) / 3) * 100 + 33);
  return (
    <div className="ph-body fade-in" style={{ padding: '52px 20px 120px' }}>
      <div style={{ textAlign: 'center', position: 'relative', marginTop: 8 }}>
        {justEarned && (
          <div style={{ position: 'absolute', top: -12, left: '50%', transform: 'translateX(-50%)', background: '#FEF3C7', color: '#92400E', padding: '4px 12px', borderRadius: 999, fontSize: 11, fontWeight: 700, border: '1px solid #FCD34D', display: 'flex', alignItems: 'center', gap: 4 }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l4 6h6l-5 5 2 9-7-4-7 4 2-9-5-5h6z" /></svg>
            +50 gems
          </div>
        )}
        <h1 style={{ fontSize: 26, fontWeight: 800, color: 'var(--ink-800)', margin: 0, letterSpacing: '-0.02em' }}>Your Journey</h1>
        <p style={{ fontSize: 12, color: 'var(--ink-500)', margin: '2px 0 20px' }}>Every action makes Groundy a little stronger.</p>
      </div>

      <div style={{
        background: 'linear-gradient(140deg, #FFFBEB 0%, #FEF3C7 55%, #FDE68A 100%)',
        border: '1px solid #FCD34D',
        borderRadius: 28,
        padding: 20,
        position: 'relative',
        overflow: 'hidden',
      }}>
        <div style={{ position: 'absolute', top: -20, right: -20, width: 120, height: 120, borderRadius: '50%', background: 'rgba(251,191,36,0.15)' }} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, position: 'relative' }}>
          <div style={{ position: 'relative' }}>
            <Orb size={78} mood="proud" theme={state.wardrobe.theme} hat={state.wardrobe.hat} accessory={state.wardrobe.accessory} pattern={state.wardrobe.pattern} aura={state.wardrobe.aura} level={state.level} float={false} />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 10, fontWeight: 800, color: '#92400E', letterSpacing: '0.14em', textTransform: 'uppercase' }}>Level {state.level}</div>
            <div style={{ fontSize: 28, fontWeight: 800, color: '#78350F', letterSpacing: '-0.02em', display: 'flex', alignItems: 'center', gap: 6, lineHeight: 1.1, marginTop: 2 }}>
              {state.sparks}
              <svg width="20" height="20" viewBox="0 0 24 24" fill="#F59E0B"><path d="M12 2l4 6h6l-5 5 2 9-7-4-7 4 2-9-5-5h6z" /></svg>
            </div>
            <div style={{ fontSize: 11, color: '#92400E', marginTop: 2 }}>Gems earned</div>
          </div>
        </div>
        <div style={{ marginTop: 14, position: 'relative' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, fontWeight: 700, color: '#92400E', marginBottom: 6 }}>
            <span>Progress to Level {state.level + 1}</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <div style={{ height: 8, background: 'rgba(120,53,15,0.12)', borderRadius: 999, overflow: 'hidden' }}>
            <div style={{ width: `${progress}%`, height: '100%', background: 'linear-gradient(90deg, #F59E0B, #FBBF24)', borderRadius: 999, boxShadow: '0 0 8px rgba(251,191,36,0.5)' }} />
          </div>
        </div>
      </div>

      <div className="streak-card" style={{ marginTop: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--ink-800)' }}>Weekly streak</div>
            <div style={{ fontSize: 11, color: 'var(--ink-500)', marginTop: 2 }}>Don't break the chain 🌱</div>
          </div>
          <span className="pill sky"><Icon.flame width={12} height={12} /> {state.streak}</span>
        </div>
        <div className="streak-dots">
          {days.map((d, i) => (
            <div key={i} className="streak-day">
              <div className={`streak-dot ${activeDays[i] ? 'done' : 'pending'}`}>
                {activeDays[i] ? <Icon.check width={14} height={14} /> : d}
              </div>
              <span className="label" style={{ color: activeDays[i] ? 'var(--sky-600)' : 'var(--ink-300)' }}>{d}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="label" style={{ margin: '24px 0 10px', paddingLeft: 4 }}>Today's quests</div>
      <div style={{ display: 'grid', gap: 8 }}>
        <div className="quest">
          <div className="quest-icon" style={{ background: '#D1FAE5', color: '#065F46' }}><Icon.check width={18} height={18} /></div>
          <div className="quest-body"><div className="qt">Morning check-in</div><div className="qs">Completed - 9:04am</div></div>
          <span className="quest-reward done">+50</span>
        </div>
        <div className="quest">
          <div className="quest-icon" style={{ background: '#FEF3C7', color: '#92400E' }}><Icon.wind width={18} height={18} /></div>
          <div className="quest-body"><div className="qt">5-minute breathing</div><div className="qs">Before bed</div></div>
          <span className="quest-reward">+25</span>
        </div>
        <div className="quest">
          <div className="quest-icon" style={{ background: '#EEF2FF', color: 'var(--indigo-600)' }}><Icon.book width={18} height={18} /></div>
          <div className="quest-body"><div className="qt">Journal one feeling</div><div className="qs">Any length</div></div>
          <span className="quest-reward">+40</span>
        </div>
      </div>

      <div className="label" style={{ margin: '24px 0 10px', paddingLeft: 4 }}>Groundy</div>
      <button onClick={onCustomize} type="button" style={{ width: '100%', padding: 14, background: 'linear-gradient(135deg, #ECFDF5, #FFFBF4)', border: '1px solid #A7F3D0', borderRadius: 20, display: 'flex', alignItems: 'center', gap: 12, textAlign: 'left' }}>
        <Orb size={50} theme={state.wardrobe.theme} hat={state.wardrobe.hat} accessory={state.wardrobe.accessory} pattern={state.wardrobe.pattern} aura={state.wardrobe.aura} level={state.level} float={false} />
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 14, fontWeight: 800, color: 'var(--ink-800)' }}>Open closet</div>
          <div style={{ fontSize: 11, color: '#065F46', marginTop: 2 }}>Themes, hats, gear, patterns, and auras</div>
        </div>
        <div style={{ padding: '4px 10px', background: '#10B981', color: '#fff', borderRadius: 999, fontSize: 10, fontWeight: 800, letterSpacing: '0.04em' }}>NEW</div>
      </button>

      <button onClick={onSettings} type="button" style={{ width: '100%', padding: 14, background: '#fff', border: '1px solid var(--line)', borderRadius: 20, display: 'flex', alignItems: 'center', gap: 12, textAlign: 'left', marginTop: 8 }}>
        <div style={{ width: 44, height: 44, borderRadius: 14, background: 'var(--ink-50)', color: 'var(--ink-600)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icon.settings width={20} height={20} />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--ink-800)' }}>Settings & safety</div>
          <div style={{ fontSize: 11, color: 'var(--ink-500)' }}>Privacy, trusted contacts, device</div>
        </div>
        <Icon.chevronR width={16} height={16} style={{ color: 'var(--ink-400)' }} />
      </button>
    </div>
  );
}

function CustomizeView({ onBack, state }) {
  const [theme, setTheme] = useState(state.wardrobe.theme);
  const [hat, setHat] = useState(state.wardrobe.hat);
  const [accessory, setAccessory] = useState(state.wardrobe.accessory);
  const [pattern, setPattern] = useState(state.wardrobe.pattern || 'none');
  const [aura, setAura] = useState(state.wardrobe.aura || 'soft');
  const [previewMood, setPreviewMood] = useState('happy');
  const [tab, setTab] = useState('themes');
  const [justBought, setJustBought] = useState(null);

  const level = state.level;
  const themes = [
    { id: 'mint', name: 'Fresh Mint', price: 0, minLvl: 1 },
    { id: 'peach', name: 'Soft Peach', price: 200, minLvl: 1 },
    { id: 'sky', name: 'Sky', price: 350, minLvl: 2 },
    { id: 'lavender', name: 'Lavender', price: 500, minLvl: 3 },
    { id: 'amber', name: 'Golden Hour', price: 700, minLvl: 4 },
    { id: 'moss', name: 'Forest Moss', price: 1000, minLvl: 5 },
    { id: 'rose', name: 'Rose Cloud', price: 650, minLvl: 4 },
    { id: 'cloud', name: 'Soft Cloud', price: 800, minLvl: 5 },
  ];
  const hats = [
    { id: null, name: 'No hat', price: 0, minLvl: 1 },
    { id: 'flower', name: 'Flower crown', price: 250, minLvl: 2 },
    { id: 'beanie', name: 'Cozy beanie', price: 400, minLvl: 3 },
    { id: 'leaf', name: 'Tiny leaf', price: 300, minLvl: 2 },
    { id: 'cap', name: 'Blue cap', price: 550, minLvl: 4 },
    { id: 'halo', name: 'Golden halo', price: 900, minLvl: 5 },
    { id: 'crown', name: 'Royal crown', price: 1200, minLvl: 6 },
  ];
  const accs = [
    { id: null, name: 'Nothing', price: 0, minLvl: 1 },
    { id: 'scarf', name: 'Red scarf', price: 300, minLvl: 2 },
    { id: 'bowtie', name: 'Bowtie', price: 450, minLvl: 3 },
    { id: 'headphones', name: 'Headphones', price: 800, minLvl: 4 },
    { id: 'glasses', name: 'Round glasses', price: 650, minLvl: 4 },
    { id: 'blanket', name: 'Weighted blanket', price: 950, minLvl: 5 },
  ];
  const patterns = [
    { id: 'none', name: 'Plain', price: 0, minLvl: 1 },
    { id: 'freckles', name: 'Freckles', price: 180, minLvl: 1 },
    { id: 'stripes', name: 'Soft stripes', price: 320, minLvl: 2 },
    { id: 'stars', name: 'Star bits', price: 520, minLvl: 3 },
    { id: 'hearts', name: 'Tiny hearts', price: 640, minLvl: 4 },
    { id: 'waves', name: 'Wave lines', price: 760, minLvl: 5 },
  ];
  const auras = [
    { id: 'soft', name: 'Soft glow', price: 0, minLvl: 1 },
    { id: 'spark', name: 'Spark halo', price: 420, minLvl: 2 },
    { id: 'rain', name: 'Rain hush', price: 520, minLvl: 3 },
    { id: 'sunrise', name: 'Sunrise', price: 700, minLvl: 4 },
  ];

  const items = { themes, hats, accs, patterns, auras }[tab];
  const selected = { themes: theme, hats: hat, accs: accessory, patterns: pattern, auras: aura }[tab];
  const setSelected = { themes: setTheme, hats: setHat, accs: setAccessory, patterns: setPattern, auras: setAura }[tab];
  const ownedSet = state.wardrobe.owned[tab] || [];

  const tryBuy = (item) => {
    const owned = ownedSet.includes(item.id ?? 'none');
    const unlocked = level >= item.minLvl;
    if (!unlocked) return;
    if (owned) { setSelected(item.id); state.setWardrobeField(tab, item.id); return; }
    if (state.sparks < item.price) return;
    state.setSparks((s) => s - item.price);
    state.addOwned(tab, item.id ?? 'none');
    setSelected(item.id);
    state.setWardrobeField(tab, item.id);
    setJustBought(item.id ?? 'none');
    setTimeout(() => setJustBought(null), 1800);
  };

  return (
    <div className="ph-body fade-in" style={{ padding: '52px 20px 120px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 8 }}>
        <button onClick={onBack} type="button" style={{ width: 36, height: 36, borderRadius: '50%', background: '#fff', border: '1px solid var(--line)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icon.chevronL width={18} height={18} />
        </button>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800, margin: 0, letterSpacing: '-0.02em' }}>Groundy Closet</h1>
          <div style={{ fontSize: 11, color: 'var(--ink-500)', marginTop: 2 }}>Level {level} - unlocks at every level-up</div>
        </div>
        <span className="pill amber" style={{ marginLeft: 'auto' }}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l4 6h6l-5 5 2 9-7-4-7 4 2-9-5-5h6z" /></svg>
          {state.sparks}
        </span>
      </div>

      <div className="customize-stage">
        <div className="bg-ring ring-3" />
        <div className="bg-ring ring-2" />
        <div className="bg-ring ring-1" />
        <Orb size={170} mood={previewMood} theme={theme} hat={hat} accessory={accessory} pattern={pattern} aura={aura} level={level} float={false} />
      </div>

      <div className="avatar-mood-row">
        {['happy', 'calm', 'sleepy', 'anxious', 'proud', 'cozy'].map((m) => (
          <button key={m} className={previewMood === m ? 'active' : ''} onClick={() => setPreviewMood(m)} type="button">{m}</button>
        ))}
      </div>

      <div className="wardrobe-tabs">
        {[['themes', 'Themes'], ['hats', 'Hats'], ['accs', 'Gear'], ['patterns', 'Pattern'], ['auras', 'Aura']].map(([id, label]) => (
          <button key={id} onClick={() => setTab(id)} className={tab === id ? 'active' : ''} type="button">{label}</button>
        ))}
      </div>

      <div className="wardrobe-grid">
        {items.map((i) => {
          const owned = ownedSet.includes(i.id ?? 'none');
          const unlocked = level >= i.minLvl;
          const isActive = selected === i.id;
          const canAfford = state.sparks >= i.price;
          return (
            <button
              key={String(i.id)}
              onClick={() => tryBuy(i)}
              className={`ward-item ${!unlocked ? 'locked' : ''}`}
              type="button"
              style={{
                borderColor: isActive ? '#34D399' : 'var(--line)',
                borderWidth: isActive ? 2 : 1,
                position: 'relative',
                opacity: (!unlocked || (!owned && !canAfford)) ? 0.7 : 1,
              }}
            >
              {isActive && (
                <div style={{ position: 'absolute', top: 6, left: 6, width: 18, height: 18, borderRadius: '50%', background: '#10B981', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2 }}>
                  <Icon.check width={10} height={10} />
                </div>
              )}
              {justBought === (i.id ?? 'none') && (
                <div style={{ position: 'absolute', top: -8, right: -8, padding: '3px 8px', background: '#FEF3C7', color: '#92400E', borderRadius: 999, fontSize: 9, fontWeight: 800, border: '1px solid #FCD34D', zIndex: 3 }}>NEW</div>
              )}
              <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
                {tab === 'themes' && <Orb size={60} theme={i.id} hat={hat} accessory={accessory} pattern={pattern} aura={aura} float={false} />}
                {tab === 'hats' && <Orb size={60} theme={theme} hat={i.id} accessory={accessory} pattern={pattern} aura={aura} float={false} />}
                {tab === 'accs' && <Orb size={60} theme={theme} hat={hat} accessory={i.id} pattern={pattern} aura={aura} float={false} />}
                {tab === 'patterns' && <Orb size={60} theme={theme} hat={hat} accessory={accessory} pattern={i.id} aura={aura} float={false} />}
                {tab === 'auras' && <Orb size={60} theme={theme} hat={hat} accessory={accessory} pattern={pattern} aura={i.id} float={false} />}
                {!unlocked && (
                  <div style={{ position: 'absolute', inset: 0, background: 'rgba(255,251,244,0.78)', borderRadius: 14, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
                    <div style={{ width: 24, height: 24, borderRadius: '50%', background: '#fff', border: '1px solid var(--line)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--ink-500)' }}>
                      <Icon.lock width={11} height={11} />
                    </div>
                    <div style={{ fontSize: 9, fontWeight: 800, color: 'var(--ink-600)', letterSpacing: '0.04em' }}>LVL {i.minLvl}</div>
                  </div>
                )}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center', marginTop: 4 }}>
                <span className="ward-name">{i.name}</span>
                <span className="ward-price" style={{ color: owned ? '#10B981' : !unlocked ? 'var(--ink-400)' : !canAfford ? 'var(--ink-400)' : '#B45309' }}>
                  {owned ? '✓ owned' : `${i.price} ♦`}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      <div style={{ marginTop: 18, padding: 14, background: 'linear-gradient(135deg, #FFFBEB, #FEF3C7)', border: '1px solid #FDE68A', borderRadius: 18, display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{ width: 36, height: 36, borderRadius: 12, background: '#FBBF24', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l4 6h6l-5 5 2 9-7-4-7 4 2-9-5-5h6z" /></svg>
        </div>
        <div style={{ flex: 1, fontSize: 12, color: '#78350F', lineHeight: 1.4 }}>
          <b style={{ fontSize: 12.5 }}>How to earn gems</b><br />
          Daily check-in +50 - Journal entry +40 - Streak day +25 - SOS recovery +30
        </div>
      </div>
    </div>
  );
}

function SettingsView({ onBack, state }) {
  const rows = [
    { g: 'Consent', items: [
      ['Personal trends', state.consent.trends ? 'On' : 'Off'],
      ['Notifications', state.consent.notifications ? 'On' : 'Off'],
      ['Health context', `${state.profile.conditions.length} notes`],
      ['Parent alarm setup', state.parentAlarm.enabled ? 'Armed' : 'Off'],
    ] },
    { g: 'Privacy', items: [
      ['Biometric lock', 'On'],
      ['On-device processing only', 'On'],
      ['Export my data', '->'],
      ['Delete everything', '->'],
    ] },
    { g: 'Safety', items: [
      ['Trusted contact', state.parentAlarm.contact || 'Mom'],
      ['Crisis escalation', '988 (US)'],
      ['Parent alarm', state.parentAlarm.enabled ? state.parentAlarm.threshold : 'Off'],
    ] },
  ];
  return (
    <div className="ph-body fade-in" style={{ padding: '52px 20px 120px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 8, marginBottom: 20 }}>
        <button onClick={onBack} type="button" style={{ width: 36, height: 36, borderRadius: '50%', background: '#fff', border: '1px solid var(--line)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icon.chevronL width={18} height={18} />
        </button>
        <h1 style={{ fontSize: 22, fontWeight: 700, margin: 0 }}>Settings & safety</h1>
      </div>
      {rows.map((g, gi) => (
        <div key={gi} style={{ marginBottom: 18 }}>
          <div className="label" style={{ marginBottom: 8, paddingLeft: 4 }}>{g.g}</div>
          <div style={{ background: '#fff', border: '1px solid var(--line)', borderRadius: 16, overflow: 'hidden' }}>
            {g.items.map(([k, v], i) => (
              <div key={i} style={{ padding: '14px 16px', display: 'flex', justifyContent: 'space-between', borderBottom: i < g.items.length - 1 ? '1px solid var(--line)' : 'none', fontSize: 13 }}>
                <span style={{ color: 'var(--ink-700)' }}>{k}</span>
                <span style={{ color: 'var(--ink-500)', fontFamily: 'var(--mono)', fontSize: 12 }}>{v}</span>
              </div>
            ))}
          </div>
        </div>
      ))}
      <button onClick={() => state.notify('Reminder sent', 'A gentle breathing reminder was sent from Settings.', 'notification')} type="button" style={{ width: '100%', padding: 14, background: 'linear-gradient(135deg, #ECFDF5, #F0F9FF)', border: '1px solid #A7F3D0', borderRadius: 18, color: '#065F46', fontSize: 13, fontWeight: 800 }}>
        Send test notification
      </button>
    </div>
  );
}

function TrendSparkline({ data, field, color, max = 100 }) {
  const points = data.map((d, i) => {
    const x = 12 + i * (276 / Math.max(1, data.length - 1));
    const y = 72 - (d[field] / max) * 56;
    return `${x},${y}`;
  }).join(' ');
  return (
    <svg viewBox="0 0 300 84" className="trend-chart">
      <path d="M 12 72 H 288" stroke="rgba(15,23,42,0.08)" strokeWidth="1" />
      <polyline points={points} fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      {data.map((d, i) => {
        const x = 12 + i * (276 / Math.max(1, data.length - 1));
        const y = 72 - (d[field] / max) * 56;
        return <circle key={i} cx={x} cy={y} r="3.5" fill="#fff" stroke={color} strokeWidth="2" />;
      })}
    </svg>
  );
}

function TrendsView({ state, onBack }) {
  const latest = state.trendLog[state.trendLog.length - 1];
  const conditionLabels = {
    asthma: 'Breathing limits',
    heart: 'Heart / BP notes',
    panic: 'Panic or fainting',
    sensory: 'Sensory sensitivity',
    meds: 'Medication may affect HR',
    none: 'No notes saved',
  };
  return (
    <div className="ph-body fade-in" style={{ padding: '52px 20px 120px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 8, marginBottom: 18 }}>
        <button onClick={onBack} type="button" style={{ width: 36, height: 36, borderRadius: '50%', background: '#fff', border: '1px solid var(--line)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icon.chevronL width={18} height={18} />
        </button>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800, margin: 0, letterSpacing: '-0.02em' }}>Trends & nudges</h1>
          <div style={{ fontSize: 11, color: 'var(--ink-500)', marginTop: 2 }}>Collected locally with consent</div>
        </div>
      </div>

      <div className="trend-hero">
        <div>
          <span className="label">Today</span>
          <strong>{latest.calm}/100 calm</strong>
          <small>{latest.note}</small>
        </div>
        <div className="trend-hero-icon"><Icon.activity width={24} height={24} /></div>
      </div>

      <div className="trend-card">
        <div className="trend-card-head">
          <div><span className="label">Calm Score</span><strong>7-day trend</strong></div>
          <span className="pill sky">+8%</span>
        </div>
        <TrendSparkline data={state.trendLog} field="calm" color="#0EA5E9" max={100} />
      </div>

      <div className="trend-mini-grid">
        <div className="trend-mini">
          <span>Anxiety</span>
          <strong>{latest.anxiety}/10</strong>
          <small>Down after breathing</small>
        </div>
        <div className="trend-mini">
          <span>Sleep</span>
          <strong>{latest.sleep}/10</strong>
          <small>Sunday dip noticed</small>
        </div>
      </div>

      <div className="trend-card">
        <div className="trend-card-head">
          <div><span className="label">Health context</span><strong>Safer suggestions</strong></div>
          <Icon.shield width={18} height={18} style={{ color: 'var(--sky-600)' }} />
        </div>
        <div className="chip-row">
          {state.profile.conditions.map((c) => <span key={c}>{conditionLabels[c] || c}</span>)}
        </div>
        <p className="trend-copy">Grounded avoids one-size-fits-all reactions. If breathing is marked sensitive, SOS offers Focus Dots and cold reset first.</p>
      </div>

      <div className="trend-card">
        <div className="trend-card-head">
          <div><span className="label">Notifications</span><strong>Recent sends</strong></div>
          <button type="button" onClick={() => state.notify('Breathing reminder', 'Try one quiet inhale and one long exhale with Groundy.', 'notification')}>Send one</button>
        </div>
        <div className="notification-list">
          {state.notifications.map((n) => (
            <div key={n.id} className={`notify-card ${n.kind}`}>
              <div><strong>{n.title}</strong><span>{n.body}</span></div>
              <small>{n.time}</small>
            </div>
          ))}
        </div>
      </div>

      <div className="trend-card parent">
        <div className="trend-card-head">
          <div><span className="label">Parent alarm</span><strong>{state.parentAlarm.enabled ? 'Armed' : 'Off'}</strong></div>
          <Icon.siren width={20} height={20} style={{ color: '#BE123C' }} />
        </div>
        <p className="trend-copy">{state.parentAlarm.enabled ? `Armed. Threshold: ${state.parentAlarm.threshold}` : 'This sends a safety ping without sharing your diary, trends, or medical context.'}</p>
      </div>
    </div>
  );
}

function SOSMenu({ state, onClose, onOpenBreath, onOpenDots, onOpenParent }) {
  return (
    <div className="sos-screen" role="dialog" aria-modal="true">
      <div className="sos-panel">
        <div className="sos-head">
          <button className="sos-back" onClick={onClose} type="button" aria-label="Close SOS"><Icon.chevronL width={20} height={20} /></button>
          <span className="sos-pill">SOS Mode</span>
          <span style={{ width: 40 }} />
        </div>

        <div style={{ textAlign: 'center', marginBottom: 18 }}>
          <div style={{ fontFamily: 'var(--serif)', fontSize: 34, color: '#fff', letterSpacing: -0.02 }}>I'm here.</div>
          <div style={{ fontSize: 12.5, color: 'rgba(255,255,255,0.65)', marginTop: 6, lineHeight: 1.45 }}>
            Choose one tiny action. We'll do it together.
          </div>
        </div>

        <button className="sos-option" onClick={onOpenBreath} type="button">
          <div className="sos-option-icon" style={{ background: 'rgba(56,189,248,0.16)', color: 'var(--sky-200)' }}><Icon.wind width={22} height={22} /></div>
          <div className="sos-option-body"><div className="t">Breathing</div><div className="s">Breathe in, breathe out. Optional calming sound.</div></div>
          <Icon.chevronR width={20} height={20} />
        </button>
        <button className="sos-option" onClick={onOpenDots} type="button">
          <div className="sos-option-icon" style={{ background: 'rgba(99,102,241,0.16)', color: '#C7D2FE' }}><Icon.grid width={22} height={22} /></div>
          <div className="sos-option-body"><div className="t">Focus Dots</div><div className="s">Tap the lights. Reset attention for 60 seconds.</div></div>
          <Icon.chevronR width={20} height={20} />
        </button>
        <button className="sos-option" onClick={onOpenParent} type="button">
          <div className="sos-option-icon" style={{ background: 'rgba(244,63,94,0.16)', color: '#FDA4AF' }}><Icon.siren width={22} height={22} /></div>
          <div className="sos-option-body"><div className="t">Parent Alarm</div><div className="s">Send a safety ping to {state.parentAlarm.contact} (mock).</div></div>
          <Icon.chevronR width={20} height={20} />
        </button>

        <div style={{ marginTop: 'auto', display: 'grid', gap: 10 }}>
          <button className="btn-primary blue" onClick={() => { state.notify('SOS started', 'Session logged for trends (mock).', 'trend'); }} type="button">Start SOS session</button>
          <button className="btn-secondary" onClick={onClose} type="button" style={{ color: 'rgba(255,255,255,0.72)' }}>Back</button>
        </div>
      </div>
    </div>
  );
}

function SOSBreathing({ state, onClose }) {
  const [phase, setPhase] = useState('in');
  const [sound, setSound] = useState(false);
  const audioRef = useRef(null);

  useEffect(() => {
    const id = setInterval(() => setPhase((p) => (p === 'in' ? 'out' : 'in')), 4000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!sound) return;
    if (typeof window === 'undefined' || typeof AudioContext === 'undefined') return;
    if (!audioRef.current) {
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.connect(gain);
      gain.connect(ctx.destination);
      gain.gain.value = 0.0001;
      osc.start();
      audioRef.current = { ctx, osc, gain };
    }
    const { ctx, osc, gain } = audioRef.current;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    const t = ctx.currentTime;
    const freq = phase === 'in' ? 220 : 164;
    osc.frequency.setTargetAtTime(freq, t, 0.04);
    gain.gain.cancelScheduledValues(t);
    gain.gain.setTargetAtTime(phase === 'in' ? 0.03 : 0.018, t, 0.08);
    gain.gain.setTargetAtTime(0.0001, t + 3.4, 0.12);
  }, [sound, phase]);

  const scale = phase === 'in' ? 1 : 0.72;

  return (
    <div className="sos-screen" role="dialog" aria-modal="true">
      <div className="sos-panel">
        <div className="sos-head">
          <button className="sos-back" onClick={onClose} type="button" aria-label="Back"><Icon.chevronL width={20} height={20} /></button>
          <span className="sos-pill">Breathing</span>
          <span style={{ width: 40 }} />
        </div>

        <div className="breath-stage">
          <div className="breath-circle">
            <div className="breath-blob" style={{ inset: 0, transform: `scale(${scale})` }} />
            <div className="breath-blob" style={{ inset: 22, opacity: 0.7, transform: `scale(${scale})` }} />
            <div className="breath-label">Breathe {phase === 'in' ? 'in' : 'out'}</div>
          </div>
          <button className={`sound-toggle ${sound ? 'active' : ''}`} onClick={() => setSound((s) => !s)} type="button">
            <Icon.volume width={18} height={18} /> Calming sound {sound ? 'On' : 'Off'}
          </button>
          <div className="breath-caption">Slow exhale tells your body it's safe. If you have asthma or breathing limits, keep it gentle.</div>
        </div>

        <div style={{ display: 'grid', gap: 10 }}>
          <button className="btn-primary mint" onClick={() => { state.setSparks((s) => s + 20); state.notify('Breathing win', '+20 sparks', 'trend'); onClose(); }} type="button">Done (+20 sparks)</button>
          <button className="btn-secondary" onClick={onClose} type="button" style={{ color: 'rgba(255,255,255,0.72)' }}>Back to SOS</button>
        </div>
      </div>
    </div>
  );
}

function SOSDots({ state, onClose }) {
  const [active, setActive] = useState(() => Array.from({ length: 9 }).map(() => false));
  const [wins, setWins] = useState(0);

  const tap = (i) => {
    setActive((a) => {
      const next = [...a];
      next[i] = !next[i];
      const onCount = next.filter(Boolean).length;
      if (onCount >= 6) {
        setWins((w) => w + 1);
        state.setSparks((s) => s + 15);
        state.notify('Focus Dots', '+15 sparks', 'trend');
        return Array.from({ length: 9 }).map(() => false);
      }
      return next;
    });
  };

  return (
    <div className="sos-screen" role="dialog" aria-modal="true">
      <div className="sos-panel">
        <div className="sos-head">
          <button className="sos-back" onClick={onClose} type="button" aria-label="Back"><Icon.chevronL width={20} height={20} /></button>
          <span className="sos-pill">Focus Dots</span>
          <span style={{ width: 40 }} />
        </div>
        <div style={{ textAlign: 'center', marginBottom: 18 }}>
          <div style={{ fontFamily: 'var(--serif)', fontSize: 30, color: '#fff' }}>Tap the lights</div>
          <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.65)', marginTop: 6 }}>Try to light up at least 6. Repeat if you want.</div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <div className="dots-grid">
            {active.map((on, i) => (
              <button key={i} className={`dot-tile ${on ? 'active' : ''}`} onClick={() => tap(i)} type="button" aria-label={`Dot ${i + 1}`} />
            ))}
          </div>
        </div>
        <div style={{ marginTop: 18, textAlign: 'center', fontFamily: 'var(--mono)', fontSize: 11, color: 'rgba(255,255,255,0.65)' }}>
          wins: {wins}  sparks: {state.sparks}
        </div>
        <div style={{ marginTop: 'auto', display: 'grid', gap: 10 }}>
          <button className="btn-primary blue" onClick={onClose} type="button">Back to SOS</button>
        </div>
      </div>
    </div>
  );
}

function SOSParentAlarm({ state, onClose }) {
  const [sent, setSent] = useState(false);
  const send = () => {
    const stamp = new Date().toISOString();
    state.setParentAlarm((p) => ({ ...p, lastSent: stamp, enabled: true }));
    state.notify('Parent alarm sent', `Pinged ${state.parentAlarm.contact} (mock).`, 'parent');
    postApi('/api/parent-alarm/send', { contact: state.parentAlarm.contact, reason: 'User pressed Parent Alarm' });
    setSent(true);
    if (state.consent.notifications && typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      try { new Notification('Parent alarm (mock)', { body: `Safety ping: ${state.parentAlarm.contact}` }); } catch { /* ignore */ }
    }
  };
  return (
    <div className="sos-screen" role="dialog" aria-modal="true">
      <div className="sos-panel">
        <div className="sos-head">
          <button className="sos-back" onClick={onClose} type="button" aria-label="Back"><Icon.chevronL width={20} height={20} /></button>
          <span className="sos-pill">Parent Alarm</span>
          <span style={{ width: 40 }} />
        </div>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
          <div className={`parent-alarm-orb ${sent ? 'sent' : ''}`}>
            <Icon.siren width={34} height={34} />
          </div>
          <div style={{ fontFamily: 'var(--serif)', fontSize: 30, color: '#fff' }}>{sent ? 'Sent.' : 'Ready.'}</div>
          <div style={{ fontSize: 12.5, color: 'rgba(255,255,255,0.65)', marginTop: 6 }}>Guardian: {state.parentAlarm.contact}. Threshold: {state.parentAlarm.threshold}</div>
          <div className="parent-message" style={{ marginTop: 18 }}>
            This is a mock safety ping. In the real app it could text, call, or notify a parent/guardian based on consent and settings.
          </div>
        </div>
        <div style={{ display: 'grid', gap: 10 }}>
          <button className="btn-primary mint" onClick={send} type="button">Send Parent Alarm</button>
          <button className="btn-secondary" onClick={onClose} type="button" style={{ color: 'rgba(255,255,255,0.72)' }}>Back to SOS</button>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [current, setCurrent] = useStoredState('grounded-app-screen', 'onb-consent');

  const [profile, setProfile] = useStoredState('grounded-profile', { name: 'Maya', age: '16-17', support: 'parent', conditions: ['sensory'] });
  const [consent, setConsent] = useStoredState('grounded-consent', { local: true, trends: true, notifications: true, parentAlarm: true });
  const [parentAlarm, setParentAlarm] = useStoredState('grounded-parent-alarm', { enabled: true, contact: 'Mom', threshold: 'SOS used or Calm Score below 35', lastSent: null });

  const [tier, setTier] = useStoredState('grounded-signal-tier', 'tier3');
  const [demoSpike, setDemoSpike] = useStoredState('grounded-demo-spike', false);
  const [liveSpike, setLiveSpike] = useState(false);
  const [sparks, setSparks] = useStoredState('grounded-sparks', 1240);
  const [streak, setStreak] = useStoredState('grounded-streak', 12);

  const level = Math.min(10, Math.max(1, Math.floor(streak / 3) + 1));

  const [wardrobe, setWardrobe] = useStoredState('grounded-wardrobe', {
    theme: 'mint',
    hat: null,
    accessory: null,
    pattern: 'freckles',
    aura: 'spark',
    owned: {
      themes: ['mint', 'peach', 'sky'],
      hats: ['none', 'flower'],
      accs: ['none', 'scarf'],
      patterns: ['none', 'freckles'],
      auras: ['soft', 'spark'],
    },
  });

  const [diaryEntries, setDiaryEntries] = useStoredState('grounded-diary', [
    {
      id: 1, type: 'audio', title: 'Voice note', time: 'Yesterday - 8:30pm', duration: '2:14',
      summary: "Pre-midterm spiral. Named the worry (failing the class, not disappointing mom). Felt smaller after naming it. Tried 4-7-8 breathing; HR down from 104 to 82.",
      tags: ['#school', '#coping win'],
    },
    {
      id: 2, type: 'system', title: 'SOS resolved - Focus Dots', time: 'Tuesday - 9:19am', duration: '2m',
      summary: 'High arousal detected while walking to campus. Completed Focus Dots (3 rounds). Returned to baseline. Pattern: third Tuesday spike in a row.',
      tags: ['#SOS recovery', '#pattern'],
    },
    {
      id: 3, type: 'audio', title: 'Voice note', time: 'Monday - 10:15pm', duration: '0:47',
      summary: 'Sunday night dread - noticed it arrives around 9pm. Not about anything specific. Just the shape of the week ahead.',
      tags: ['#sunday dread'],
    },
  ]);

  const [notifications, setNotifications] = useStoredState('grounded-notifications', [
    { id: 1, title: 'Trend summary ready', body: 'Tuesday spikes softened after Focus Dots.', kind: 'trend', time: '9:12' },
    { id: 2, title: 'Breathing reminder', body: 'Try one long exhale before bed.', kind: 'notification', time: '20:30' },
  ]);
  const [trendLog, setTrendLog] = useStoredState('grounded-trend-log', [
    { day: 'Mon', calm: 64, anxiety: 6, sleep: 5, note: 'Sunday-night dread carried over' },
    { day: 'Tue', calm: 58, anxiety: 8, sleep: 6, note: 'SOS Focus Dots helped after class' },
    { day: 'Wed', calm: 70, anxiety: 5, sleep: 7, note: 'Voice note named the worry' },
    { day: 'Thu', calm: 74, anxiety: 4, sleep: 7, note: 'Breathing before bed worked' },
    { day: 'Fri', calm: 72, anxiety: 4, sleep: 8, note: 'Restful sleep, fewer loops' },
  ]);

  const notify = React.useCallback((title, body, kind = 'notification') => {
    const stamp = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    const item = { id: Date.now(), title, body, kind, time: stamp };
    setNotifications((n) => [item, ...n].slice(0, 8));
    postApi('/api/notify', { title, body, kind });
    if (consent.notifications && typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      try { new Notification(title, { body }); } catch { /* ignore */ }
    }
  }, [consent.notifications, setNotifications]);

  const requestNotifications = React.useCallback(() => {
    if (typeof Notification === 'undefined') return;
    if (Notification.permission === 'default') {
      Notification.requestPermission().then((permission) => {
        if (permission === 'granted') notify('Notifications ready', 'Grounded can send gentle nudges now.', 'notification');
      }).catch(() => {});
    }
  }, [notify]);

  const setWardrobeField = (tab, value) => {
    setWardrobe((w) => {
      if (tab === 'themes') return { ...w, theme: value };
      if (tab === 'hats') return { ...w, hat: value };
      if (tab === 'accs') return { ...w, accessory: value };
      if (tab === 'patterns') return { ...w, pattern: value };
      if (tab === 'auras') return { ...w, aura: value };
      return w;
    });
  };
  const addOwned = (tab, value) => {
    setWardrobe((w) => {
      const cur = w.owned?.[tab] || [];
      if (cur.includes(value)) return w;
      return { ...w, owned: { ...w.owned, [tab]: [...cur, value] } };
    });
  };

  const toggleDemoSpike = React.useCallback(() => {
    setDemoSpike((prev) => {
      const next = !prev;
      if (next) {
        notify('Spike detected (demo)', 'Calm Score dropped quickly. SOS suggested.', 'trend');
        setTrendLog((log) => [...log.slice(-6), { day: 'Demo', calm: 34, anxiety: 9, sleep: 6, note: 'Demo spike activated - SOS suggested' }]);
        postApi('/api/band/spike-demo', {});
      } else {
        notify('Demo cleared', 'Back to baseline view.', 'notification');
      }
      return next;
    });
  }, [notify, setDemoSpike, setTrendLog]);

  useEffect(() => {
    const id = setTimeout(() => { postApi('/api/profile', profile); }, 350);
    return () => clearTimeout(id);
  }, [profile]);

  useEffect(() => {
    const id = setTimeout(() => { postApi('/api/consent', consent); }, 350);
    return () => clearTimeout(id);
  }, [consent]);

  useEffect(() => {
    const id = setTimeout(() => { postApi('/api/parent-alarm/settings', parentAlarm); }, 350);
    return () => clearTimeout(id);
  }, [parentAlarm]);

  useEffect(() => {
    const id = setTimeout(() => { postApi('/api/wardrobe', wardrobe); }, 350);
    return () => clearTimeout(id);
  }, [wardrobe]);

  useEffect(() => {
    const es = new EventSource('/events');
    const onSpike = (ev) => {
      setLiveSpike(true);
      setTimeout(() => setLiveSpike(false), 90_000);
      try {
        const payload = JSON.parse(ev.data || '{}');
        notify('Spike detected', 'Live signal suggests stress is rising. SOS suggested.', payload.demo ? 'trend' : 'notification');
      } catch {
        notify('Spike detected', 'Live signal suggests stress is rising. SOS suggested.', 'notification');
      }
    };
    const onParent = (ev) => {
      try {
        const payload = JSON.parse(ev.data || '{}');
        notify('Parent alarm', `Sent a safety ping to ${payload.contact || 'parent'}.`, 'parent');
      } catch { /* ignore */ }
    };
    es.addEventListener('spike', onSpike);
    es.addEventListener('parent-alarm', onParent);
    es.onerror = () => {};
    return () => es.close();
  }, [notify]);

  const [returnTo, setReturnTo] = useState('home');
  const openSOS = () => { setReturnTo(current); setCurrent('sos-menu'); };
  const closeSOS = () => setCurrent(returnTo || 'home');

  const handleCheckInDone = () => {
    setSparks((s) => s + 50);
    setTrendLog((log) => [...log.slice(-5), { day: 'Today', calm: 76, anxiety: 4, sleep: 7, note: 'Check-in saved; Groundy has a clearer baseline' }]);
    notify('Check-in saved', 'Your trends were updated locally. +50 gems earned.', 'trend');
    setCurrent('checkin-done');
  };

  const spikeActive = demoSpike || liveSpike;

  const state = {
    tier, setTier,
    sparks, setSparks,
    streak, setStreak,
    level,
    entries: diaryEntries,
    setEntries: setDiaryEntries,
    wardrobe, setWardrobeField, addOwned,
    profile, setProfile,
    consent, setConsent,
    parentAlarm, setParentAlarm,
    notifications, trendLog, notify, requestNotifications,
    demoSpike, setDemoSpike, toggleDemoSpike,
    spikeActive,
    setTrendLog,
  };

  const navTab = ['home', 'trends', 'checkin'].includes(current) ? 'home'
    : ['diary', 'voice'].includes(current) ? 'diary'
      : ['coach'].includes(current) ? 'coach'
        : ['journey', 'checkin-done', 'customize', 'settings'].includes(current) ? 'journey'
          : null;
  const showBottomNav = navTab !== null && !current.startsWith('onb-') && !current.startsWith('sos-');

  const renderScreen = () => {
    switch (current) {
      case 'onb-consent': return <OnbConsent consent={consent} setConsent={setConsent} requestNotifications={requestNotifications} onNext={() => setCurrent('onb-welcome')} />;
      case 'onb-welcome': return <OnbWelcome onNext={() => setCurrent('onb-name')} />;
      case 'onb-name': return <OnbName profile={profile} setProfile={setProfile} onNext={() => setCurrent('onb-survey')} />;
      case 'onb-survey': return <OnbSurvey profile={profile} setProfile={setProfile} onNext={() => setCurrent('onb-tier')} />;
      case 'onb-tier': return <OnbTier selectedTier={tier} setTier={setTier} onNext={() => setCurrent('onb-parent')} />;
      case 'onb-parent': return <OnbParent parentAlarm={parentAlarm} setParentAlarm={setParentAlarm} onNext={() => setCurrent('onb-trust')} />;
      case 'onb-trust': return <OnbTrust state={state} onNext={() => setCurrent('home')} />;

      case 'home': return <HomeView state={state} onSOS={openSOS} onTrends={() => setCurrent('trends')} />;
      case 'diary': return <DiaryView state={state} onNewVoice={() => setCurrent('voice')} />;
      case 'voice': return <VoiceView onDone={() => setCurrent('diary')} />;
      case 'coach': return <CoachView state={state} />;
      case 'journey': return <JourneyView state={state} onCustomize={() => setCurrent('customize')} onSettings={() => setCurrent('settings')} justEarned={false} />;
      case 'checkin-done': return <JourneyView state={state} onCustomize={() => setCurrent('customize')} onSettings={() => setCurrent('settings')} justEarned={true} />;
      case 'customize': return <CustomizeView state={state} onBack={() => setCurrent('journey')} />;
      case 'settings': return <SettingsView state={state} onBack={() => setCurrent('journey')} />;
      case 'trends': return <TrendsView state={state} onBack={() => setCurrent('home')} />;

      case 'checkin': return <CheckInView onComplete={handleCheckInDone} />;

      case 'sos-menu': return <SOSMenu state={state} onClose={closeSOS} onOpenBreath={() => setCurrent('sos-breathe')} onOpenDots={() => setCurrent('sos-dots')} onOpenParent={() => setCurrent('sos-parent')} />;
      case 'sos-breathe': return <SOSBreathing state={state} onClose={() => setCurrent('sos-menu')} />;
      case 'sos-dots': return <SOSDots state={state} onClose={() => setCurrent('sos-menu')} />;
      case 'sos-parent': return <SOSParentAlarm state={state} onClose={() => setCurrent('sos-menu')} />;

      default:
        return <HomeView state={state} onSOS={openSOS} onTrends={() => setCurrent('trends')} />;
    }
  };

  return (
    <div className="app">
      <div className={`app-shell ${spikeActive ? 'spike-theme' : ''}`}>
        <main className="app-main">
          {renderScreen()}
        </main>
        {showBottomNav && (
          <BottomNav
            active={navTab}
            onChange={(t) => {
              if (t === 'home') setCurrent('home');
              else if (t === 'diary') setCurrent('diary');
              else if (t === 'coach') setCurrent('coach');
              else if (t === 'journey') setCurrent('journey');
            }}
            onFab={() => setCurrent('checkin')}
          />
        )}
      </div>
    </div>
  );
}
