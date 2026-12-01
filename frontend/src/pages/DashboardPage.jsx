import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { casesApi } from '../apiClient';

import { ModeContext } from '../App';

const SEVERITY_ORDER = { CRITICAL: 0, HIGH: 1, MEDIUM: 2, LOW: 3 };

const fraudLabel = { SPLIT_INVOICE: 'Split Invoice', ROUND_TRIPPING: 'Round-Tripping', GHOST_VENDOR: 'Ghost Vendor', DELAYED_PAYMENT: 'Delayed Payment' };
const SAVED_VIEWS_KEY = 'ghostaudit_saved_triage_views';

function readSavedViews() {
  try {
    const parsed = JSON.parse(localStorage.getItem(SAVED_VIEWS_KEY) || '[]');
    return Array.isArray(parsed) ? parsed.filter(view => view && view.id && view.name && view.filters) : [];
  } catch { return []; }
}

function exportCases(rows) {
  const columns = [
    ['Vendor', 'vendor_name'], ['GSTIN', 'gstin'], ['Fraud type', 'fraud_type'],
    ['Severity', 'severity'], ['Confidence', 'confidence'], ['Status', 'status'],
  ];
  const cell = value => {
    const text = String(value ?? '');
    return `"${(/^[\s]*[=+@\-]/.test(text) ? `'${text}` : text).replace(/"/g, '""')}"`;
  };
  const csv = [columns.map(([label]) => cell(label)).join(','), ...rows.map(row => columns.map(([, key]) => cell(row[key])).join(','))].join('\r\n');
  const url = URL.createObjectURL(new Blob(['\ufeff', csv], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `ghostaudit-cases-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function ConfidenceBar({ value }) {
  const cls = value >= 75 ? 'conf-high' : value >= 50 ? 'conf-medium' : 'conf-low';
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <div className="confidence-bar" style={{ flex: 1 }}>
        <div className={`confidence-fill ${cls}`} style={{ width: `${value}%` }} />
      </div>
      <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-secondary)', width: 34 }}>{value}%</span>
    </div>
  );
}

export default function DashboardPage() {
  const [cases, setCases] = useState([]);
  const [stats, setStats] = useState({ total: 0, critical: 0, ghost: 0, split: 0 });
  const [loading, setLoading] = useState(true);
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState('');
  const [scanMsg, setScanMsg] = useState('');
  const [query, setQuery] = useState('');
  const [severityFilter, setSeverityFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [fraudFilter, setFraudFilter] = useState('all');
  const [selectedIds, setSelectedIds] = useState(() => new Set());
  const [bulkUpdating, setBulkUpdating] = useState(false);
  const [savedViews, setSavedViews] = useState(readSavedViews);
  const [activeViewId, setActiveViewId] = useState('');
  const [showSaveView, setShowSaveView] = useState(false);
  const [viewName, setViewName] = useState('');
  const navigate = useNavigate();
  const { smeMode } = React.useContext(ModeContext);

  const loadCases = async () => {
    try {
      const res = await casesApi.list();
      const data = res.data;
      setCases(data);
      setStats({
        total: data.length,
        critical: data.filter(c => c.severity === 'CRITICAL' || c.severity === 'HIGH').length,
        ghost: data.filter(c => c.fraud_type === 'GHOST_VENDOR').length,
        split: data.filter(c => c.fraud_type === 'SPLIT_INVOICE' || c.fraud_type === 'ROUND_TRIPPING').length,
      });
    } catch {
      setError('Failed to load cases.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadCases(); }, []);

  const handleScan = async () => {
    setScanning(true);
    setScanMsg('');
    setError('');
    try {
      const res = await casesApi.scan();
      setScanMsg(`✅ Scan complete — ${res.data.newCasesFound} new case(s) found.`);
      loadCases();
    } catch (err) {
      setError(err.response?.data?.error || 'Scan failed.');
    } finally {
      setScanning(false);
    }
  };

  const severityBadge = (s) => {
    const cls = { CRITICAL: 'badge-critical', HIGH: 'badge-high', MEDIUM: 'badge-medium', LOW: 'badge-low' };
    return <span className={`badge ${cls[s] || 'badge-medium'}`}>{s}</span>;
  };

  const statusBadge = (s) => {
    const cls = { OPEN: 'badge-open', ANALYZED: 'badge-analyzed', CONFIRMED: 'badge-confirmed', DISMISSED: 'badge-dismissed' };
    return <span className={`badge ${cls[s] || 'badge-open'}`}>{s}</span>;
  };

  const sortedCases = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase();
    return cases.filter(c => {
      const matchesQuery = !needle || [c.vendor_name, c.gstin, c.fraud_type, c.status]
        .some(value => String(value ?? '').toLocaleLowerCase().includes(needle));
      return matchesQuery
        && (severityFilter === 'all' || c.severity === severityFilter)
        && (statusFilter === 'all' || c.status === statusFilter)
        && (fraudFilter === 'all' || c.fraud_type === fraudFilter);
    }).sort((a, b) => (SEVERITY_ORDER[a.severity] ?? 4) - (SEVERITY_ORDER[b.severity] ?? 4));
  }, [cases, query, severityFilter, statusFilter, fraudFilter]);
  const selectableCases = sortedCases.filter(c => !['CONFIRMED', 'DISMISSED'].includes(c.status));
  const selectedCount = selectedIds.size;
  const allVisibleSelected = selectableCases.length > 0 && selectableCases.every(c => selectedIds.has(String(c.id)));

  const toggleCase = id => setSelectedIds(current => {
    const next = new Set(current);
    if (next.has(String(id))) next.delete(String(id));
    else next.add(String(id));
    return next;
  });

  const toggleVisible = () => setSelectedIds(current => {
    const next = new Set(current);
    if (allVisibleSelected) selectableCases.forEach(c => next.delete(String(c.id)));
    else selectableCases.forEach(c => next.add(String(c.id)));
    return next;
  });

  const saveCurrentView = () => {
    const name = viewName.trim();
    if (!name || savedViews.some(view => view.name.toLocaleLowerCase() === name.toLocaleLowerCase())) return;
    const view = {
      id: `${Date.now()}`,
      name,
      filters: { query, severityFilter, statusFilter, fraudFilter },
    };
    const next = [...savedViews, view];
    setSavedViews(next);
    localStorage.setItem(SAVED_VIEWS_KEY, JSON.stringify(next));
    setActiveViewId(view.id);
    setViewName('');
    setShowSaveView(false);
  };

  const applySavedView = id => {
    setActiveViewId(id);
    const view = savedViews.find(item => item.id === id);
    if (!view) return;
    setQuery(view.filters.query || '');
    setSeverityFilter(view.filters.severityFilter || 'all');
    setStatusFilter(view.filters.statusFilter || 'all');
    setFraudFilter(view.filters.fraudFilter || 'all');
  };

  const deleteSavedView = () => {
    const next = savedViews.filter(view => view.id !== activeViewId);
    setSavedViews(next);
    localStorage.setItem(SAVED_VIEWS_KEY, JSON.stringify(next));
    setActiveViewId('');
  };

  const bulkReview = async status => {
    const ids = [...selectedIds];
    if (!ids.length) return;
    setBulkUpdating(true);
    setError('');
    setScanMsg('');
    const results = await Promise.allSettled(ids.map(id => casesApi.submitFeedback(id, status, '')));
    const updated = results.filter(result => result.status === 'fulfilled').length;
    setSelectedIds(new Set());
    await loadCases();
    if (updated === ids.length) setScanMsg(`${updated} case${updated === 1 ? '' : 's'} marked ${status.toLowerCase()}.`);
    else setError(`${updated} of ${ids.length} cases updated. ${ids.length - updated} failed; refresh and retry those cases.`);
    setBulkUpdating(false);
  };

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Triage Dashboard</h1>
          <p className="page-subtitle">Flagged cases ranked by severity — powered by Gemma AI</p>
        </div>
        <div className="flex gap-12 items-center">
          <button
            id="scan-btn"
            className={`btn btn-primary scan-btn ${scanning ? 'scanning' : ''}`}
            onClick={handleScan}
            disabled={scanning}
          >
            {scanning ? <><span className="spinner spinner-sm" /> Scanning...</> : '🔍 Run Detection Scan'}
          </button>
        </div>
      </div>

      {error && <div className="error-banner">{error}</div>}
      {scanMsg && <div style={{ background: 'var(--success-dim)', border: '1px solid rgba(0,212,170,0.3)', borderRadius: 8, padding: '10px 16px', fontSize: '0.85rem', color: 'var(--success)', marginBottom: 16 }}>{scanMsg}</div>}

      <div className="stats-grid stagger">
        <div className="stat-card">
          <div className="stat-label">Total Cases</div>
          <div className="stat-value">{stats.total}</div>
          <div className="stat-sub">Flagged this session</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">{smeMode ? 'Urgent Attention' : 'High / Critical'}</div>
          <div className="stat-value" style={{ color: 'var(--danger)' }}>{stats.critical}</div>
          <div className="stat-sub">Require immediate review</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">{smeMode ? 'Fake Suppliers' : 'Ghost Vendors'}</div>
          <div className="stat-value" style={{ color: 'var(--accent-light)' }}>{stats.ghost}</div>
          <div className="stat-sub">Shell company flags</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">{smeMode ? 'Policy Breaches' : 'Invoice Fraud'}</div>
          <div className="stat-value" style={{ color: 'var(--warning)' }}>{stats.split}</div>
          <div className="stat-sub">Split / round-tripping</div>
        </div>
      </div>

      <div className="card fade-in-up">
        <div className="card-header">
          <h2 style={{ fontSize: '1rem' }}>⚖️ Flagged Cases</h2>
          <div className="flex gap-12 items-center">
            <span className="badge badge-open">{sortedCases.length}{sortedCases.length !== cases.length ? ` / ${cases.length}` : ''} cases</span>
            <button className="btn btn-ghost btn-sm" onClick={() => exportCases(sortedCases)} disabled={!sortedCases.length}>↓ Export CSV</button>
          </div>
        </div>

        {loading ? (
          <div className="loading-state"><div className="spinner" /><p>Loading cases...</p></div>
        ) : cases.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🔍</div>
            <h3>No cases yet</h3>
            <p className="text-muted">Click "Run Detection Scan" to analyze transactions</p>
          </div>
        ) : (
          <>
          {selectedCount > 0 && <div className="bulk-review-bar" role="region" aria-label="Bulk case review">
            <span><strong>{selectedCount}</strong> case{selectedCount === 1 ? '' : 's'} selected</span>
            <div className="flex gap-12 items-center">
              <button className="btn btn-success btn-sm" onClick={() => bulkReview('CONFIRMED')} disabled={bulkUpdating}>{bulkUpdating ? 'Updating…' : '✔ Confirm selected'}</button>
              <button className="btn btn-danger btn-sm" onClick={() => bulkReview('DISMISSED')} disabled={bulkUpdating}>{bulkUpdating ? 'Updating…' : '✖ Dismiss selected'}</button>
              <button className="btn btn-ghost btn-sm" onClick={() => setSelectedIds(new Set())} disabled={bulkUpdating}>Clear</button>
            </div>
          </div>}
          <div className="saved-views-bar">
            <label htmlFor="saved-triage-view">Saved views</label>
            <select id="saved-triage-view" value={activeViewId} onChange={e => applySavedView(e.target.value)}>
              <option value="">Choose a saved view</option>
              {savedViews.map(view => <option key={view.id} value={view.id}>{view.name}</option>)}
            </select>
            {activeViewId && <button className="btn btn-ghost btn-sm" onClick={deleteSavedView} aria-label="Delete selected saved view">Delete</button>}
            {!showSaveView ? (
              <button className="btn btn-ghost btn-sm" onClick={() => setShowSaveView(true)}>＋ Save current filters</button>
            ) : (
              <form className="save-view-form" onSubmit={e => { e.preventDefault(); saveCurrentView(); }}>
                <input aria-label="Saved view name" autoFocus maxLength={40} placeholder="Name this view" value={viewName} onChange={e => setViewName(e.target.value)} />
                <button className="btn btn-primary btn-sm" type="submit" disabled={!viewName.trim() || savedViews.some(view => view.name.toLocaleLowerCase() === viewName.trim().toLocaleLowerCase())}>Save</button>
                <button className="btn btn-ghost btn-sm" type="button" onClick={() => { setShowSaveView(false); setViewName(''); }}>Cancel</button>
              </form>
            )}
          </div>
          <div className="ledger-filters" style={{ padding: '16px 20px 0' }}>
            <label className="ledger-search">
              <span aria-hidden="true">⌕</span>
              <input aria-label="Search cases" type="search" placeholder="Search vendor, GSTIN, or risk type" value={query} onChange={e => { setQuery(e.target.value); setActiveViewId(''); }} />
            </label>
            <select aria-label="Filter by severity" value={severityFilter} onChange={e => { setSeverityFilter(e.target.value); setActiveViewId(''); }}>
              <option value="all">All severities</option>
              {['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'].map(value => <option key={value} value={value}>{value}</option>)}
            </select>
            <select aria-label="Filter by case status" value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setActiveViewId(''); }}>
              <option value="all">All statuses</option>
              {['OPEN', 'ANALYZED', 'CONFIRMED', 'DISMISSED'].map(value => <option key={value} value={value}>{value}</option>)}
            </select>
            <select aria-label="Filter by fraud type" value={fraudFilter} onChange={e => { setFraudFilter(e.target.value); setActiveViewId(''); }}>
              <option value="all">All risk types</option>
              {Object.entries(fraudLabel).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
            {(query || severityFilter !== 'all' || statusFilter !== 'all' || fraudFilter !== 'all') && <button className="btn btn-ghost btn-sm" onClick={() => { setQuery(''); setSeverityFilter('all'); setStatusFilter('all'); setFraudFilter('all'); setActiveViewId(''); }}>Clear filters</button>}
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th><input aria-label="Select all reviewable visible cases" type="checkbox" checked={allVisibleSelected} onChange={toggleVisible} disabled={!selectableCases.length} /></th>
                  <th>Vendor</th>
                  <th>Fraud Type</th>
                  <th>Severity</th>
                  {!smeMode && <th>Confidence</th>}
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {sortedCases.map(c => (
                  <tr key={c.id} onClick={() => navigate(`/cases/${c.id}`)}>
                    <td onClick={e => e.stopPropagation()}><input aria-label={`Select case ${c.id}`} type="checkbox" checked={selectedIds.has(String(c.id))} disabled={['CONFIRMED', 'DISMISSED'].includes(c.status)} onChange={() => toggleCase(c.id)} /></td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{c.vendor_name || 'Unknown'}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>{c.gstin || 'No GSTIN'}</div>
                    </td>
                    <td>
                      <span className={`fraud-tag fraud-${c.fraud_type}`}>{fraudLabel[c.fraud_type] || c.fraud_type}</span>
                    </td>
                    <td>{severityBadge(c.severity)}</td>
                    {!smeMode && <td style={{ minWidth: 160 }}><ConfidenceBar value={c.confidence} /></td>}
                    <td>{statusBadge(c.status)}</td>
                    <td>
                      <button
                        className="btn btn-ghost btn-sm"
                        onClick={e => { e.stopPropagation(); navigate(`/cases/${c.id}`); }}
                      >
                        Investigate →
                      </button>
                    </td>
                  </tr>
                ))}
                {sortedCases.length === 0 && <tr><td colSpan={smeMode ? 6 : 7} style={{ textAlign: 'center', padding: '36px 12px', color: 'var(--text-muted)' }}>No cases match these filters. Try changing or clearing a filter.</td></tr>}
              </tbody>
            </table>
          </div>
          </>
        )}
      </div>
    </div>
  );
}
