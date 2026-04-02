import React, { useState, useEffect, useMemo } from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import './FinanceDashboard.css';

// Initial Mock Data
const initialTransactions = [
  { id: 1, date: '2026-04-01', amount: 3500, category: 'Salary', type: 'Income', desc: 'Tech Corp Inc.' },
  { id: 2, date: '2026-04-02', amount: 150, category: 'Utilities', type: 'Expense', desc: 'Electricity Bill' },
  { id: 3, date: '2026-04-05', amount: 85, category: 'Food', type: 'Expense', desc: 'Groceries' },
  { id: 4, date: '2026-04-10', amount: 1200, category: 'Freelance', type: 'Income', desc: 'Web Project' },
  { id: 5, date: '2026-04-12', amount: 300, category: 'Software', type: 'Expense', desc: 'Annual Subscriptions' },
];

const FinanceDashboard = () => {
  // --- State Management ---
  const [role, setRole] = useState('Viewer'); // 'Viewer' or 'Admin'
  const [transactions, setTransactions] = useState(() => {
    const saved = localStorage.getItem('finance_data');
    return saved ? JSON.parse(saved) : initialTransactions;
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('All');

  // Persistence Enhancement
  useEffect(() => {
    localStorage.setItem('finance_data', JSON.stringify(transactions));
  }, [transactions]);

  // --- Derived State & Calculations ---
  const { totalIncome, totalExpense, balance, expensesByCategory } = useMemo(() => {
    let inc = 0;
    let exp = 0;
    const catExp = {};

    transactions.forEach(t => {
      if (t.type === 'Income') inc += t.amount;
      else {
        exp += t.amount;
        catExp[t.category] = (catExp[t.category] || 0) + t.amount;
      }
    });

    return { totalIncome: inc, totalExpense: exp, balance: inc - exp, expensesByCategory: catExp };
  }, [transactions]);

  // Insights
  const highestSpendCategory = Object.keys(expensesByCategory).reduce((a, b) => 
    expensesByCategory[a] > expensesByCategory[b] ? a : b, 'None');

  // Filtering & Search
  const filteredTransactions = transactions.filter(t => {
    const matchesSearch = t.desc.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          t.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterType === 'All' || t.type === filterType;
    return matchesSearch && matchesFilter;
  }).sort((a, b) => new Date(b.date) - new Date(a.date));

  // --- Handlers ---
  const handleDelete = (id) => {
    if (role !== 'Admin') return;
    setTransactions(transactions.filter(t => t.id !== id));
  };

  const addDummyTransaction = () => {
    const newTx = {
      id: Date.now(),
      date: new Date().toISOString().split('T')[0],
      amount: Math.floor(Math.random() * 500) + 10,
      category: 'Misc',
      type: 'Expense',
      desc: 'Admin Added Expense'
    };
    setTransactions([...transactions, newTx]);
  };

  return (
    <div className="dashboard-wrapper pb-5">
      {/* Navbar with RBAC Toggle */}
      <nav className="navbar custom-navbar px-4 py-3 sticky-top">
        <div className="container-fluid d-flex justify-content-between">
          <a className="navbar-brand brand-logo m-0" href="#home">
            Fin<span className="text-cyan">Dash</span>
          </a>
          <div className="d-flex align-items-center gap-3">
            <span className="text-muted d-none d-sm-block">
              Role: <strong className={role === 'Admin' ? 'text-cyan' : 'text-light'}>{role}</strong>
            </span>
            <button 
              className={`btn ${role === 'Admin' ? 'custom-btn' : 'custom-btn-outline'} btn-sm`}
              onClick={() => setRole(role === 'Admin' ? 'Viewer' : 'Admin')}
            >
              Switch to {role === 'Admin' ? 'Viewer' : 'Admin'}
            </button>
          </div>
        </div>
      </nav>

      <div className="container-fluid px-4 pt-4">
        {/* 1. Dashboard Overview (Summary Cards) */}
        <div className="row g-4 mb-4">
          <div className="col-12 col-md-4">
            <div className="custom-card card p-4 h-100">
              <p className="text-muted mb-1">Total Balance</p>
              <h2 className="fw-bold text-light">${balance.toLocaleString()}</h2>
            </div>
          </div>
          <div className="col-12 col-md-4">
            <div className="custom-card card p-4 h-100">
              <p className="text-muted mb-1">Total Income</p>
              <h2 className="fw-bold text-success">+${totalIncome.toLocaleString()}</h2>
            </div>
          </div>
          <div className="col-12 col-md-4">
            <div className="custom-card card p-4 h-100">
              <p className="text-muted mb-1">Total Expenses</p>
              <h2 className="fw-bold text-danger">-${totalExpense.toLocaleString()}</h2>
            </div>
          </div>
        </div>

        {/* Visualizations & Insights */}
        <div className="row g-4 mb-4">
          {/* Time-Based Viz (CSS Bar Chart) */}
          <div className="col-12 col-lg-6">
            <div className="custom-card card p-4 h-100">
              <h5 className="text-light mb-4">Cash Flow Trend</h5>
              <div className="chart-container d-flex align-items-end justify-content-between h-100 pb-3">
                {/* Mock data for trend visualization */}
                {[40, 70, 30, 90, 50, 100].map((height, i) => (
                  <div key={i} className="chart-bar-wrapper d-flex flex-column align-items-center gap-2">
                    <div className="chart-bar" style={{ height: `${height}%` }}></div>
                    <span className="text-muted small">M{i+1}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Categorical Viz & Insights */}
          <div className="col-12 col-lg-6">
            <div className="row g-4 h-100">
              <div className="col-12">
                <div className="custom-card card p-4 h-100">
                  <h5 className="text-light mb-3">Expenses Breakdown</h5>
                  <div className="d-flex flex-column gap-3">
                    {Object.entries(expensesByCategory).map(([cat, amt]) => (
                      <div key={cat}>
                        <div className="d-flex justify-content-between text-sm mb-1">
                          <span className="text-muted">{cat}</span>
                          <span className="text-light">${amt}</span>
                        </div>
                        <div className="progress custom-progress">
                          <div 
                            className="progress-bar bg-cyan" 
                            style={{ width: `${(amt / totalExpense) * 100}%` }}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              
              <div className="col-12">
                <div className="custom-card card p-4 alert-cyan mb-0">
                  <h6 className="fw-bold mb-2 text-white">💡 Quick Insight</h6>
                  <p className="mb-0 text-sm text-white">
                    Your highest spending category is <strong className="text-light">{highestSpendCategory}</strong>. 
                    Consider reviewing these expenses to increase your savings rate.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Transactions Section */}
        <div className="row">
          <div className="col-12">
            <div className="custom-card card p-4">
              <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-3">
                <h5 className="text-light mb-0">Recent Transactions</h5>
                
                {/* Filters & Actions */}
                <div className="d-flex flex-wrap gap-2">
                  <input 
                    type="text" 
                    placeholder="Search..." 
                    className="custom-input form-control w-auto"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                  <select 
                    className="custom-select form-select w-auto"
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value)}
                  >
                    <option value="All">All Types</option>
                    <option value="Income">Income</option>
                    <option value="Expense">Expense</option>
                  </select>
                  {role === 'Admin' && (
                    <button className="btn custom-btn" onClick={addDummyTransaction}>
                      + Add New
                    </button>
                  )}
                </div>
              </div>

              {/* Table */}
              <div className="table-responsive">
                <table className="table custom-table table-borderless align-middle">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Description</th>
                      <th>Category</th>
                      <th>Amount</th>
                      {role === 'Admin' && <th className="text-end">Actions</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {filteredTransactions.length > 0 ? (
                      filteredTransactions.map((t) => (
                        <tr key={t.id}>
                          <td className="text-muted">{t.date}</td>
                          <td className="text-light fw-medium">{t.desc}</td>
                          <td>
                            <span className="badge custom-badge">{t.category}</span>
                          </td>
                          <td className={t.type === 'Income' ? 'text-success' : 'text-light'}>
                            {t.type === 'Income' ? '+' : '-'}${t.amount}
                          </td>
                          {role === 'Admin' && (
                            <td className="text-end">
                              <button 
                                className="btn btn-sm custom-btn-danger"
                                onClick={() => handleDelete(t.id)}
                              >
                                Delete
                              </button>
                            </td>
                          )}
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={role === 'Admin' ? 5 : 4} className="text-center py-5 text-muted">
                          No transactions found matching your criteria.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FinanceDashboard;