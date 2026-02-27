const { useState, useEffect, useRef, useCallback, useMemo } = React;

const CATEGORIES = {
  Food:        { icon: '🍔', color: '#ff6b6b' },
  Transport:   { icon: '🚗', color: '#ffd93d' },
  Shopping:    { icon: '🛍️', color: '#a78bfa' },
  Health:      { icon: '💊', color: '#4ecdc4' },
  Housing:     { icon: '🏠', color: '#f97316' },
  Entertainment: { icon: '🎬', color: '#ec4899' },
  Education:   { icon: '📚', color: '#60a5fa' },
  Utilities:   { icon: '💡', color: '#84cc16' },
  Travel:      { icon: '✈️', color: '#06b6d4' },
  Other:       { icon: '📦', color: '#94a3b8' },
  Salary:      { icon: '💰', color: '#4ecdc4' },
  Freelance:   { icon: '💻', color: '#a78bfa' },
  Investment:  { icon: '📈', color: '#ffd93d' },
  Gift:        { icon: '🎁', color: '#ec4899' },
};

const INCOME_CATS   = ['Salary', 'Freelance', 'Investment', 'Gift'];
const EXPENSE_CATS  = ['Food', 'Transport', 'Shopping', 'Health', 'Housing', 'Entertainment', 'Education', 'Utilities', 'Travel', 'Other'];

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

const CURRENCY_SYMBOLS = { USD:'$', EUR:'€', INR:'₹', GBP:'£', JPY:'¥' };

