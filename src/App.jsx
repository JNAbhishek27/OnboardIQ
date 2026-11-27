import React, { useEffect, useMemo, useState } from 'react';
import { useExperiment, useFlagsmith, useFlagsmithLoading } from '@flagsmith/flagsmith/react';
import { ArrowDown, ArrowRight, Check, ChevronDown, CircleHelp, FlaskConical, Eye, EyeOff, LockKeyhole, Menu, ShieldCheck, Sparkles, X } from 'lucide-react';

const FEATURE_KEY = 'onboardiq_signup_form';
const CONVERSION_EVENT = 'signup_completed';

function App({ configurationMissing = false, visitorID }) {
  const flagsmith = useFlagsmith();
  const loadingState = useFlagsmithLoading();
  const experimentFlag = useExperiment(FEATURE_KEY);
  const variation = experimentFlag?.value;
  const [values, setValues] = useState({ name: '', email: '', password: '', company: '', role: '', team: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const fields = useMemo(() => [
    { key: 'name', label: 'Full name', placeholder: 'e.g. Alex Morgan', autoComplete: 'name', type: 'text' },
    { key: 'email', label: 'Work email', placeholder: 'you@company.com', autoComplete: 'email', type: 'email' },
    { key: 'password', label: 'Password', placeholder: 'At least 8 characters', autoComplete: 'new-password', type: showPassword ? 'text' : 'password', password: true },
    ...(variation === 'six_field' ? [
      { key: 'company', label: 'Company name', placeholder: 'Your company', autoComplete: 'organization', type: 'text' },
      { key: 'role', label: 'Your role', placeholder: 'Select your role', type: 'select-role' },
      { key: 'team', label: 'Team size', placeholder: 'Select team size', type: 'select-team' },
    ] : []),
  ], [variation, showPassword]);

  useEffect(() => {
    const flush = () => { void flagsmith.flushEvents().catch(() => {}); };
    const onVisibilityChange = () => { if (document.visibilityState === 'hidden') flush(); };
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('pagehide', flush);
    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('pagehide', flush);
      flush();
    };
  }, [flagsmith]);
  function handleSubmit(event) {
    event.preventDefault(); setError('');
    if (!event.currentTarget.reportValidity()) return;
    if (values.password.length < 8) { setError('Your password must be at least 8 characters.'); return; }
    flagsmith.trackEvent(CONVERSION_EVENT, { identifier: visitorID });
    setStatus('success');
  }
  function update(key, value) { setValues((current) => ({ ...current, [key]: value })); if (error) setError(''); }
  function reset() { setValues({ name: '', email: '', password: '', company: '', role: '', team: '' }); setStatus('idle'); setError(''); }

  const loading = !configurationMissing && !loadingState?.error && (loadingState?.isLoading ?? true);
  const experimentError = configurationMissing
    ? 'Add VITE_FLAGSMITH_ENVIRONMENT_KEY to .env.local to load the experiment.'
    : loadingState?.error
      ? 'Flagsmith could not load the experiment. Check the environment key and network, then reload.'
      : !loading && !experimentFlag
        ? `The Flagsmith feature “${FEATURE_KEY}” was not returned for this environment.`
        : !loading && !['control', 'six_field'].includes(variation)
          ? `Flagsmith returned an unsupported variation value${variation == null ? '' : `: ${String(variation)}`}. No signup form was selected.`
          : !loading && !experimentFlag?.experiment?.inExperiment
            ? 'This visitor is not enrolled in the running experiment, so no variation is displayed.'
            : '';

  return <div className="site-shell">
    <header className="site-header"><a className="brand" href="#top" aria-label="OnboardIQ home"><span className="brand-mark"><Sparkles size={17} fill="currentColor"/></span><span>onboard<span>IQ</span></span></a><nav className={menuOpen ? 'main-nav nav-open' : 'main-nav'} aria-label="Main navigation"><a href="#how-it-works" onClick={() => setMenuOpen(false)}>How it works</a><a href="#experiment" onClick={() => setMenuOpen(false)}>Experiment</a><a href="#dashboard" onClick={() => setMenuOpen(false)}>Results</a><a className="nav-cta" href="#signup" onClick={() => setMenuOpen(false)}>Try the demo <ArrowRight size={14}/></a></nav><button className="mobile-menu" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? 'Close menu' : 'Open menu'}>{menuOpen ? <X size={20}/> : <Menu size={20}/>}</button></header>
    <main id="top">
      <section className="hero"><div className="hero-content"><div className="hero-eyebrow"><span className="eyebrow-icon"><FlaskConical size={13}/></span> ONBOARDING EXPERIMENT DEMO</div><h1>Less friction.<br/><span>More getting started.</span></h1><p className="hero-lede">Does asking for less up front help more people sign up? We’re testing two onboarding experiences to find out.</p><div className="hero-actions"><a className="primary-button" href="#signup">Try the signup experience <ArrowRight size={16}/></a><a className="text-button" href="#experiment">Explore the experiment <ArrowDown size={14}/></a></div><div className="hero-proof"><span className="proof-icon"><ShieldCheck size={15}/></span><span>Built for a real, measurable experiment</span><span className="proof-sep"/><span>No account needed to preview</span></div></div><div className="hero-visual" aria-label="Preview of the onboarding form experiment"><div className="visual-glow"/><div className="floating-tag tag-control"><span className="tag-dot blue-dot"/>Control <b>3 fields</b></div><div className="floating-tag tag-variant"><span className="tag-dot peach-dot"/>Six field <b>6 fields</b></div><div className="preview-window"><div className="window-bar"><span/><span/><span/><div>onboardiq.app/signup</div><CircleHelp size={13}/></div><div className="window-body"><div className="window-logo"><span className="brand-mark"><Sparkles size={13} fill="currentColor"/></span><span>onboard<span>IQ</span></span></div><div className="window-title">Create your account</div><div className="window-subtitle">Start your 14-day free trial.</div><div className="skeleton-label">Full name</div><div className="skeleton-input">Alex Morgan</div><div className="skeleton-label">Work email</div><div className="skeleton-input muted">you@company.com</div><div className="skeleton-label">Password</div><div className="skeleton-input muted">••••••••••</div><div className="skeleton-button">Create free account <ArrowRight size={12}/></div><div className="window-foot"><LockKeyhole size={10}/> Your data is encrypted and secure</div></div></div><div className="floating-stat"><div className="stat-orb"><Check size={14}/></div><div><strong>One clear question</strong><span>Which form converts better?</span></div></div></div></section>
      <section className="trust-row" aria-label="Experiment details"><div><span className="trust-icon lavender"><FlaskConical size={16}/></span><span><strong>A/B experiment</strong><small>Two signup experiences</small></span></div><i/><div><span className="trust-icon mint"><Check size={16}/></span><span><strong>One success event</strong><small>signup_completed</small></span></div><i/><div><span className="trust-icon peach"><LockKeyhole size={16}/></span><span><strong>Privacy-minded</strong><small>Preview stays in your browser</small></span></div></section>
      <section className="experiment-section" id="experiment"><div className="section-intro"><div className="section-overline">THE EXPERIMENT</div><h2>A small change can make<br/>a meaningful difference.</h2><p>We’re comparing two ways to create an account. The only difference is how much information we ask for at the start.</p></div><div className="variation-cards"><article className="variation-card control-card"><div className="variation-heading"><span className="variation-letter control-letter">A</span><div><span className="variation-label">CONTROL</span><h3>Keep it simple</h3></div><span className="field-count">3 fields</span></div><p>Get started with just the essentials. The rest can come later.</p><div className="field-pills"><span>Name</span><span>Email</span><span>Password</span></div></article><div className="versus">VS</div><article className="variation-card variant-card"><div className="variation-heading"><span className="variation-letter variant-letter">B</span><div><span className="variation-label">VARIANT</span><h3>Tell us a little more</h3></div><span className="field-count">6 fields</span></div><p>Gather helpful context to personalize the experience from day one.</p><div className="field-pills"><span>Name</span><span>Email</span><span>Password</span><span>Company</span><span>Job role</span><span>Team size</span></div></article></div><div className="hypothesis"><span className="hypothesis-icon"><Sparkles size={16}/></span><p><strong>Our hypothesis</strong><br/>A shorter signup form reduces friction and increases signup completion.</p></div></section>
      <section className="signup-section" id="signup"><div className="signup-copy"><div className="section-overline">YOUR TURN</div><h2>See your assigned<br/>signup experience.</h2><p>Flagsmith selects your signup form variation. This visitor keeps the same anonymous identity for experiment exposure and conversion tracking.</p><div className="assignment-note"><span className="assignment-dot"/><span>{loading ? 'Loading your experiment assignment…' : experimentError || `Assigned variation: ${variation}`}</span></div><div className="preview-note"><LockKeyhole size={14}/><span>Anonymous visitor ID is stored in this browser</span></div></div><div className="signup-card"><div className="card-top"><div className="card-logo"><Sparkles size={16} fill="currentColor"/></div><div><h3>{status === 'success' ? 'You’re all set!' : 'Create your account'}</h3><p>{status === 'success' ? 'Your signup was recorded.' : 'Get started with your free workspace.'}</p></div><span className="secure-mark" title="Secure form"><LockKeyhole size={14}/></span></div>{loading ? <div className="sdk-state" role="status"><span className="loading-spinner"/><strong>Loading your signup experience</strong><p>Fetching your assigned experiment variation from Flagsmith.</p></div> : experimentError ? <div className="sdk-state sdk-error" role="alert"><div className="sdk-error-mark">!</div><strong>Signup experience unavailable</strong><p>{experimentError}</p><button className="reset-button" onClick={() => window.location.reload()}>Try again <ArrowRight size={14}/></button></div> : status === 'success' ? <div className="success-panel" role="status"><div className="success-check"><Check size={20}/></div><h4>Thanks, {values.name.split(' ')[0] || 'there'}!</h4><p>Your signup completion was sent to Flagsmith for this experiment.</p><button className="reset-button" onClick={reset}>Back to the form <ArrowRight size={14}/></button></div> : <form onSubmit={handleSubmit} className="signup-form" noValidate><div className={`form-fields ${variation === 'six_field' ? 'six-fields' : ''}`}>{fields.map((field) => <label className={`form-field ${field.password ? 'password-field' : ''}`} key={field.key} htmlFor={`field-${field.key}`}>{field.label}{field.type === 'select-role' ? <span className="select-wrap"><select id={`field-${field.key}`} required value={values[field.key]} onChange={(e) => update(field.key, e.target.value)}><option value="">Select your role</option><option>Engineering</option><option>Product</option><option>Design</option><option>Marketing</option><option>Operations</option><option>Other</option></select><ChevronDown size={14}/></span> : field.type === 'select-team' ? <span className="select-wrap"><select id={`field-${field.key}`} required value={values[field.key]} onChange={(e) => update(field.key, e.target.value)}><option value="">Select team size</option><option>Just me</option><option>2–10</option><option>11–50</option><option>51–200</option><option>201+</option></select><ChevronDown size={14}/></span> : <span className="input-wrap"><input id={`field-${field.key}`} required type={field.type} autoComplete={field.autoComplete} minLength={field.password ? 8 : undefined} placeholder={field.placeholder} value={values[field.key]} onChange={(e) => update(field.key, e.target.value)} aria-describedby={field.password ? 'password-hint' : undefined}/>{field.password && <button className="password-toggle" type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword} onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff size={15}/> : <Eye size={15}/>}</button>}</span>}{field.password && <span id="password-hint" className="field-hint">Use at least 8 characters</span>}</label>)}</div>{error && <div className="form-error" role="alert">{error}</div>}<button type="submit" className="form-submit">Create free account <ArrowRight size={15}/></button><p className="terms">By continuing, you agree to our <a href="#terms">Terms</a> and <a href="#privacy">Privacy Policy</a>.</p></form>}</div></section>
      <section className="dashboard-section" id="dashboard"><div className="dashboard-heading"><div><div className="section-overline">EXPERIMENT OVERVIEW</div><h2>Results you can trust.</h2><p>Experiment result metrics remain unavailable until actual results are retrieved from Flagsmith.</p></div><span className="data-status"><i/> Results unavailable</span></div><div className="dashboard-card"><div className="dashboard-card-head"><div className="experiment-title-icon"><FlaskConical size={17}/></div><div><h3>Signup form length</h3><span>Feature key <code>{FEATURE_KEY}</code></span></div><span className="not-connected">RESULTS NOT RETRIEVED</span></div><div className="dashboard-hypothesis"><span>HYPOTHESIS</span><p>A shorter signup form increases signup completion by reducing user friction.</p></div><div className="results-grid"><Result label="Variation allocation" value="Unavailable" note="No results retrieved"/><Result label="Signup completions" value="Unavailable" note="No results retrieved"/><Result label="Conversion rate" value="Unavailable" note="No results retrieved"/></div><div className="dashboard-foot"><ShieldCheck size={15}/><span>This SDK integration records exposure and conversion events; experiment result metrics are not fabricated or inferred here.</span></div></div></section>
    </main><footer className="site-footer"><a className="brand footer-brand" href="#top"><span className="brand-mark"><Sparkles size={14} fill="currentColor"/></span><span>onboard<span>IQ</span></span></a><span>Onboarding, made clearer.</span><a href="#top">Back to top <ArrowDown size={13}/></a></footer>
  </div>;
}

function Result({ label, value, note }) { return <div className="result-item"><span>{label}</span><strong>{value}</strong><small>{note}</small></div>; }

export default App;
