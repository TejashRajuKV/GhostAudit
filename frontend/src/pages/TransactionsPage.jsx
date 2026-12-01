import React, { useState, useEffect, useMemo } from 'react';
import { transactionsApi } from '../apiClient';

function csvCell(value) {
  const text = String(value ?? '');
  // Prevent spreadsheet formula injection in exported user supplied values.
  const safe = /^[\s]*[=+@\-]/.test(text) ? `'${text}` : text;
  return `"${safe.replace(/"/g, '""')}"`;
}

function downloadCsv(rows) {
  const columns = [
    ['Vendor', 'vendor_name'], ['Invoice Number', 'invoice_number'],
    ['Invoice Date', 'invoice_date'], ['Payment Date', 'payment_date'],
    ['Amount (INR)', 'amount'], ['Status', 'is_flagged'], ['Description', 'description'],
  ];
  const csv = [columns.map(([label]) => csvCell(label)).join(','), ...rows.map(row =>
    columns.map(([, key]) => csvCell(key === 'is_flagged' ? (row.is_flagged || row.is_ghost ? 'Flagged' : 'Clean') : row[key])).join(',')
  )].join('\r\n');
  const url = URL.createObjectURL(new Blob(['\ufeff', csv], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `ghostaudit-transactions-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedTx, setSelectedTx] = useState(null);
  const [query, setQuery] = useState('');
  const [vendor, setVendor] = useState('all');
  const [risk, setRisk] = useState('all');
  const [sort, setSort] = useState({ key: 'invoice_date', direction: 'desc' });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);

  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        const res = await transactionsApi.getAll();
        setTransactions(res.data);
      } catch (err) {
        setError('Failed to load transactions.');
      } finally {
        setLoading(false);
      }
    };
    fetchTransactions();
  }, []);

  const vendors = useMemo(() => [...new Set(transactions.map(t => t.vendor_name).filter(Boolean))].sort((a, b) => a.localeCompare(b)), [transactions]);
  const filteredTransactions = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase();
    return transactions.filter(t => {
      const matchesQuery = !needle || [t.vendor_name, t.invoice_number, t.description, t.gstin]
        .some(value => String(value ?? '').toLocaleLowerCase().includes(needle));
      const matchesVendor = vendor === 'all' || t.vendor_name === vendor;
      const flagged = Boolean(t.is_flagged || t.is_ghost);
      const matchesRisk = risk === 'all' || (risk === 'flagged' ? flagged : !flagged);
      return matchesQuery && matchesVendor && matchesRisk;
    }).sort((a, b) => {
      const left = a[sort.key] ?? '';
      const right = b[sort.key] ?? '';
      const comparison = sort.key === 'amount'
        ? Number(left) - Number(right)
        : String(left).localeCompare(String(right), undefined, { numeric: true, sensitivity: 'base' });
      return comparison * (sort.direction === 'asc' ? 1 : -1);
    });
  }, [transactions, query, vendor, risk, sort]);

  const pageCount = Math.max(1, Math.ceil(filteredTransactions.length / pageSize));
  const visibleTransactions = filteredTransactions.slice((page - 1) * pageSize, page * pageSize);

  const changeSort = key => {
    setPage(1);
    setSort(current => current.key === key
      ? { key, direction: current.direction === 'asc' ? 'desc' : 'asc' }
      : { key, direction: key === 'amount' ? 'desc' : 'asc' });
  };
  const sortLabel = key => `${key === 'invoice_date' ? 'Date' : key === 'amount' ? 'Amount' : 'Vendor'}${sort.key === key ? (sort.direction === 'asc' ? ' ↑' : ' ↓') : ''}`;

  if (loading) return <div className="loading-state"><div className="spinner" /><p>Loading transactions...</p></div>;
  if (error) return <div className="error-banner">{error}</div>;

  return (
    <div className="fade-in stagger">
      <div className="page-header">
        <div>
          <h1 className="page-title">Transactions Ledger</h1>
          <p className="page-subtitle">View all transactions across all vendors.</p>
        </div>
      </div>
      <div className="stats-grid" style={{ marginBottom: 20 }}>
        <div className="stat-card"><div className="stat-label">Transactions</div><div className="stat-value">{transactions.length}</div><div className="stat-sub">All ledger entries</div></div>
        <div className="stat-card"><div className="stat-label">Flagged</div><div className="stat-value" style={{ color: 'var(--danger)' }}>{transactions.filter(t => t.is_flagged || t.is_ghost).length}</div><div className="stat-sub">Require a closer look</div></div>
        <div className="stat-card"><div className="stat-label">Vendors</div><div className="stat-value">{vendors.length}</div><div className="stat-sub">Unique suppliers</div></div>
        <div className="stat-card"><div className="stat-label">Ledger value</div><div className="stat-value" style={{ fontSize: '1.45rem' }}>₹{transactions.reduce((sum, t) => sum + (Number(t.amount) || 0), 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}</div><div className="stat-sub">Across all transactions</div></div>
      </div>
      <div className="card">
        <div className="card-header">
          <h3>Transactions ({filteredTransactions.length}{filteredTransactions.length !== transactions.length ? ` of ${transactions.length}` : ''})</h3>
          <button className="btn btn-ghost btn-sm" onClick={() => downloadCsv(filteredTransactions)} disabled={!filteredTransactions.length}>
            ↓ Export CSV
          </button>
        </div>
        <div className="card-body">
          <div className="ledger-filters">
            <label className="ledger-search">
              <span aria-hidden="true">⌕</span>
              <input aria-label="Search transactions" type="search" placeholder="Search vendor, invoice, or description" value={query} onChange={e => { setQuery(e.target.value); setPage(1); }} />
            </label>
            <select aria-label="Filter by vendor" value={vendor} onChange={e => { setVendor(e.target.value); setPage(1); }}>
              <option value="all">All vendors</option>
              {vendors.map(name => <option key={name} value={name}>{name}</option>)}
            </select>
            <select aria-label="Filter by risk status" value={risk} onChange={e => { setRisk(e.target.value); setPage(1); }}>
              <option value="all">All risk statuses</option>
              <option value="flagged">Flagged</option>
              <option value="clean">Clean</option>
            </select>
            {(query || vendor !== 'all' || risk !== 'all') && <button className="btn btn-ghost btn-sm" onClick={() => { setQuery(''); setVendor('all'); setRisk('all'); setPage(1); }}>Clear filters</button>}
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th><button className="ledger-sort" onClick={() => changeSort('vendor_name')}>{sortLabel('vendor_name')}</button></th>
                  <th>Invoice No</th>
                  <th><button className="ledger-sort" onClick={() => changeSort('invoice_date')}>{sortLabel('invoice_date')}</button></th>
                  <th><button className="ledger-sort" onClick={() => changeSort('amount')}>{sortLabel('amount')}</button></th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {visibleTransactions.map(t => (
                  <tr key={t.id} onClick={() => setSelectedTx(t)} style={{ cursor: 'pointer' }} className="hoverable-row">
                    <td>
                      {t.vendor_name}
                      {t.is_ghost === 1 && <span className="badge badge-critical" style={{ marginLeft: 8 }}>GHOST</span>}
                    </td>
                    <td className="mono">{t.invoice_number}</td>
                    <td>{t.invoice_date}</td>
                    <td style={{ fontWeight: 700 }}>₹{t.amount.toLocaleString('en-IN')}</td>
                    <td>
                      {t.is_flagged === 1 || t.is_ghost === 1 ? (
                        <span className="badge badge-high">FLAGGED</span>
                      ) : (
                        <span className="badge badge-low">CLEAN</span>
                      )}
                    </td>
                  </tr>
                ))}
                {filteredTransactions.length === 0 && (
                  <tr>
                    <td colSpan="5" style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)' }}>{transactions.length ? 'No transactions match these filters.' : 'No transactions found.'}</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          {filteredTransactions.length > 0 && <div className="ledger-pagination">
            <span>Showing {((page - 1) * pageSize) + 1}–{Math.min(page * pageSize, filteredTransactions.length)} of {filteredTransactions.length}</span>
            <div className="flex gap-12 items-center">
              <label htmlFor="ledger-page-size">Rows</label>
              <select id="ledger-page-size" aria-label="Rows per page" value={pageSize} onChange={e => { setPageSize(Number(e.target.value)); setPage(1); }}>
                {[25, 50, 100].map(size => <option key={size} value={size}>{size}</option>)}
              </select>
              <button className="btn btn-ghost btn-sm" onClick={() => setPage(1)} disabled={page === 1} aria-label="First page">«</button>
              <button className="btn btn-ghost btn-sm" onClick={() => setPage(current => Math.max(1, current - 1))} disabled={page === 1}>Previous</button>
              <span>Page {page} of {pageCount}</span>
              <button className="btn btn-ghost btn-sm" onClick={() => setPage(current => Math.min(pageCount, current + 1))} disabled={page === pageCount}>Next</button>
              <button className="btn btn-ghost btn-sm" onClick={() => setPage(pageCount)} disabled={page === pageCount} aria-label="Last page">»</button>
            </div>
          </div>}
        </div>
      </div>

      {selectedTx && (
        <div className="modal-backdrop" onClick={() => setSelectedTx(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '500px' }}>
            <div className="modal-header">
              <h2>Transaction Details</h2>
              <button className="btn-close" onClick={() => setSelectedTx(null)}>✕</button>
            </div>
            <div className="modal-body">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '20px' }}>
                <div>
                  <span className="text-muted" style={{ fontSize: '0.85rem' }}>Vendor</span>
                  <div style={{ fontWeight: 600 }}>{selectedTx.vendor_name}</div>
                </div>
                <div>
                  <span className="text-muted" style={{ fontSize: '0.85rem' }}>Invoice Number</span>
                  <div className="mono">{selectedTx.invoice_number}</div>
                </div>
                <div>
                  <span className="text-muted" style={{ fontSize: '0.85rem' }}>Amount</span>
                  <div style={{ fontWeight: 600 }}>₹{selectedTx.amount.toLocaleString('en-IN')}</div>
                </div>
                <div>
                  <span className="text-muted" style={{ fontSize: '0.85rem' }}>Status</span>
                  <div>
                    {selectedTx.is_flagged === 1 || selectedTx.is_ghost === 1 ? <span className="badge badge-high">FLAGGED</span> : <span className="badge badge-low">CLEAN</span>}
                  </div>
                </div>
                <div>
                  <span className="text-muted" style={{ fontSize: '0.85rem' }}>Invoice Date</span>
                  <div>{selectedTx.invoice_date}</div>
                </div>
                <div>
                  <span className="text-muted" style={{ fontSize: '0.85rem' }}>Payment Date</span>
                  <div>{selectedTx.payment_date || 'N/A'}</div>
                </div>
              </div>
              {selectedTx.description && (
                <div>
                  <span className="text-muted" style={{ fontSize: '0.85rem' }}>Description</span>
                  <p style={{ background: 'var(--surface-light)', padding: '12px', borderRadius: '8px', fontSize: '0.9rem' }}>
                    {selectedTx.description}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
