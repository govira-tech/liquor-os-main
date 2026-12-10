import React, { useEffect, useState } from 'react';
import { useStore } from '../data/storeContext';
import { exportSaleSheetExcel } from '../utils/exports';
import { formatDateDDMMMYYYY } from '../utils/format';

interface CounterClosingModalProps {
  open: boolean;
  onClose: () => void;
}

const INCOME_CATEGORIES = ['STOCK_OUT', 'EMPTY_BOTTLES', 'SCHEME_CREDIT', 'OTHER'];
const EXPENSE_CATEGORIES = ['STOCK_OUT', 'BREAKAGE', 'LIQUOR TRANSPORT VEHICLE', 'FOOD', 'CURRENT BILL', 'STAFF_TEA', 'OTHER'];

export const CounterClosingModal: React.FC<CounterClosingModalProps> = ({ open, onClose }) => {
  const {
    state,
    saleSheetRows,
    totalLiquorSale,
    addOtherIncome,
    deleteOtherIncome,
    addExpense,
    deleteExpense,
    updatePaymentFields,
    submitCounterClosing,
    setLoadingText,
  } = useStore();

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [fetchingPreview, setFetchingPreview] = useState(true);

  const [incCategory, setIncCategory] = useState('');
  const [incAmount, setIncAmount] = useState('');
  const [incComment, setIncComment] = useState('');

  const [expCategory, setExpCategory] = useState('');
  const [expAmount, setExpAmount] = useState('');
  const [expComment, setExpComment] = useState('');

  useEffect(() => {
    if (open) {
      setStep(1);
      setFetchingPreview(true);
      const t = setTimeout(() => setFetchingPreview(false), 380);
      return () => clearTimeout(t);
    }
  }, [open]);

  if (!open) return null;

  const cc = state.counterClosing;
  const totalSale = totalLiquorSale + cc.otherIncomeTotal;
  // Exact Counter Closing arithmetic verified in LiquorCounter.mp4 (01:50 - 02:35)
  const totalCounter = cc.expensesTotal + cc.upi + cc.card + cc.cash;
  const diff = totalSale - totalCounter;
  const closingBalance = cc.openingBalance + diff;

  const handleAddIncome = () => {
    const amt = parseFloat(incAmount);
    if (!incCategory || !Number.isFinite(amt) || amt <= 0) return;
    addOtherIncome({
      date: state.closingDate,
      category: incCategory,
      amount: amt,
      comment: incComment.trim(),
    });
    setIncAmount('');
    setIncComment('');
  };

  const handleAddExpense = () => {
    const amt = parseFloat(expAmount);
    if (!expCategory || !Number.isFinite(amt) || amt <= 0) return;
    addExpense({
      date: state.closingDate,
      category: expCategory,
      amount: amt,
      comment: expComment.trim(),
    });
    setExpAmount('');
    setExpComment('');
  };

  const handleFinalSubmit = () => {
    setLoadingText('Loading...');
    setTimeout(() => {
      submitCounterClosing();
      setLoadingText(null);
      onClose();
    }, 350);
  };

  const steps: Array<{ id: 1 | 2 | 3 | 4; label: string }> = [
    { id: 1, label: 'PREVIEW' },
    { id: 2, label: 'OTHER INCOME' },
    { id: 3, label: 'EXPENSES' },
    { id: 4, label: 'CLOSING' },
  ];

  return (
    <div className="lc-backdrop" role="dialog" aria-modal="true" aria-label="Counter Closing Wizard">
      <div className="lc-wizard-modal">
        {/* Modal Header */}
        <div className="lc-wizard-top">
          <div className="lc-wizard-title">
            COUNTER CLOSING ON {formatDateDDMMMYYYY(state.closingDate)}
          </div>
          <button type="button" className="lc-wizard-close" onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>

        {/* 4-Step Progress Stepper */}
        <div className="lc-stepper">
          {steps.map((s, idx) => {
            const isCurrent = step === s.id;
            const isDone = step > s.id;
            return (
              <React.Fragment key={s.id}>
                <div
                  className={`lc-step-item ${isCurrent ? 'current active-bg' : ''}`}
                  onClick={() => setStep(s.id)}
                >
                  <div className={`lc-step-circle ${isCurrent ? 'active' : ''} ${isDone ? 'done' : ''}`}>
                    {isDone ? '✓' : s.id}
                  </div>
                  <span className="lc-step-label">{s.label}</span>
                </div>
                {idx < steps.length - 1 && <div className="lc-step-line" />}
              </React.Fragment>
            );
          })}
        </div>

        {/* Step Body */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '14px 20px 20px', display: 'flex', flexDirection: 'column' }}>
          {/* STAGE 1: PREVIEW */}
          {step === 1 && (
            <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                {fetchingPreview || !state.icdcUploadedToday ? (
                  <span style={{ fontSize: 12, color: '#d9534f' }}>
                    {fetchingPreview ? '*OH!!! Invoice Not Updated Today' : '*Great!!! Today Invoice Ready (Demo Mode)'}
                  </span>
                ) : (
                  <span style={{ fontSize: 12, color: '#2c8a47' }}>
                    *Great!!! Today Invoice Updated
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => exportSaleSheetExcel(saleSheetRows)}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: '#0b5aa2',
                    textDecoration: 'underline',
                    fontSize: 12.5,
                    cursor: 'pointer',
                  }}
                >
                  Export Excel
                </button>
              </div>

              <div style={{ maxHeight: 330, overflowY: 'auto', border: '1px solid #212529' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                  <thead>
                    <tr style={{ background: '#ffffff', borderBottom: '1px solid #212529' }}>
                      <th style={{ textAlign: 'left', padding: '4px 6px', borderRight: '1px solid #212529', width: '40%' }}>NAME</th>
                      <th style={{ padding: '4px 6px', borderRight: '1px solid #212529' }}>PQ</th>
                      <th style={{ padding: '4px 6px', borderRight: '1px solid #212529' }}>OB</th>
                      <th style={{ padding: '4px 6px', borderRight: '1px solid #212529' }}>REC</th>
                      <th style={{ padding: '4px 6px', borderRight: '1px solid #212529' }}>SI</th>
                      <th style={{ padding: '4px 6px', borderRight: '1px solid #212529' }}>TOTALCB</th>
                      <th style={{ padding: '4px 6px', borderRight: '1px solid #212529' }}>SALE</th>
                      <th style={{ padding: '4px 6px', borderRight: '1px solid #212529' }}>SO</th>
                      <th style={{ padding: '4px 6px', borderRight: '1px solid #212529' }}>MRP</th>
                      <th style={{ padding: '4px 6px' }}>PRICE</th>
                    </tr>
                  </thead>
                  <tbody>
                    {fetchingPreview ? (
                      <tr>
                        <td colSpan={10} style={{ height: 190, textAlign: 'center', fontSize: 15, fontWeight: 600 }}>
                          Fetching Data!!!
                        </td>
                      </tr>
                    ) : (
                      saleSheetRows.map((r, i) => (
                        <tr key={r.productId} style={{ background: i % 2 === 1 ? '#f5f6f8' : '#ffffff', borderBottom: '1px solid #212529' }}>
                          <td style={{ padding: '4px 6px', borderRight: '1px solid #212529', textAlign: 'left' }}>{r.brandName}</td>
                          <td style={{ padding: '4px 6px', borderRight: '1px solid #212529', textAlign: 'center' }}>{r.pt}</td>
                          <td style={{ padding: '4px 6px', borderRight: '1px solid #212529', textAlign: 'center' }}>{r.ob}</td>
                          <td style={{ padding: '4px 6px', borderRight: '1px solid #212529', textAlign: 'center' }}>{r.rec}</td>
                          <td style={{ padding: '4px 6px', borderRight: '1px solid #212529', textAlign: 'center' }}>{r.si}</td>
                          <td style={{ padding: '4px 6px', borderRight: '1px solid #212529', textAlign: 'center' }}>{r.cb}</td>
                          <td style={{ padding: '4px 6px', borderRight: '1px solid #212529', textAlign: 'center', fontWeight: r.sale > 0 ? 600 : 400 }}>{r.sale}</td>
                          <td style={{ padding: '4px 6px', borderRight: '1px solid #212529', textAlign: 'center' }}>{r.so}</td>
                          <td style={{ padding: '4px 6px', borderRight: '1px solid #212529', textAlign: 'center' }}>{r.mrpBreakdown}</td>
                          <td style={{ padding: '4px 6px', textAlign: 'center' }}>{r.amount}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 14 }}>
                <div style={{ fontSize: 13.5, fontWeight: 500 }}>
                  Total Liquor Sale : {totalLiquorSale}
                </div>
                <button type="button" className="lc-btn-blue" onClick={() => setStep(2)}>
                  Next
                </button>
              </div>
            </div>
          )}

          {/* STAGE 2: OTHER INCOME */}
          {step === 2 && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                <div style={{ fontSize: 13.5, fontWeight: 500 }}>ADD Income</div>
                <div style={{ fontSize: 13.5, fontWeight: 500 }}>Total : {cc.otherIncomeTotal}</div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 56px', gap: 22, alignItems: 'end', marginBottom: 22 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 12.5, marginBottom: 4 }}>Category:</label>
                  <select
                    value={incCategory}
                    onChange={(e) => setIncCategory(e.target.value)}
                    style={{ width: '100%', height: 24, border: '1px solid #495057', borderRadius: 2 }}
                  >
                    <option value=""></option>
                    {INCOME_CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 12.5, marginBottom: 4 }}>Amount:</label>
                  <input
                    type="number"
                    min={0}
                    value={incAmount}
                    onChange={(e) => setIncAmount(e.target.value)}
                    style={{ width: '100%', height: 24, border: '1px solid #495057', borderRadius: 2, padding: '0 6px' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 12.5, marginBottom: 4 }}>Comment:</label>
                  <textarea
                    value={incComment}
                    onChange={(e) => setIncComment(e.target.value)}
                    rows={1}
                    style={{ width: '100%', height: 24, border: '1px solid #495057', borderRadius: 2, padding: '2px 6px' }}
                  />
                </div>
                <button
                  type="button"
                  onClick={handleAddIncome}
                  style={{ height: 26, border: '1px solid #495057', background: '#f1f3f5', borderRadius: 2, fontSize: 12, cursor: 'pointer' }}
                >
                  ADD
                </button>
              </div>

              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                <thead>
                  <tr style={{ background: 'var(--lc-wizard-th)', color: '#ffffff' }}>
                    <th style={{ width: 120, padding: '9px 8px', border: '1px solid #004e82' }}>DELETE</th>
                    <th style={{ padding: '9px 8px', border: '1px solid #004e82' }}>NAME</th>
                    <th style={{ padding: '9px 8px', border: '1px solid #004e82' }}>AMOUNT</th>
                    <th style={{ padding: '9px 8px', border: '1px solid #004e82' }}>COMMENT</th>
                  </tr>
                </thead>
                <tbody>
                  {cc.otherIncomes.map((item) => (
                    <tr key={item.id} style={{ borderBottom: '1px solid #dee2e6' }}>
                      <td style={{ textAlign: 'center', padding: 8 }}>
                        <button
                          type="button"
                          onClick={() => deleteOtherIncome(item.id)}
                          style={{ background: 'transparent', border: 'none', cursor: 'pointer', fontSize: 14 }}
                        >
                          🗑
                        </button>
                      </td>
                      <td style={{ textAlign: 'center', padding: 8 }}>{item.category}</td>
                      <td style={{ textAlign: 'center', padding: 8 }}>{item.amount}</td>
                      <td style={{ textAlign: 'center', padding: 8 }}>{item.comment}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div style={{ borderTop: '1px solid #dee2e6', marginTop: 34, paddingTop: 18, display: 'flex', justifyContent: 'space-between' }}>
                <button type="button" className="lc-btn-blue" onClick={() => setStep(1)}>
                  Back
                </button>
                <button type="button" className="lc-btn-blue" onClick={() => setStep(3)}>
                  Next
                </button>
              </div>
            </div>
          )}

          {/* STAGE 3: EXPENSES */}
          {step === 3 && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                <div style={{ fontSize: 13.5, fontWeight: 500 }}>ADD EXPENSES</div>
                <div style={{ fontSize: 13.5, fontWeight: 500 }}>Total : {cc.expensesTotal}</div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 56px', gap: 22, alignItems: 'end', marginBottom: 22 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 12.5, marginBottom: 4 }}>Category:</label>
                  <select
                    value={expCategory}
                    onChange={(e) => setExpCategory(e.target.value)}
                    style={{ width: '100%', height: 24, border: '1px solid #495057', borderRadius: 2 }}
                  >
                    <option value=""></option>
                    {EXPENSE_CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 12.5, marginBottom: 4 }}>Amount:</label>
                  <input
                    type="number"
                    min={0}
                    value={expAmount}
                    onChange={(e) => setExpAmount(e.target.value)}
                    style={{ width: '100%', height: 24, border: '1px solid #495057', borderRadius: 2, padding: '0 6px' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 12.5, marginBottom: 4 }}>Comment:</label>
                  <textarea
                    value={expComment}
                    onChange={(e) => setExpComment(e.target.value)}
                    rows={1}
                    style={{ width: '100%', height: 24, border: '1px solid #495057', borderRadius: 2, padding: '2px 6px' }}
                  />
                </div>
                <button
                  type="button"
                  onClick={handleAddExpense}
                  style={{ height: 26, border: '1px solid #495057', background: '#f1f3f5', borderRadius: 2, fontSize: 12, cursor: 'pointer' }}
                >
                  ADD
                </button>
              </div>

              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                <thead>
                  <tr style={{ background: 'var(--lc-wizard-th)', color: '#ffffff' }}>
                    <th style={{ width: 120, padding: '9px 8px', border: '1px solid #004e82' }}>DELETE</th>
                    <th style={{ padding: '9px 8px', border: '1px solid #004e82' }}>NAME</th>
                    <th style={{ padding: '9px 8px', border: '1px solid #004e82' }}>AMOUNT</th>
                    <th style={{ padding: '9px 8px', border: '1px solid #004e82' }}>COMMENT</th>
                  </tr>
                </thead>
                <tbody>
                  {cc.expenses.map((item) => (
                    <tr key={item.id} style={{ borderBottom: '1px solid #dee2e6' }}>
                      <td style={{ textAlign: 'center', padding: 8 }}>
                        <button
                          type="button"
                          onClick={() => deleteExpense(item.id)}
                          style={{ background: 'transparent', border: 'none', cursor: 'pointer', fontSize: 14 }}
                        >
                          🗑
                        </button>
                      </td>
                      <td style={{ textAlign: 'center', padding: 8 }}>{item.category}</td>
                      <td style={{ textAlign: 'center', padding: 8 }}>{item.amount}</td>
                      <td style={{ textAlign: 'center', padding: 8 }}>{item.comment}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div style={{ borderTop: '1px solid #dee2e6', marginTop: 34, paddingTop: 18, display: 'flex', justifyContent: 'space-between' }}>
                <button type="button" className="lc-btn-blue" onClick={() => setStep(2)}>
                  Back
                </button>
                <button type="button" className="lc-btn-blue" onClick={() => setStep(4)}>
                  Next
                </button>
              </div>
            </div>
          )}

          {/* STAGE 4: CLOSING */}
          {step === 4 && (
            <div style={{ fontSize: 13.5, color: '#2b333b' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0 8px' }}>
                <span>LIQUOR SALE</span>
                <span>{totalLiquorSale}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0 10px' }}>
                <span>OTHER INCOME</span>
                <span>{cc.otherIncomeTotal}</span>
              </div>

              <div style={{ borderTop: '1.5px solid #212529', borderBottom: '1.5px solid #212529', display: 'flex', justifyContent: 'space-between', padding: '8px 0', fontWeight: 600 }}>
                <span>TOTAL SALE</span>
                <span>{totalSale}</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0 6px' }}>
                <span>EXPENSES</span>
                <span>{cc.expensesTotal}</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '4px 0' }}>
                <span>UPI</span>
                <input
                  type="number"
                  min={0}
                  aria-label="UPI"
                  value={cc.upi}
                  onChange={(e) => updatePaymentFields({ upi: Math.max(0, parseInt(e.target.value || '0', 10)) })}
                  style={{ width: 155, height: 24, border: '1px solid #495057', textAlign: 'right', padding: '0 6px', fontSize: 13 }}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '4px 0' }}>
                <span>CARD</span>
                <input
                  type="number"
                  min={0}
                  aria-label="CARD"
                  value={cc.card}
                  onChange={(e) => updatePaymentFields({ card: Math.max(0, parseInt(e.target.value || '0', 10)) })}
                  style={{ width: 155, height: 24, border: '1px solid #495057', textAlign: 'right', padding: '0 6px', fontSize: 13 }}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '4px 0 10px' }}>
                <span>CASH</span>
                <input
                  type="number"
                  min={0}
                  aria-label="CASH"
                  value={cc.cash}
                  onChange={(e) => updatePaymentFields({ cash: Math.max(0, parseInt(e.target.value || '0', 10)) })}
                  style={{ width: 155, height: 24, border: '1px solid #495057', textAlign: 'right', padding: '0 6px', fontSize: 13 }}
                />
              </div>

              <div style={{ borderTop: '1.5px solid #212529', borderBottom: '1.5px solid #212529', display: 'flex', justifyContent: 'space-between', padding: '8px 0', fontWeight: 600 }}>
                <span>TOTAL COUNTER</span>
                <span>{totalCounter}</span>
              </div>

              <div style={{ textAlign: 'right', padding: '14px 0', fontWeight: 600 }}>
                {diff >= 0 ? `SHORT : ${diff}` : `Excess : ${diff}`}
              </div>

              <div style={{ borderTop: '1px solid #dee2e6', display: 'flex', justifyContent: 'space-between', padding: '12px 0', fontStyle: 'italic', fontSize: 13 }}>
                <span>Opening Balance : {cc.openingBalance}</span>
                <span>Closing Balance : {closingBalance}</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 10 }}>
                <button type="button" className="lc-btn-blue" onClick={() => setStep(3)}>
                  Back
                </button>
                <button type="button" className="lc-btn-danger" onClick={handleFinalSubmit}>
                  SUBMIT
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
