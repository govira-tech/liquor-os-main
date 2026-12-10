import React, { useState } from 'react';
import { PackType } from '../data/types';
import { useStore } from '../data/storeContext';
import { exportIndentPDF } from '../utils/exports';
import { formatDateDDMMYYYY } from '../utils/format';

const PACK_COLS: PackType[] = ['2L', '1L', 'Q', 'P', 'N', 'D', 'LB', 'SB', 'TIN'];

export const IndentEstimatePage: React.FC = () => {
  const { state, setIndentRows, showSnackbar } = useStore();
  const [companyFilter, setCompanyFilter] = useState('ALL Company');
  const [indentDate, setIndentDate] = useState('2020-08-22');
  const [days, setDays] = useState(2);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editBrandName, setEditBrandName] = useState('');
  const [editCommitment, setEditCommitment] = useState(0);
  const [editIndentCase, setEditIndentCase] = useState(0);

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [newBrand, setNewBrand] = useState('');
  const [newBrandNo, setNewBrandNo] = useState('');
  const [newRate, setNewRate] = useState(9500);
  const [newCompany, setNewCompany] = useState('Pernod Seagrams');

  const companies = ['ALL Company', 'Pernod Seagrams', 'USL Diageo', 'Bacardi', 'Tilaknagar'];

  const visibleRows = state.indentRows.filter((r) =>
    companyFilter === 'ALL Company' ? true : r.company === companyFilter
  );

  const handleToggleRow = (id: string) => {
    setIndentRows((prev) => prev.map((r) => (r.id === id ? { ...r, selected: !r.selected } : r)));
  };

  const handleIndentCaseChange = (id: string, val: number) => {
    const clean = Math.max(0, val);
    setIndentRows((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;
        const delta = clean - r.indentCase;
        return {
          ...r,
          indentCase: clean,
          packs: { ...r.packs, Q: Math.max(0, r.packs.Q + delta) },
        };
      })
    );
  };

  const handleDeleteSelected = () => {
    const count = state.indentRows.filter((r) => r.selected).length;
    if (count === 0) {
      showSnackbar('Select at least one row to delete');
      return;
    }
    setIndentRows((prev) => prev.filter((r) => !r.selected));
    showSnackbar(`Deleted ${count} row(s)`);
  };

  const handleGetSuggested = () => {
    setIndentRows((prev) =>
      prev.map((r) => {
        const suggested = Math.max(0, Math.ceil((r.sold30Days / 30) * days - r.inHouseStock));
        return { ...r, indentCase: suggested };
      })
    );
    showSnackbar(`Recalculated Indent for ${days} day(s)`);
  };

  const openEdit = (id: string) => {
    const row = state.indentRows.find((r) => r.id === id);
    if (!row) return;
    setEditingId(id);
    setEditBrandName(row.brandName);
    setEditCommitment(row.commitment);
    setEditIndentCase(row.indentCase);
  };

  const saveEdit = () => {
    if (!editingId) return;
    setIndentRows((prev) =>
      prev.map((r) =>
        r.id === editingId
          ? {
              ...r,
              brandName: editBrandName,
              commitment: editCommitment,
              pending: Math.max(0, editCommitment - r.liftedCase),
              indentCase: editIndentCase,
            }
          : r
      )
    );
    setEditingId(null);
  };

  const handleAddBrand = () => {
    if (!newBrand.trim() || !newBrandNo.trim()) return;
    setIndentRows((prev) => [
      ...prev,
      {
        id: `ind-${Date.now()}`,
        selected: false,
        company: newCompany,
        brandName: newBrand.trim().toUpperCase(),
        brandNo: newBrandNo.trim(),
        caseRate: newRate,
        sold30Days: 10,
        inHouseStock: 2,
        commitment: 0,
        liftedCase: 0,
        pending: 0,
        indentCase: 1,
        packs: { '2L': 0, '1L': 0, Q: 1, P: 0, N: 0, D: 0, TIN: 0, LB: 0, SB: 0 },
      },
    ]);
    setAddModalOpen(false);
    setNewBrand('');
    setNewBrandNo('');
  };

  const handleExportPdf = () => {
    exportIndentPDF(
      visibleRows.map((r) => ({
        brandName: r.brandName,
        brandNo: r.brandNo,
        caseRate: r.caseRate,
        sold30: r.sold30Days,
        inHouse: r.inHouseStock,
        commitment: r.commitment,
        lifted: r.liftedCase,
        pending: r.pending,
        indentCase: r.indentCase,
        investment: Math.round(r.indentCase * r.caseRate),
      })),
      formatDateDDMMYYYY(indentDate),
      days
    );
  };

  const stripeColor = (company: string) => {
    if (company === 'Pernod Seagrams') return '#1c63c7';
    if (company === 'USL Diageo') return '#84a9d8';
    if (company === 'Bacardi') return '#f59e0b';
    return '#16a34a';
  };

  return (
    <div style={{ minHeight: 'calc(100vh - 54px)', background: '#ffffff', padding: '14px 12px 24px' }}>
      {/* Top Filter Controls matching 06:09 */}
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'flex-end', gap: 18, marginBottom: 14 }}>
        <div>
          <label style={{ display: 'block', fontSize: 12, marginBottom: 4 }}>Filter</label>
          <select
            value={companyFilter}
            onChange={(e) => setCompanyFilter(e.target.value)}
            style={{ height: 34, width: 220, border: 'none', borderBottom: '1px solid #9ca3af', fontSize: 13 }}
          >
            {companies.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        <div>
          <label style={{ display: 'block', fontSize: 12, marginBottom: 4 }}>Date</label>
          <input
            type="date"
            value={indentDate}
            onChange={(e) => setIndentDate(e.target.value)}
            style={{ height: 34, width: 190, background: '#e5e7eb', border: 'none', padding: '0 10px', fontSize: 13 }}
          />
        </div>

        <div>
          <label style={{ display: 'block', fontSize: 12, marginBottom: 4 }}>Days</label>
          <input
            type="number"
            min={1}
            value={days}
            onChange={(e) => setDays(Math.max(1, parseInt(e.target.value || '1', 10)))}
            style={{ height: 34, width: 95, border: '1px solid #d1d5db', padding: '0 8px', fontSize: 13 }}
          />
        </div>

        <button type="button" className="lc-btn-pill-dark" onClick={handleGetSuggested}>
          GET
        </button>
        <button type="button" className="lc-btn-pill-dark" onClick={() => setAddModalOpen(true)}>
          ADD
        </button>
      </div>

      {/* Second Row: DELETE left, PDF icon right */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <button type="button" className="lc-btn-pill-dark" onClick={handleDeleteSelected}>
          DELETE
        </button>
        <button
          type="button"
          onClick={handleExportPdf}
          title="Export PDF"
          style={{
            background: '#ffffff',
            border: '1px solid #d1d5db',
            borderRadius: 3,
            padding: '4px 10px',
            color: '#dc2626',
            fontWeight: 700,
            fontSize: 11,
            cursor: 'pointer',
          }}
        >
          📄 PDF
        </button>
      </div>

      {/* Dense Indent Table */}
      <div className="lc-table-container">
        <table className="lc-navy-table" style={{ fontSize: 11.5 }}>
          <thead>
            <tr>
              <th style={{ width: 32 }}></th>
              <th className="left" style={{ minWidth: 115, textTransform: 'none' }}>Brand Name</th>
              <th style={{ textTransform: 'none' }}>Brand No</th>
              <th style={{ textTransform: 'none' }}>Case Rate</th>
              <th style={{ textTransform: 'none' }}>Last 30 days Sold</th>
              <th style={{ textTransform: 'none' }}>In-House Stock</th>
              <th style={{ textTransform: 'none' }}>Commitment</th>
              <th style={{ textTransform: 'none' }}>Lifted Case</th>
              <th style={{ textTransform: 'none' }}>Pending</th>
              <th style={{ textTransform: 'none' }}>Indent Case</th>
              <th style={{ textTransform: 'none' }}>Investment</th>
              {PACK_COLS.map((p) => (
                <th key={p} style={{ width: 32 }}>{p}</th>
              ))}
              <th style={{ textTransform: 'none', width: 42 }}>Edit</th>
            </tr>
          </thead>
          <tbody>
            {visibleRows.map((r) => {
              const investment = Math.round(r.indentCase * r.caseRate);
              return (
                <tr key={r.id}>
                  <td style={{ borderLeft: `4px solid ${stripeColor(r.company)}` }}>
                    <input type="checkbox" checked={r.selected} onChange={() => handleToggleRow(r.id)} />
                  </td>
                  <td className="left">{r.brandName}</td>
                  <td>{r.brandNo}</td>
                  <td>{r.caseRate.toFixed(1)}</td>
                  <td>{r.sold30Days}</td>
                  <td>{r.inHouseStock}</td>
                  <td>{r.commitment}</td>
                  <td>{r.liftedCase}</td>
                  <td style={{ color: r.pending >= 50 ? '#1d4ed8' : r.pending > 0 ? '#dc2626' : '#212529', fontWeight: r.pending > 0 ? 500 : 400 }}>
                    {r.pending}
                  </td>
                  <td>
                    <input
                      type="number"
                      min={0}
                      value={r.indentCase}
                      onChange={(e) => handleIndentCaseChange(r.id, parseInt(e.target.value || '0', 10))}
                      style={{ width: 48, border: '1px solid #d1d5db', padding: '3px 4px', textAlign: 'center', fontSize: 11.5 }}
                    />
                  </td>
                  <td>{investment}</td>
                  {PACK_COLS.map((pt) => (
                    <td key={pt}>{r.packs[pt]}</td>
                  ))}
                  <td>
                    <button
                      type="button"
                      onClick={() => openEdit(r.id)}
                      style={{ background: 'transparent', border: 'none', cursor: 'pointer', fontSize: 13 }}
                      title="Edit Row"
                    >
                      📝
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Edit Modal */}
      {editingId && (
        <div className="lc-backdrop">
          <div className="lc-confirm-modal" style={{ textAlign: 'left', minWidth: 360 }}>
            <h3 style={{ margin: '0 0 14px', fontSize: 15 }}>Edit Indent Row</h3>
            <label style={{ display: 'block', fontSize: 12, marginBottom: 4 }}>Brand Name</label>
            <input value={editBrandName} onChange={(e) => setEditBrandName(e.target.value)} style={{ width: '100%', padding: 6, marginBottom: 10 }} />
            <label style={{ display: 'block', fontSize: 12, marginBottom: 4 }}>Commitment</label>
            <input type="number" value={editCommitment} onChange={(e) => setEditCommitment(parseInt(e.target.value || '0', 10))} style={{ width: '100%', padding: 6, marginBottom: 10 }} />
            <label style={{ display: 'block', fontSize: 12, marginBottom: 4 }}>Indent Case</label>
            <input type="number" value={editIndentCase} onChange={(e) => setEditIndentCase(parseInt(e.target.value || '0', 10))} style={{ width: '100%', padding: 6, marginBottom: 16 }} />
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button type="button" className="lc-btn-dialog" onClick={saveEdit}>SAVE</button>
              <button type="button" className="lc-btn-dialog" style={{ background: '#6c757d' }} onClick={() => setEditingId(null)}>CANCEL</button>
            </div>
          </div>
        </div>
      )}

      {/* Add Modal */}
      {addModalOpen && (
        <div className="lc-backdrop">
          <div className="lc-confirm-modal" style={{ textAlign: 'left', minWidth: 360 }}>
            <h3 style={{ margin: '0 0 14px', fontSize: 15 }}>Add Indent Product</h3>
            <label style={{ display: 'block', fontSize: 12, marginBottom: 4 }}>Company</label>
            <select value={newCompany} onChange={(e) => setNewCompany(e.target.value)} style={{ width: '100%', padding: 6, marginBottom: 10 }}>
              {companies.filter((c) => c !== 'ALL Company').map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <label style={{ display: 'block', fontSize: 12, marginBottom: 4 }}>Brand Name</label>
            <input value={newBrand} onChange={(e) => setNewBrand(e.target.value)} style={{ width: '100%', padding: 6, marginBottom: 10 }} />
            <label style={{ display: 'block', fontSize: 12, marginBottom: 4 }}>Brand No</label>
            <input value={newBrandNo} onChange={(e) => setNewBrandNo(e.target.value)} style={{ width: '100%', padding: 6, marginBottom: 10 }} />
            <label style={{ display: 'block', fontSize: 12, marginBottom: 4 }}>Case Rate</label>
            <input type="number" value={newRate} onChange={(e) => setNewRate(parseFloat(e.target.value || '0'))} style={{ width: '100%', padding: 6, marginBottom: 16 }} />
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button type="button" className="lc-btn-dialog" onClick={handleAddBrand}>ADD</button>
              <button type="button" className="lc-btn-dialog" style={{ background: '#6c757d' }} onClick={() => setAddModalOpen(false)}>CANCEL</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
