import React, { useState, useContext, useEffect } from 'react';
import { DatabaseContext, geoHierarchy } from '../context/DatabaseContext';
import PdfReport from './PdfReport';

export default function Explorer() {
  const { 
    works, 
    bids, 
    progressUpdates, 
    expenses, 
    complaints, 
    currentUser,
    fileComplaint,
    fetchWorks,
    fetchWorkDetails,
    fetchMlaByTaluka
  } = useContext(DatabaseContext);

  // Geographic selection states
  const [selectedCountry, setSelectedCountry] = useState('India');
  const [selectedState, setSelectedState] = useState('Maharashtra');
  const [selectedDistrict, setSelectedDistrict] = useState('Pune');
  const [selectedTaluka, setSelectedTaluka] = useState('Haveli');
  const [selectedVillage, setSelectedVillage] = useState('');

  // Selected work state
  const [selectedWorkId, setSelectedWorkId] = useState('');

  // Local state for active MLA
  const [activeMla, setActiveMla] = useState(null);

  // PDF report state
  const [activePdfReport, setActivePdfReport] = useState(null);

  // Citizen complaint form states
  const [complaintTitle, setComplaintTitle] = useState('');
  const [complaintDesc, setComplaintDesc] = useState('');
  const [complaintSuccess, setComplaintSuccess] = useState('');

  // Helper arrays based on geographic hierarchy selection
  const countries = Object.keys(geoHierarchy);
  const states = selectedCountry ? Object.keys(geoHierarchy[selectedCountry] || {}) : [];
  const districts = selectedState ? Object.keys(geoHierarchy[selectedCountry]?.[selectedState] || {}) : [];
  const talukas = selectedDistrict ? Object.keys(geoHierarchy[selectedCountry]?.[selectedState]?.[selectedDistrict] || {}) : [];
  const villages = selectedTaluka ? (geoHierarchy[selectedCountry]?.[selectedState]?.[selectedDistrict]?.[selectedTaluka] || []) : [];

  // Effect to load works matching selected location
  useEffect(() => {
    fetchWorks(selectedCountry, selectedState, selectedDistrict, selectedTaluka, selectedVillage);
  }, [selectedCountry, selectedState, selectedDistrict, selectedTaluka, selectedVillage]);

  // Effect to set initial selected work once works list loads
  useEffect(() => {
    if (works.length > 0) {
      // Find if previous selection exists in new list, else select first
      if (!works.some(w => w.id.toString() === selectedWorkId.toString())) {
        setSelectedWorkId(works[0].id.toString());
      }
    } else {
      setSelectedWorkId('');
    }
  }, [works]);

  // Effect to load active MLA for the selected taluka
  useEffect(() => {
    if (selectedTaluka) {
      fetchMlaByTaluka(selectedTaluka).then(res => setActiveMla(res));
    } else {
      setActiveMla(null);
    }
  }, [selectedTaluka]);

  // Effect to load details when a project is selected
  useEffect(() => {
    if (selectedWorkId) {
      fetchWorkDetails(selectedWorkId);
    }
  }, [selectedWorkId]);

  const selectedWork = works.find(w => w.id.toString() === selectedWorkId.toString());

  // Calculate spent total
  const totalSpent = expenses.reduce((sum, exp) => sum + exp.amount, 0);

  // Handle complaint submission
  const handleComplaintSubmit = async (e) => {
    e.preventDefault();
    if (!currentUser || !selectedWork) return;
    if (!complaintTitle || !complaintDesc) return;

    const res = await fileComplaint(selectedWork.id, complaintTitle, complaintDesc);
    if (res.success) {
      setComplaintSuccess('Complaint registered successfully! The public and admin can now view it.');
      setComplaintTitle('');
      setComplaintDesc('');
      // Reload complaints list
      fetchWorkDetails(selectedWork.id);
      setTimeout(() => setComplaintSuccess(''), 4000);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'proposed': return <span className="badge badge-primary">Proposed</span>;
      case 'bidding': return <span className="badge badge-warning">Open for Bidding</span>;
      case 'assigned': return <span className="badge badge-accent">Work In Progress</span>;
      case 'completed': return <span className="badge badge-accent" style={{ background: '#10b981' }}>Completed</span>;
      default: return <span className="badge badge-secondary">{status}</span>;
    }
  };

  return (
    <div className="dashboard-grid">
      {/* LEFT: Geographic Search Explorer */}
      <div className="glass-card explorer-panel">
        <h3 style={{ fontSize: '1.25rem', borderBottom: '1px solid var(--border-glass)', paddingBottom: '0.5rem' }}>
          Select Location
        </h3>
        
        <div className="form-group">
          <label className="form-label">Country</label>
          <select 
            className="form-select" 
            value={selectedCountry} 
            onChange={e => { setSelectedCountry(e.target.value); setSelectedState(''); setSelectedDistrict(''); setSelectedTaluka(''); setSelectedVillage(''); }}
          >
            {countries.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">State</label>
          <select 
            className="form-select" 
            value={selectedState} 
            onChange={e => { setSelectedState(e.target.value); setSelectedDistrict(''); setSelectedTaluka(''); setSelectedVillage(''); }}
            disabled={!selectedCountry}
          >
            <option value="">Select State</option>
            {states.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">District</label>
          <select 
            className="form-select" 
            value={selectedDistrict} 
            onChange={e => { setSelectedDistrict(e.target.value); setSelectedTaluka(''); setSelectedVillage(''); }}
            disabled={!selectedState}
          >
            <option value="">Select District</option>
            {districts.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">Taluka</label>
          <select 
            className="form-select" 
            value={selectedTaluka} 
            onChange={e => { setSelectedTaluka(e.target.value); setSelectedVillage(''); }}
            disabled={!selectedDistrict}
          >
            <option value="">Select Taluka</option>
            {talukas.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">Village / City / Area</label>
          <select 
            className="form-select" 
            value={selectedVillage} 
            onChange={e => setSelectedVillage(e.target.value)}
            disabled={!selectedTaluka}
          >
            <option value="">All Areas</option>
            {villages.map(v => <option key={v} value={v}>{v}</option>)}
          </select>
        </div>

        {/* Selected Taluka's Leader (MLA) Box */}
        {selectedTaluka && (
          <div className="mla-banner" style={{ marginTop: '0.5rem', display: 'flex', flexDirection: 'column', alignItems: 'stretch' }}>
            <h4 style={{ fontSize: '0.9rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              Area Representative (MLA)
            </h4>
            {activeMla ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '0.5rem' }}>
                <div className="mla-avatar">
                  {activeMla.username.charAt(0)}
                </div>
                <div className="mla-info">
                  <div style={{ fontWeight: '700' }}>{activeMla.username}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>ID: {activeMla.mlaId}</div>
                  <div style={{ marginTop: '4px' }}>
                    {activeMla.status === 'active' ? (
                      <span className="badge badge-accent" style={{ fontSize: '0.6rem' }}>Active MLA</span>
                    ) : (
                      <span className="badge badge-danger" style={{ fontSize: '0.6rem' }}>Suspended (Former)</span>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div style={{ fontSize: '0.85rem', fontStyle: 'italic', marginTop: '0.5rem', color: 'var(--text-muted)' }}>
                No active MLA assigned to {selectedTaluka} Taluka.
              </div>
            )}
          </div>
        )}

        <div style={{ borderTop: '1px solid var(--border-glass)', paddingTop: '1rem' }}>
          <h4 style={{ fontSize: '1rem', marginBottom: '0.75rem' }}>Works Found ({works.length})</h4>
          <div className="work-list">
            {works.length > 0 ? (
              works.map(w => (
                <div 
                  key={w.id} 
                  className={`glass-card work-card ${selectedWorkId.toString() === w.id.toString() ? 'selected' : ''}`}
                  onClick={() => setSelectedWorkId(w.id.toString())}
                >
                  <div className="work-card-header">
                    <div className="work-card-title">{w.title}</div>
                  </div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{w.shortDescription}</div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.5rem' }}>
                    <div className="work-card-budget">₹{w.fundAssigned?.toLocaleString('en-IN')}</div>
                    {getStatusBadge(w.status)}
                  </div>
                </div>
              ))
            ) : (
              <div style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.9rem', padding: '1rem' }}>
                No public works listed in this region.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* RIGHT: Public Work Transparency & Audit Dashboard */}
      <div className="glass-card detail-panel">
        {selectedWork ? (
          <>
            {/* 1. Header Details */}
            <div className="detail-header">
              <div>
                <span className="badge badge-primary" style={{ marginBottom: '0.5rem' }}>
                  {selectedWork.villageOrCity} &bull; {selectedWork.taluka} Taluka
                </span>
                <h2 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>{selectedWork.title}</h2>
                <p style={{ color: 'var(--text-secondary)', maxWidth: '750px' }}>
                  {selectedWork.description}
                </p>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.5rem' }}>
                {getStatusBadge(selectedWork.status)}
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>Assigned Budget</div>
                  <div className="work-card-budget" style={{ fontSize: '1.75rem' }}>
                    ₹{selectedWork.fundAssigned?.toLocaleString('en-IN')}
                  </div>
                </div>
              </div>
            </div>

            <div className="detail-meta-grid">
              <div className="meta-item">
                <span className="meta-title">Proposing MLA ID</span>
                <span className="meta-value">
                  {selectedWork.proposedByMlaId || 'N/A'}
                </span>
              </div>
              <div className="meta-item">
                <span className="meta-title">Assigned Contractor</span>
                <span className="meta-value">
                  {selectedWork.assignedContractorId ? (
                    <span style={{ fontWeight: '700' }}>{selectedWork.assignedContractorId}</span>
                  ) : (
                    <span style={{ color: 'var(--color-warning)' }}>No Contractor Assigned</span>
                  )}
                </span>
              </div>
              <div className="meta-item">
                <span className="meta-title">Budget Allocation Spent</span>
                <span className="meta-value">
                  ₹{totalSpent.toLocaleString('en-IN')}{' '}
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    ({selectedWork.fundAssigned ? ((totalSpent / selectedWork.fundAssigned) * 100).toFixed(1) : 0}%)
                  </span>
                </span>
              </div>
            </div>

            {/* 2. Progress Tracker linear bar */}
            {selectedWork.status === 'assigned' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', fontWeight: '600' }}>
                  <span>Fund Utilization Progression</span>
                  <span>
                    ₹{totalSpent?.toLocaleString('en-IN')} Spent / ₹{selectedWork.fundAssigned?.toLocaleString('en-IN')} Assigned
                  </span>
                </div>
                <div style={{ width: '100%', height: '10px', background: 'var(--border-glass)', borderRadius: '9999px', overflow: 'hidden' }}>
                  <div 
                    style={{ 
                      width: `${Math.min(100, (totalSpent / selectedWork.fundAssigned) * 100)}%`, 
                      height: '100%', 
                      background: 'linear-gradient(to right, var(--color-primary), var(--color-accent))', 
                      borderRadius: '9999px',
                      transition: 'width 1s ease'
                    }} 
                  />
                </div>
              </div>
            )}

            {/* 3. Contractor Selection Transparency & Document Comparison */}
            <div style={{ borderTop: '1px solid var(--border-glass)', paddingTop: '1.5rem' }}>
              <h3 style={{ fontSize: '1.35rem', marginBottom: '1rem' }}>
                Contractor Bidding & Comparison Report
              </h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
                Below are the details of the contractors who bid for this work. Compare their technical document reports, pricing, and view the justification report entered by the Admin.
              </p>

              {bids.length > 0 ? (
                <>
                  <div className="comparison-report-grid">
                    {bids.map(b => {
                      const isWinner = selectedWork.assignedContractorId === b.contractorId;
                      return (
                        <div key={b.id} className={`comparison-card ${isWinner ? 'winner' : ''}`}>
                          {isWinner && <div className="winner-ribbon">Assigned Winner</div>}
                          <div style={{ fontWeight: '700', fontSize: '1.1rem', color: 'var(--text-primary)' }}>
                            {b.contractorName}
                          </div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                            ID: {b.contractorId}
                          </div>
                          <div style={{ marginTop: '0.75rem', fontFamily: 'var(--font-display)', fontWeight: '700', fontSize: '1.35rem', color: 'var(--color-primary)' }}>
                            ₹{b.amountBid?.toLocaleString('en-IN')}
                          </div>
                          <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.5rem', fontStyle: 'italic' }}>
                            "{b.proposalDetails}"
                          </div>
                          <div style={{ marginTop: '1rem', borderTop: '1px dashed var(--border-glass)', paddingTop: '0.75rem' }}>
                            <div style={{ fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
                              Technical Document Submission
                            </div>
                            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.25rem', whiteSpace: 'pre-line' }}>
                              {b.documentReport}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {selectedWork.selectionBasis && (
                    <div className="glass-card" style={{ background: 'var(--color-accent-light)', borderColor: 'var(--color-accent)', padding: '1rem', marginTop: '1.25rem', borderRadius: 'var(--radius-sm)' }}>
                      <div style={{ fontWeight: '700', color: 'var(--color-accent)', fontSize: '0.9rem', textTransform: 'uppercase', marginBottom: '0.25rem' }}>
                        Selection Approval Justification Report (Admin Verified)
                      </div>
                      <p style={{ fontSize: '0.95rem', color: 'var(--text-primary)', fontStyle: 'italic' }}>
                        "{selectedWork.selectionBasis}"
                      </p>
                    </div>
                  )}
                </>
              ) : (
                <div style={{ padding: '1.5rem', background: 'var(--bg-primary)', border: '1px dashed var(--border-glass)', borderRadius: 'var(--radius-sm)', textAlign: 'center', fontStyle: 'italic', color: 'var(--text-muted)' }}>
                  No bids have been submitted/recorded for this work yet.
                </div>
              )}
            </div>

            {/* 4. Weekly progression reports (Simulated PDFs) */}
            <div style={{ borderTop: '1px solid var(--border-glass)', paddingTop: '1.5rem' }}>
              <h3 style={{ fontSize: '1.35rem', marginBottom: '1rem' }}>
                Weekly Site Progression Timeline (PDF Verification)
              </h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
                Every weekend, the assigned contractor and local people's leader (MLA) are required to upload site progress pictures. Anyone can click on a card to load the official signed progression PDF document.
              </p>

              {progressUpdates.length > 0 ? (
                <div className="timeline">
                  {progressUpdates.map(rep => {
                    const isMla = rep.reporterRole === 'mla';
                    return (
                      <div key={rep.id} className="timeline-item">
                        <div className={`timeline-marker ${isMla ? 'mla' : ''}`}>
                          {rep.weekNumber}
                        </div>
                        <div className="timeline-content glass-card">
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.5rem' }}>
                            <div>
                              <span style={{ fontWeight: '700', fontSize: '1.05rem' }}>
                                Week {rep.weekNumber} Progress Report
                              </span>
                              <span className="badge badge-secondary" style={{ fontSize: '0.65rem', marginLeft: '0.75rem', verticalAlign: 'middle' }}>
                                Filed by {isMla ? 'MLA' : 'Contractor'}
                              </span>
                            </div>
                            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                              {new Date(rep.timestamp).toLocaleDateString()}
                            </span>
                          </div>

                          <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
                            <div style={{ width: '120px', height: '80px', flexShrink: 0, borderRadius: '4px', overflow: 'hidden', border: '1px solid var(--border-glass)' }}>
                              <img 
                                src={rep.imageUrl} 
                                alt="Progress thumbnail" 
                                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                onError={(e) => {
                                  e.target.src = "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=500&auto=format&fit=crop&q=60";
                                }}
                              />
                            </div>
                            <div style={{ flex: 1 }}>
                              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', display: '-webkit-box', WebkitLineClamp: '2', WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                                {rep.statusDescription}
                              </p>
                              <button 
                                className="btn btn-secondary" 
                                style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem', marginTop: '0.5rem' }}
                                onClick={() => setActivePdfReport({ work: selectedWork, report: rep })}
                              >
                                📄 View Progression PDF Report
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div style={{ padding: '1.5rem', background: 'var(--bg-primary)', border: '1px dashed var(--border-glass)', borderRadius: 'var(--radius-sm)', textAlign: 'center', fontStyle: 'italic', color: 'var(--text-muted)' }}>
                  No progression records have been uploaded for this work.
                </div>
              )}
            </div>

            {/* 5. Real-time material expense logs */}
            <div style={{ borderTop: '1px solid var(--border-glass)', paddingTop: '1.5rem' }}>
              <h3 style={{ fontSize: '1.35rem', marginBottom: '1rem' }}>
                Real-Time Material & Funds Ledger
              </h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
                To maintain budget integrity, the contractor logs every material expense in real-time. Citizens can inspect this ledger anytime.
              </p>

              {expenses.length > 0 ? (
                <div className="expense-section">
                  <div className="expense-total">
                    <span style={{ fontSize: '1rem', color: 'var(--text-muted)', display: 'block', fontWeight: '500' }}>
                      TOTAL EXPENDITURE LOGGED
                    </span>
                    ₹{totalSpent?.toLocaleString('en-IN')}
                  </div>
                  <div style={{ overflowX: 'auto' }}>
                    <table className="expense-table">
                      <thead>
                        <tr>
                          <th>Date</th>
                          <th>Material / Work Item</th>
                          <th style={{ textAlign: 'right' }}>Amount Paid</th>
                        </tr>
                      </thead>
                      <tbody>
                        {expenses.map(e => (
                          <tr key={e.id}>
                            <td>{e.date}</td>
                            <td style={{ fontWeight: '500' }}>{e.materialName}</td>
                            <td style={{ textAlign: 'right' }} className="expense-amount">
                              ₹{e.amount?.toLocaleString('en-IN')}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <div style={{ padding: '1.5rem', background: 'var(--bg-primary)', border: '1px dashed var(--border-glass)', borderRadius: 'var(--radius-sm)', textAlign: 'center', fontStyle: 'italic', color: 'var(--text-muted)' }}>
                  No expenses have been logged for this work yet.
                </div>
              )}
            </div>

            {/* 6. Citizens Feedback & Complaints Panel */}
            <div style={{ borderTop: '1px solid var(--border-glass)', paddingTop: '1.5rem', paddingBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.35rem', marginBottom: '1rem' }}>
                Citizen Feedback & Work Quality Complaints
              </h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
                If you observe poor workmanship, duplicate material utilization, or unethical culture, you can file a complaint. **A valid 12-digit Aadhaar Card registration is required** for validation.
              </p>

              {currentUser ? (
                <form onSubmit={handleComplaintSubmit} style={{ background: 'var(--bg-primary)', padding: '1.5rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-glass)', display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1.5rem' }}>
                  <h4 style={{ fontSize: '1rem' }}>File a Work Integrity Complaint</h4>
                  
                  {complaintSuccess && (
                    <div className="badge badge-accent" style={{ padding: '0.5rem 1rem', width: '100%', borderRadius: '4px' }}>
                      {complaintSuccess}
                    </div>
                  )}

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label">Complainant Name</label>
                      <input type="text" className="form-input" value={currentUser.username} disabled style={{ opacity: 0.8 }} />
                    </div>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label">Aadhaar Card (Verified Profile)</label>
                      <input type="text" className="form-input" value={currentUser.aadhaarCard} disabled style={{ opacity: 0.8 }} />
                    </div>
                  </div>

                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Complaint Subject / Work Item</label>
                    <input 
                      type="text" 
                      className="form-input" 
                      placeholder="e.g. Duplicate asphalt binder used in sector 4" 
                      value={complaintTitle}
                      onChange={e => setComplaintTitle(e.target.value)}
                      required
                    />
                  </div>

                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Detailed Description of Work Defect</label>
                    <textarea 
                      className="form-textarea" 
                      rows="3" 
                      placeholder="Explain details of the defect, duplicate material usage, or safety issues..."
                      value={complaintDesc}
                      onChange={e => setComplaintDesc(e.target.value)}
                      required
                    />
                  </div>

                  <button type="submit" className="btn btn-danger" style={{ width: 'fit-content', alignSelf: 'flex-end' }}>
                    ⚠️ Submit Formal Complaint
                  </button>
                </form>
              ) : (
                <div style={{ background: 'var(--color-warning-light)', border: '1px solid var(--color-warning)', padding: '1rem', borderRadius: 'var(--radius-sm)', marginBottom: '1.5rem', textAlign: 'center', fontSize: '0.9rem' }}>
                  🔒 You must log in to submit a complaint. Login details will auto-attach your verified Aadhaar Card record.
                </div>
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <h4 style={{ fontSize: '1rem' }}>Active Citizen Complaints ({complaints.length})</h4>
                {complaints.length > 0 ? (
                  complaints.map(c => (
                    <div key={c.id} className={`complaint-card ${c.status}`}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontWeight: '700', fontSize: '1.05rem' }}>{c.title}</span>
                        <span className={`badge ${c.status === 'resolved' ? 'badge-accent' : 'badge-warning'}`}>
                          {c.status.toUpperCase()}
                        </span>
                      </div>
                      <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{c.description}</p>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.75rem', color: 'var(--text-muted)', borderTop: '1px dashed var(--border-glass)', paddingTop: '0.5rem', marginTop: '0.25rem' }}>
                        <span>Filed by: {c.reporterName} (Aadhaar: xxxx-xxxx-{c.reporterAadhaar.slice(-4)})</span>
                        <span>{new Date(c.timestamp).toLocaleString()}</span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div style={{ textAlign: 'center', fontStyle: 'italic', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                    No citizen complaints recorded for this project.
                  </div>
                )}
              </div>
            </div>
          </>
        ) : (
          <div style={{ height: '400px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '1rem', color: 'var(--text-muted)' }}>
            <svg style={{ width: '64px', height: '64px', opacity: 0.5 }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <circle cx="12" cy="12" r="10" />
              <path d="M12 8v4M12 16h.01" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <p style={{ fontWeight: '500' }}>Please select a public work to inspect transparency files.</p>
          </div>
        )}
      </div>

      {/* PDF Simulation Overlay Modal */}
      {activePdfReport && (
        <PdfReport 
          work={activePdfReport.work} 
          report={activePdfReport.report} 
          onClose={() => setActivePdfReport(null)} 
        />
      )}
    </div>
  );
}