const fmt = (amount, currency = 'USD') => {
  const sym = CURRENCY_SYMBOLS[currency] || '$';
  return `${sym}${Math.abs(amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

const SEED_TRANSACTIONS = [
  { id: 1, type: 'income',  name: 'Monthly Salary',      amount: 5500, category: 'Salary',        date: '2025-02-01', note: '' },
  { id: 2, type: 'expense', name: 'Rent Payment',         amount: 1200, category: 'Housing',       date: '2025-02-02', note: 'Feb rent' },
  { id: 3, type: 'expense', name: 'Grocery Shopping',     amount: 185,  category: 'Food',          date: '2025-02-04', note: '' },
  { id: 4, type: 'expense', name: 'Netflix Subscription', amount: 15,   category: 'Entertainment', date: '2025-02-05', note: '' },
  { id: 5, type: 'income',  name: 'Freelance Project',    amount: 800,  category: 'Freelance',     date: '2025-02-08', note: 'Logo design' },
  { id: 6, type: 'expense', name: 'Gym Membership',       amount: 50,   category: 'Health',        date: '2025-02-10', note: '' },
  { id: 7, type: 'expense', name: 'Electricity Bill',     amount: 95,   category: 'Utilities',     date: '2025-02-11', note: '' },
  { id: 8, type: 'expense', name: 'Uber Rides',           amount: 62,   category: 'Transport',     date: '2025-02-13', note: '' },
  { id: 9, type: 'expense', name: 'Dinner Out',           amount: 78,   category: 'Food',          date: '2025-02-15', note: 'Date night' },
  { id: 10, type: 'expense', name: 'Amazon Shopping',     amount: 134,  category: 'Shopping',      date: '2025-02-16', note: '' },
  { id: 11, type: 'income',  name: 'Stock Dividend',      amount: 220,  category: 'Investment',    date: '2025-02-18', note: '' },
  { id: 12, type: 'expense', name: 'Coffee Shops',        amount: 45,   category: 'Food',          date: '2025-02-20', note: '' },
  { id: 13, type: 'expense', name: 'Phone Bill',          amount: 55,   category: 'Utilities',     date: '2025-02-21', note: '' },
  { id: 14, type: 'expense', name: 'Online Course',       amount: 89,   category: 'Education',     date: '2025-02-22', note: 'React Masterclass' },
  { id: 15, type: 'expense', name: 'Clothes Shopping',    amount: 210,  category: 'Shopping',      date: '2025-02-24', note: '' },
];

const SEED_BUDGETS = [
  { category: 'Food',          limit: 400 },
  { category: 'Transport',     limit: 150 },
  { category: 'Shopping',      limit: 300 },
  { category: 'Entertainment', limit: 100 },
  { category: 'Health',        limit: 150 },
  { category: 'Utilities',     limit: 200 },
];

function useLocalStorage(key, initial) {
  const [val, setVal] = useState(() => {
    try {
      const stored = localStorage.getItem(key);
      return stored ? JSON.parse(stored) : initial;
    } catch { return initial; }
  });
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch {}
  }, [key, val]);
  return [val, setVal];
}

function useToast() {
  const [toasts, setToasts] = useState([]);
  const add = useCallback((msg, type = 'success') => {
    const id = Date.now();
    setToasts(t => [...t, { id, msg, type }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3000);
  }, []);
  return { toasts, add };
}

function LineChart({ data, labels }) {
  const canvasRef = useRef(null);
  const chartRef  = useRef(null);

  useEffect(() => {
    if (!canvasRef.current) return;
    if (chartRef.current) chartRef.current.destroy();

    chartRef.current = new Chart(canvasRef.current, {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: 'Income',
            data: data.income,
            borderColor: '#4ecdc4',
            backgroundColor: 'rgba(78,205,196,0.08)',
            tension: 0.4,
            fill: true,
            pointBackgroundColor: '#4ecdc4',
            pointRadius: 4,
          },
          {
            label: 'Expenses',
            data: data.expenses,
            borderColor: '#ff6b6b',
            backgroundColor: 'rgba(255,107,107,0.08)',
            tension: 0.4,
            fill: true,
            pointBackgroundColor: '#ff6b6b',
            pointRadius: 4,
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false }, tooltip: { callbacks: { label: ctx => ` $${ctx.raw.toFixed(2)}` } } },
        scales: {
          x: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#8888a8', font: { family: 'JetBrains Mono', size: 10 } } },
          y: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#8888a8', font: { family: 'JetBrains Mono', size: 10 }, callback: v => `$${v}` } }
        }
      }
    });
    return () => { if(chartRef.current) chartRef.current.destroy(); };
  }, [data, labels]);

  return <canvas ref={canvasRef} style={{ height: 220 }}/>;
}

function DonutChart({ categories, expenses }) {
  const canvasRef = useRef(null);
  const chartRef  = useRef(null);

  const catData = useMemo(() => {
    const totals = {};
    expenses.forEach(t => { totals[t.category] = (totals[t.category] || 0) + t.amount; });
    return Object.entries(totals).sort((a,b) => b[1]-a[1]).slice(0,8);
  }, [expenses]);

  useEffect(() => {
    if (!canvasRef.current || catData.length === 0) return;
    if (chartRef.current) chartRef.current.destroy();
    chartRef.current = new Chart(canvasRef.current, {
      type: 'doughnut',
      data: {
        labels: catData.map(([k]) => k),
        datasets: [{ data: catData.map(([,v]) => v), backgroundColor: catData.map(([k]) => CATEGORIES[k]?.color || '#888'), borderWidth: 0, hoverOffset: 6 }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '68%',
        plugins: { legend: { display: false }, tooltip: { callbacks: { label: ctx => ` ${ctx.label}: $${ctx.raw.toFixed(2)}` } } }
      }
    });
    return () => { if(chartRef.current) chartRef.current.destroy(); };
  }, [catData]);

  return (
    <div className="chart-wrap">
      <div className="chart-canvas-wrap"><canvas ref={canvasRef} style={{ height: 180 }}/></div>
      <div className="donut-legend">
        {catData.map(([cat, val]) => (
          <div key={cat} className="legend-item">
            <span className="legend-dot" style={{ background: CATEGORIES[cat]?.color }}/>
            <span>{cat}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function BarChart({ data, labels }) {
  const canvasRef = useRef(null);
  const chartRef  = useRef(null);

  useEffect(() => {
    if (!canvasRef.current) return;
    if (chartRef.current) chartRef.current.destroy();
    chartRef.current = new Chart(canvasRef.current, {
      type: 'bar',
      data: {
        labels,
        datasets: [{
          label: 'Spending',
          data,
          backgroundColor: 'rgba(255,107,107,0.7)',
          borderColor: '#ff6b6b',
          borderWidth: 0,
          borderRadius: 4,
          borderSkipped: false,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false }, tooltip: { callbacks: { label: ctx => ` $${ctx.raw.toFixed(2)}` } } },
        scales: {
          x: { grid: { display: false }, ticks: { color: '#8888a8', font: { size: 10 } } },
          y: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#8888a8', font: { size: 10 }, callback: v => `$${v}` } }
        }
      }
    });
    return () => { if(chartRef.current) chartRef.current.destroy(); };
  }, [data, labels]);

  return <canvas ref={canvasRef} style={{ height: 200 }}/>;
}

function AddTransactionModal({ onClose, onAdd, editData }) {
  const [form, setForm] = useState(editData || {
    type: 'expense', name: '', amount: '', category: 'Food', date: new Date().toISOString().slice(0,10), note: ''
  });
  const [error, setError] = useState('');

  const cats = form.type === 'expense' ? EXPENSE_CATS : INCOME_CATS;

  const set = (k, v) => setForm(f => ({
    ...f,
    [k]: v,
    ...(k === 'type' ? { category: v === 'expense' ? 'Food' : 'Salary' } : {})
  }));

  const submit = () => {
    if (!form.name.trim()) return setError('Name is required');
    if (!form.amount || isNaN(form.amount) || +form.amount <= 0) return setError('Enter a valid amount');
    if (!form.date) return setError('Date is required');
    setError('');
    onAdd({ ...form, amount: +form.amount, id: editData?.id || Date.now() });
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <span className="modal-title">{editData ? 'Edit Transaction' : 'Add Transaction'}</span>
          <button className="btn btn-ghost btn-icon" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <div className="type-toggle">
            <button className={`type-btn ${form.type==='expense'?'active-expense':''}`} onClick={() => set('type','expense')}>
              🔴 Expense
            </button>
            <button className={`type-btn ${form.type==='income'?'active-income':''}`} onClick={() => set('type','income')}>
              🟢 Income
            </button>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Name *</label>
              <input className="form-input" placeholder="e.g. Grocery Shopping"
                value={form.name} onChange={e => set('name', e.target.value)}/>
            </div>
            <div className="form-group">
              <label className="form-label">Amount *</label>
              <input className="form-input" type="number" placeholder="0.00" min="0" step="0.01"
                value={form.amount} onChange={e => set('amount', e.target.value)}/>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Category</label>
              <select className="form-select" value={form.category} onChange={e => set('category', e.target.value)}>
                {cats.map(c => <option key={c} value={c}>{CATEGORIES[c]?.icon} {c}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Date *</label>
              <input className="form-input" type="date" value={form.date} onChange={e => set('date', e.target.value)}/>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Note (optional)</label>
            <input className="form-input" placeholder="Add a note..." value={form.note} onChange={e => set('note', e.target.value)}/>
          </div>

          {error && <div style={{ color: 'var(--coral)', fontSize: '0.78rem', marginTop: -8, marginBottom: 4 }}>⚠ {error}</div>}
        </div>
        <div className="modal-footer">
          <button className="btn" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={submit}>
            {editData ? '✓ Save Changes' : '+ Add Transaction'}
          </button>
        </div>
      </div>
    </div>
  );
}

function AddBudgetModal({ onClose, onAdd, existing }) {
  const [form, setForm] = useState({ category: 'Food', limit: '' });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const [error, setError] = useState('');

  const submit = () => {
    if (!form.limit || +form.limit <= 0) return setError('Enter a valid budget limit');
    setError('');
    onAdd({ category: form.category, limit: +form.limit });
    onClose();
  };

  const available = EXPENSE_CATS.filter(c => !existing.find(b => b.category === c));

  return (
    <div className="modal-backdrop" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <span className="modal-title">Set Budget</span>
          <button className="btn btn-ghost btn-icon" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <div className="form-group">
            <label className="form-label">Category</label>
            <select className="form-select" value={form.category} onChange={e => set('category', e.target.value)}>
              {available.map(c => <option key={c}>{CATEGORIES[c]?.icon} {c}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Monthly Limit ($)</label>
            <input className="form-input" type="number" placeholder="0.00" min="1" step="1"
              value={form.limit} onChange={e => set('limit', e.target.value)}/>
          </div>
          {error && <div style={{ color: 'var(--coral)', fontSize: '0.78rem' }}>⚠ {error}</div>}
        </div>
        <div className="modal-footer">
          <button className="btn" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={submit}>Set Budget</button>
        </div>
      </div>
    </div>
  );
}

function Dashboard({ transactions, budgets, currentMonth, currency, onAdd }) {
  const monthTxns = transactions.filter(t => t.date.startsWith(currentMonth));
  const income   = monthTxns.filter(t => t.type === 'income').reduce((s,t) => s + t.amount, 0);
  const expense  = monthTxns.filter(t => t.type === 'expense').reduce((s,t) => s + t.amount, 0);
  const balance  = income - expense;
  const savingRate = income > 0 ? ((balance / income) * 100).toFixed(0) : 0;

  const last6 = Array.from({ length: 6 }, (_, i) => {
    const d = new Date();
    d.setMonth(d.getMonth() - (5 - i));
    const ym = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;
    const txns = transactions.filter(t => t.date.startsWith(ym));
    return {
      label: MONTHS[d.getMonth()],
      income:  txns.filter(t=>t.type==='income').reduce((s,t)=>s+t.amount,0),
      expenses: txns.filter(t=>t.type==='expense').reduce((s,t)=>s+t.amount,0),
    };
  });

  const recent = [...monthTxns].sort((a,b)=>new Date(b.date)-new Date(a.date)).slice(0,6);

  return (
    <div className="page">
      <div className="stats-grid">
        <StatCard type="income"  label="Total Income"   value={fmt(income, currency)} icon="💰" change="+12% vs last month" positive/>
        <StatCard type="expense" label="Total Expenses"  value={fmt(expense, currency)} icon="💸" change="+5% vs last month" positive={false}/>
        <StatCard type="balance" label="Net Balance"    value={fmt(balance, currency)} icon="⚖️" change={balance>=0?'Positive balance':'Negative balance'} positive={balance>=0}/>
        <StatCard type="saving"  label="Saving Rate"    value={`${savingRate}%`}         icon="📊" change={savingRate>=20?'Great job!':'Try to save more'} positive={savingRate>=20}/>
      </div>

      <div className="dashboard-grid">
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Income vs Expenses</div>
              <div className="card-subtitle">Last 6 months</div>
            </div>
            <div className="flex gap-2">
              <span style={{ fontSize:'.7rem',color:'var(--mint)' }}>● Income</span>
              <span style={{ fontSize:'.7rem',color:'var(--coral)', marginLeft:8 }}>● Expenses</span>
            </div>
          </div>
          <div className="card-body">
            <LineChart data={{ income: last6.map(d=>d.income), expenses: last6.map(d=>d.expenses) }} labels={last6.map(d=>d.label)}/>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Spending by Category</div>
              <div className="card-subtitle">This month</div>
            </div>
          </div>
          <DonutChart expenses={monthTxns.filter(t=>t.type==='expense')}/>
        </div>

        <div className="card">
          <div className="card-header">
            <div className="card-title">Recent Transactions</div>
            <button className="btn btn-sm" onClick={onAdd}>+ Add</button>
          </div>
          {recent.length === 0
            ? <div className="empty-state"><div className="empty-icon">📭</div><div className="empty-title">No transactions yet</div></div>
            : <div className="txn-list">
                {recent.map(t => <TxnRow key={t.id} txn={t} currency={currency}/>)}
              </div>
          }
        </div>

        <BudgetSummary budgets={budgets} transactions={monthTxns} currency={currency}/>
      </div>
    </div>
  );
}

function StatCard({ type, label, value, icon, change, positive }) {
  return (
    <div className={`stat-card ${type}`}>
      <div className="stat-icon">{icon}</div>
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
      <div className={`stat-change ${positive?'positive':'negative'}`}>{change}</div>
    </div>
  );
}

function TxnRow({ txn, onEdit, onDelete, currency }) {
  const cat = CATEGORIES[txn.category] || CATEGORIES.Other;
  return (
    <div className="txn-item">
      <div className="txn-icon" style={{ background: cat.color + '22' }}>{cat.icon}</div>
      <div className="txn-info">
        <div className="txn-name">{txn.name}</div>
        <div className="txn-meta">{txn.category} · {txn.date}</div>
      </div>
      <div className={`txn-amount ${txn.type}`}>
        {txn.type === 'income' ? '+' : '-'}{fmt(txn.amount, currency)}
      </div>
      {(onEdit || onDelete) && (
        <div className="txn-actions">
          {onEdit && <button className="btn btn-ghost btn-icon btn-sm" onClick={() => onEdit(txn)} title="Edit">✏️</button>}
          {onDelete && <button className="btn btn-ghost btn-icon btn-sm" onClick={() => onDelete(txn.id)} title="Delete" style={{color:'var(--coral)'}}>🗑</button>}
        </div>
      )}
    </div>
  );
}

function BudgetSummary({ budgets, transactions, currency }) {
  return (
    <div className="card">
      <div className="card-header">
        <div className="card-title">Budget Overview</div>
      </div>
      <div className="card-body" style={{ display:'flex', flexDirection:'column', gap:14 }}>
        {budgets.slice(0,5).map(b => {
          const spent = transactions.filter(t=>t.type==='expense'&&t.category===b.category).reduce((s,t)=>s+t.amount,0);
          const pct = Math.min((spent/b.limit)*100, 100);
          const over = spent > b.limit;
          const cat = CATEGORIES[b.category];
          return (
            <div key={b.category}>
              <div style={{ display:'flex', justifyContent:'space-between', marginBottom:6, fontSize:'.8rem' }}>
                <span>{cat?.icon} {b.category}</span>
                <span className="font-mono" style={{ color: over?'var(--coral)':'var(--text2)' }}>
                  {fmt(spent, currency)} / {fmt(b.limit, currency)}
                </span>
              </div>
              <div className="progress-track">
                <div className="progress-fill" style={{ width:`${pct}%`, background: over?'var(--coral)':pct>80?'var(--gold)':'var(--mint)' }}/>
              </div>
            </div>
          );
        })}
        {budgets.length === 0 && <div style={{ color:'var(--text3)', fontSize:'.8rem', textAlign:'center', padding:'12px 0' }}>No budgets set yet</div>}
      </div>
    </div>
  );
}

function TransactionsPage({ transactions, onAdd, onEdit, onDelete, currency }) {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [catFilter, setCatFilter] = useState('all');
  const [sortBy, setSortBy] = useState('date-desc');

  const filtered = useMemo(() => {
    let arr = [...transactions];
    if (search) arr = arr.filter(t => t.name.toLowerCase().includes(search.toLowerCase()) || t.category.toLowerCase().includes(search.toLowerCase()));
    if (typeFilter !== 'all') arr = arr.filter(t => t.type === typeFilter);
    if (catFilter !== 'all') arr = arr.filter(t => t.category === catFilter);
    arr.sort((a,b) => {
      if (sortBy === 'date-desc') return new Date(b.date) - new Date(a.date);
      if (sortBy === 'date-asc')  return new Date(a.date) - new Date(b.date);
      if (sortBy === 'amt-desc')  return b.amount - a.amount;
      if (sortBy === 'amt-asc')   return a.amount - b.amount;
      return 0;
    });
    return arr;
  }, [transactions, search, typeFilter, catFilter, sortBy]);

  const exportCSV = () => {
    const rows = [['Date','Name','Type','Category','Amount','Note']];
    filtered.forEach(t => rows.push([t.date, t.name, t.type, t.category, t.amount, t.note || '']));
    const csv = rows.map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type:'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'expenz-export.csv'; a.click();
  };

  return (
    <div className="page">
      <div className="filter-bar">
        <div className="search-input-wrap">
          <span className="search-icon">🔍</span>
          <input className="search-input" placeholder="Search transactions..." value={search} onChange={e => setSearch(e.target.value)}/>
        </div>
        <select className="filter-select" value={typeFilter} onChange={e => setTypeFilter(e.target.value)}>
          <option value="all">All Types</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>
        <select className="filter-select" value={catFilter} onChange={e => setCatFilter(e.target.value)}>
          <option value="all">All Categories</option>
          {Object.keys(CATEGORIES).map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <select className="filter-select" value={sortBy} onChange={e => setSortBy(e.target.value)}>
          <option value="date-desc">Newest First</option>
          <option value="date-asc">Oldest First</option>
          <option value="amt-desc">Highest Amount</option>
          <option value="amt-asc">Lowest Amount</option>
        </select>
        <div className="export-section">
          <button className="btn btn-mint btn-sm" onClick={exportCSV}>⬇ Export CSV</button>
          <button className="btn btn-primary btn-sm" onClick={onAdd}>+ Add</button>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="card-title">All Transactions</div>
          <div className="card-subtitle">{filtered.length} records</div>
        </div>
        {filtered.length === 0
          ? <div className="empty-state"><div className="empty-icon">🔎</div><div className="empty-title">No transactions found</div><div className="empty-sub">Try adjusting filters</div></div>
          : <div className="txn-list">
              {filtered.map(t => <TxnRow key={t.id} txn={t} onEdit={onEdit} onDelete={onDelete} currency={currency}/>)}
            </div>
        }
      </div>
    </div>
  );
}

function BudgetPage({ budgets, onAddBudget, onDeleteBudget, transactions, currentMonth, currency }) {
  const monthExpenses = transactions.filter(t => t.type === 'expense' && t.date.startsWith(currentMonth));

  return (
    <div className="page">
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
        <div>
          <h2 style={{ fontFamily:'Syne', fontSize:'1.1rem', fontWeight:700 }}>Monthly Budgets</h2>
          <div style={{ fontSize:'.75rem', color:'var(--text3)', marginTop:4 }}>Track spending limits per category</div>
        </div>
        <button className="btn btn-primary" onClick={onAddBudget}>+ Set Budget</button>
      </div>

      {budgets.length === 0
        ? <div className="empty-state" style={{ marginTop:40 }}><div className="empty-icon">🎯</div><div className="empty-title">No budgets set</div><div className="empty-sub">Set a budget to track your spending</div></div>
        : <div className="budget-grid">
            {budgets.map(b => {
              const cat = CATEGORIES[b.category] || CATEGORIES.Other;
              const spent = monthExpenses.filter(t=>t.category===b.category).reduce((s,t)=>s+t.amount,0);
              const pct = Math.min((spent / b.limit) * 100, 100);
              const over = spent > b.limit;
              const warn = !over && pct >= 80;
              const remaining = b.limit - spent;

              return (
                <div className="budget-card" key={b.category}>
                  <div className="budget-card-header">
                    <div className="budget-cat">
                      <span style={{ fontSize:'1.3rem' }}>{cat.icon}</span>
                      <span>{b.category}</span>
                    </div>
                    <button className="btn btn-ghost btn-icon btn-sm" onClick={() => onDeleteBudget(b.category)} style={{ color:'var(--coral)' }}>🗑</button>
                  </div>

                  <div className="budget-amounts">
                    <span className="budget-spent font-mono" style={{ color: over?'var(--coral)':warn?'var(--gold)':'var(--text)' }}>
                      {fmt(spent, currency)}
                    </span>
                    <span className="budget-limit">/ {fmt(b.limit, currency)}</span>
                  </div>

                  <div className="progress-track">
                    <div className="progress-fill" style={{ width:`${pct}%`, background: over?'var(--coral)':warn?'var(--gold)':'var(--mint)' }}/>
                  </div>

                  <div className="budget-remaining" style={{ marginTop:6, color: over?'var(--coral)':warn?'var(--gold)':'var(--text3)' }}>
                    {over ? `⚠ Over budget by ${fmt(Math.abs(remaining), currency)}` : `${fmt(remaining, currency)} remaining (${(100-pct).toFixed(0)}%)`}
                  </div>
                </div>
              );
            })}
          </div>
      }
    </div>
  );
}

function AnalyticsPage({ transactions, currentMonth, currency }) {
  const monthTxns = transactions.filter(t => t.date.startsWith(currentMonth));
  const expenses  = monthTxns.filter(t => t.type === 'expense');
  const income    = monthTxns.filter(t => t.type === 'income');

  const catTotals = {};
  expenses.forEach(t => { catTotals[t.category] = (catTotals[t.category] || 0) + t.amount; });
  const catEntries = Object.entries(catTotals).sort((a,b)=>b[1]-a[1]);

  const totalExp = expenses.reduce((s,t)=>s+t.amount, 0);
  const totalInc = income.reduce((s,t)=>s+t.amount, 0);
  const avgDailySpend = totalExp > 0 ? (totalExp / 28).toFixed(2) : 0;
  const topCategory = catEntries[0];
  const topCatPct = topCategory && totalExp > 0 ? ((topCategory[1]/totalExp)*100).toFixed(0) : 0;

  const insights = [
    { icon:'💡', color:'var(--gold-dim)', label:'Daily Average', desc:'Average daily spending this month', value: fmt(avgDailySpend, currency), valueColor:'var(--gold)' },
    { icon:'🏆', color:'var(--coral-dim)', label:'Top Category', desc: topCategory ? `${topCategory[0]} accounts for ${topCatPct}% of spending` : 'No data yet', value: topCategory ? fmt(topCategory[1], currency) : '-', valueColor:'var(--coral)' },
    { icon:'💰', color:'var(--mint-dim)', label:'Savings', desc: `${totalInc > 0 ? (((totalInc-totalExp)/totalInc)*100).toFixed(0) : 0}% of income saved`, value: fmt(Math.max(0, totalInc-totalExp), currency), valueColor:'var(--mint)' },
    { icon:'📅', color:'var(--violet-dim)', label:'Transactions', desc:'Total this month', value: monthTxns.length, valueColor:'var(--violet)' },
  ];

  return (
    <div className="page">
      <div className="analytics-grid">
        <div className="card">
          <div className="card-header"><div className="card-title">Spending by Category</div></div>
          <div className="card-body">
            {catEntries.length > 0
              ? <BarChart data={catEntries.map(([,v])=>v)} labels={catEntries.map(([k])=>k)}/>
              : <div className="empty-state"><div className="empty-icon">📊</div><div className="empty-title">No expense data</div></div>
            }
          </div>
        </div>

        <div className="card">
          <div className="card-header"><div className="card-title">Expense Distribution</div></div>
          <DonutChart expenses={expenses}/>
        </div>

        <div className="card span-2">
          <div className="card-header"><div className="card-title">Financial Insights</div></div>
          <div className="insight-list">
            {insights.map((ins, i) => (
              <div className="insight-item" key={i}>
                <div className="insight-icon" style={{ background: ins.color }}>{ins.icon}</div>
                <div className="insight-text">
                  <div className="insight-title">{ins.label}</div>
                  <div className="insight-desc">{ins.desc}</div>
                </div>
                <div className="insight-value" style={{ color: ins.valueColor }}>{ins.value}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function SettingsPage({ settings, onUpdate, onReset }) {
  const [monthlyIncome, setMonthlyIncome] = useState(settings.monthlyIncome || '');

  return (
    <div className="page">
      <div className="settings-section">
        <div className="settings-section-title">Preferences</div>

        <div className="settings-row">
          <div>
            <div className="settings-label">Currency</div>
            <div className="settings-desc">Choose your display currency</div>
          </div>
          <select className="filter-select" value={settings.currency} onChange={e => onUpdate({ currency: e.target.value })}>
            {Object.entries(CURRENCY_SYMBOLS).map(([code, sym]) => <option key={code} value={code}>{sym} {code}</option>)}
          </select>
        </div>

        <div className="settings-row">
          <div>
            <div className="settings-label">Dark Mode</div>
            <div className="settings-desc">Always on — crafted for dark environments 🌙</div>
          </div>
          <label className="toggle">
            <input type="checkbox" checked={true} readOnly/>
            <span className="toggle-slider"/>
          </label>
        </div>

        <div className="settings-row">
          <div>
            <div className="settings-label">Show Cents</div>
            <div className="settings-desc">Display decimal amounts</div>
          </div>
          <label className="toggle">
            <input type="checkbox" checked={settings.showCents !== false} onChange={e => onUpdate({ showCents: e.target.checked })}/>
            <span className="toggle-slider"/>
          </label>
        </div>
      </div>

      <div className="settings-section">
        <div className="settings-section-title">Monthly Budget Goal</div>
        <div className="settings-row">
          <div>
            <div className="settings-label">Monthly Income Target</div>
            <div className="settings-desc">Used for saving rate calculations</div>
          </div>
          <div style={{ display:'flex', gap:8, alignItems:'center' }}>
            <input className="form-input" type="number" placeholder="5000" style={{ width:120 }}
              value={monthlyIncome} onChange={e => setMonthlyIncome(e.target.value)}/>
            <button className="btn btn-sm btn-primary" onClick={() => onUpdate({ monthlyIncome: +monthlyIncome })}>Save</button>
          </div>
        </div>
      </div>

      <div className="settings-section">
        <div className="settings-section-title">Data Management</div>
        <div className="settings-row">
          <div>
            <div className="settings-label">Reset All Data</div>
            <div className="settings-desc">Clear all transactions and budgets. This cannot be undone.</div>
          </div>
          <button className="btn btn-danger btn-sm" onClick={onReset}>🗑 Reset</button>
        </div>
      </div>

      <div style={{ marginTop:32, padding:'20px', background:'var(--surface)', border:'1px solid var(--border)', borderRadius:12, textAlign:'center' }}>
        <div style={{ fontSize:'1.5rem', marginBottom:8 }}>♟</div>
        <div style={{ fontFamily:'Syne', fontWeight:800, fontSize:'1.1rem', color:'var(--coral)' }}>Expenz</div>
        <div style={{ fontSize:'.75rem', color:'var(--text3)', marginTop:4 }}>Advanced Expense Tracker — v2.0</div>
        <div style={{ fontSize:'.72rem', color:'var(--text3)', marginTop:2 }}>Built with React · Chart.js · Local Storage</div>
      </div>
    </div>
  );
}

function ToastContainer({ toasts }) {
  return (
    <div className="toast-container">
      {toasts.map(t => (
        <div key={t.id} className={`toast ${t.type}`}>
          <span>{t.type==='success'?'✓':t.type==='error'?'✕':'ℹ'}</span>
          <span>{t.msg}</span>
        </div>
      ))}
    </div>
  );
}

const NAV_ITEMS = [
  { id:'dashboard',    icon:'🏠', label:'Dashboard' },
  { id:'transactions', icon:'💳', label:'Transactions' },
  { id:'budget',       icon:'🎯', label:'Budget' },
  { id:'analytics',   icon:'📊', label:'Analytics' },
  { id:'settings',    icon:'⚙️', label:'Settings' },
];

function Sidebar({ active, onNav, budgets, transactions, currentMonth }) {
  const monthExpenses = transactions.filter(t => t.type === 'expense' && t.date.startsWith(currentMonth));
  const totalBudget = budgets.reduce((s,b)=>s+b.limit,0);
  const totalSpent  = monthExpenses.reduce((s,t)=>s+t.amount,0);
  const pct = totalBudget > 0 ? Math.min((totalSpent/totalBudget)*100,100) : 0;

  return (
    <nav className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-mark">E</div>
        <span className="logo-name">Expen<span>z</span></span>
      </div>

      <div className="nav-section-label">Navigation</div>
      {NAV_ITEMS.map(item => (
        <div key={item.id} className={`nav-item ${active===item.id?'active':''}`} onClick={() => onNav(item.id)}>
          <span className="nav-icon">{item.icon}</span>
          <span>{item.label}</span>
        </div>
      ))}

      <div className="sidebar-footer">
        <div className="budget-bar-label">
          <span>Budget Used</span>
          <strong>{pct.toFixed(0)}%</strong>
        </div>
        <div className="budget-bar-track">
          <div className="budget-bar-fill" style={{
            width: `${pct}%`,
            background: pct > 90 ? 'var(--coral)' : pct > 70 ? 'var(--gold)' : 'var(--mint)'
          }}/>
        </div>
      </div>
    </nav>
  );
}

function App() {
  const [transactions, setTransactions] = useLocalStorage('expenz-txns', SEED_TRANSACTIONS);
  const [budgets, setBudgets]           = useLocalStorage('expenz-budgets', SEED_BUDGETS);
  const [settings, setSettings]         = useLocalStorage('expenz-settings', { currency:'USD', showCents:true, monthlyIncome:6000 });
  const [page, setPage]                 = useState('dashboard');
  const [modal, setModal]               = useState(null);
  const [editTxn, setEditTxn]           = useState(null);

  const now = new Date();
  const [viewMonth, setViewMonth] = useState({ y: now.getFullYear(), m: now.getMonth() });
  const currentMonth = `${viewMonth.y}-${String(viewMonth.m+1).padStart(2,'0')}`;
  const monthLabel   = `${MONTHS[viewMonth.m]} ${viewMonth.y}`;

  const { toasts, add: addToast } = useToast();

  const prevMonth = () => setViewMonth(v => {
    const d = new Date(v.y, v.m-1);
    return { y: d.getFullYear(), m: d.getMonth() };
  });
  const nextMonth = () => setViewMonth(v => {
    const d = new Date(v.y, v.m+1);
    return { y: d.getFullYear(), m: d.getMonth() };
  });

  const handleAddTxn = (txn) => {
    if (editTxn) {
      setTransactions(arr => arr.map(t => t.id === txn.id ? txn : t));
      addToast('Transaction updated ✓', 'success');
    } else {
      setTransactions(arr => [txn, ...arr]);
      addToast('Transaction added ✓', 'success');
    }
    setEditTxn(null);
  };

  const handleDeleteTxn = (id) => {
    if (!confirm('Delete this transaction?')) return;
    setTransactions(arr => arr.filter(t => t.id !== id));
    addToast('Transaction deleted', 'info');
  };

  const handleEditTxn = (txn) => { setEditTxn(txn); setModal('add-txn'); };

  const handleAddBudget = (b) => {
    setBudgets(arr => {
      const exists = arr.findIndex(x => x.category === b.category);
      if (exists >= 0) { const n = [...arr]; n[exists] = b; return n; }
      return [...arr, b];
    });
    addToast('Budget set ✓', 'success');
  };

  const handleDeleteBudget = (cat) => {
    if (!confirm(`Delete budget for ${cat}?`)) return;
    setBudgets(arr => arr.filter(b => b.category !== cat));
    addToast('Budget removed', 'info');
  };

  const handleReset = () => {
    if (!confirm('Reset ALL data? This cannot be undone!')) return;
    setTransactions(SEED_TRANSACTIONS);
    setBudgets(SEED_BUDGETS);
    addToast('Data reset to defaults', 'info');
  };

  const PAGE_TITLES = { dashboard:'Dashboard', transactions:'Transactions', budget:'Budget Planner', analytics:'Analytics', settings:'Settings' };

  return (
    <div className="app">
      <Sidebar active={page} onNav={setPage} budgets={budgets} transactions={transactions} currentMonth={currentMonth}/>

      <div className="main">
        <div className="topbar">
          <div className="topbar-title">{PAGE_TITLES[page]}</div>
          <div className="topbar-actions">
            <div className="month-selector">
              <button className="month-btn" onClick={prevMonth}>‹</button>
              <span className="month-display">{monthLabel}</span>
              <button className="month-btn" onClick={nextMonth}>›</button>
            </div>
            {page !== 'settings' && (
              <button className="btn btn-primary btn-sm" onClick={() => { setEditTxn(null); setModal('add-txn'); }}>
                + Add Transaction
              </button>
            )}
          </div>
        </div>

        {page === 'dashboard' && (
          <Dashboard
            transactions={transactions} budgets={budgets}
            currentMonth={currentMonth} currency={settings.currency}
            onAdd={() => { setEditTxn(null); setModal('add-txn'); }}
          />
        )}
        {page === 'transactions' && (
          <TransactionsPage
            transactions={transactions.filter(t => t.date.startsWith(currentMonth))}
            onAdd={() => { setEditTxn(null); setModal('add-txn'); }}
            onEdit={handleEditTxn} onDelete={handleDeleteTxn}
            currency={settings.currency}
          />
        )}
        {page === 'budget' && (
          <BudgetPage
            budgets={budgets} transactions={transactions}
            currentMonth={currentMonth} currency={settings.currency}
            onAddBudget={() => setModal('add-budget')}
            onDeleteBudget={handleDeleteBudget}
          />
        )}
        {page === 'analytics' && (
          <AnalyticsPage transactions={transactions} currentMonth={currentMonth} currency={settings.currency}/>
        )}
        {page === 'settings' && (
          <SettingsPage
            settings={settings}
            onUpdate={s => setSettings(prev => ({ ...prev, ...s }))}
            onReset={handleReset}
          />
        )}
      </div>

      {modal === 'add-txn' && (
        <AddTransactionModal
          onClose={() => { setModal(null); setEditTxn(null); }}
          onAdd={handleAddTxn}
          editData={editTxn}
        />
      )}
      {modal === 'add-budget' && (
        <AddBudgetModal
          onClose={() => setModal(null)}
          onAdd={handleAddBudget}
          existing={budgets}
        />
      )}

      <ToastContainer toasts={toasts}/>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App/>);