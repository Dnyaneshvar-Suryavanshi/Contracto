import React, { useContext, useState, useEffect } from 'react';
import { DatabaseContext, geoHierarchy } from '../context/DatabaseContext';

export default function Dashboards() {
  const { currentUser } = useContext(DatabaseContext);

  if (!currentUser) return <div style={{ padding: '2rem', textAlign: 'center' }}>Please log in.</div>;

  switch (currentUser.role) {
    case 'admin': return <AdminDashboard />;
    case 'contractor': return <ContractorDashboard />;
    case 'mla': return <MlaDashboard />;
    case 'user':
    default:
      return <CitizenDashboard />;
  }
}

// ----------------------------------------------------
// CITIZEN DASHBOARD
// ----------------------------------------------------
function CitizenDashboard() {
  const { currentUser, requestContractorStatus, complaints, works, fetchWorkDetails } = useContext(DatabaseContext);

  // Filter complaints filed by this user
  const myComplaints = complaints.filter(c => c.reporterAadhaar === currentUser.aadhaarCard);

  const handleApplyContractor = async () => {
    await requestContractorStatus(currentUser.id);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div className="glass-card" style={{ padding: '2rem' }}>
        <h2 style={{ fontSize: '1.75rem', marginBottom: '0.5rem' }}>Citizen Portal</h2>
        <p style={{ color: 'var(--text-secondary)' }}>
          Welcome, {currentUser.username}. You are registered with Aadhaar: <strong>xxxx-xxxx-{currentUser.aadhaarCard.slice(-4)}</strong>.
        </p>

        <div style={{ marginTop: '1.5rem', borderTop: '1px solid var(--border-glass)', paddingTop: '1.5rem' }}>
          {currentUser.status === 'active' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxWidth: '550px' }}>
              <h4 style={{ fontSize: '1.1rem' }}>Interested in undertaking Public Contracts?</h4>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                Apply to elevate your status to an approved Contractor. Admin will inspect your registration and assign a unique Contractor ID upon authorization.
              </p>
              <button className="btn btn-primary" style={{ width: 'fit-content' }} onClick={handleApplyContractor}>
                💼 Apply for Contractor License Status
              </button>
            </div>
          )}

          {currentUser.status === 'pending_contractor' && (
            <div style={{ background: 'var(--color-warning-light)', border: '1px solid var(--color-warning)', padding: '1.25rem', borderRadius: 'var(--radius-sm)', color: 'var(--text-primary)' }}>
              <strong>Status: Application Pending Approval</strong>
              <p style={{ fontSize: '0.9rem', marginTop: '0.25rem', color: 'var(--text-secondary)' }}>
                Your request to become a Contractor is currently under review by the Administrator. Once approved, you will receive a Contractor ID (e.g. CON-xxxx) and can begin bidding on open public works.
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="glass-card" style={{ padding: '2rem' }}>
        <h3 style={{ fontSize: '1.35rem', marginBottom: '1rem' }}>My Registered Quality Complaints ({myComplaints.length})</h3>
        {myComplaints.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {myComplaints.map(c => {
              const workObj = works.find(w => w.id === c.workId);
              return (
                <div key={c.id} className={`complaint-card ${c.status}`}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontWeight: '700' }}>{c.title}</span>
                    <span className={`badge ${c.status === 'resolved' ? 'badge-accent' : 'badge-warning'}`}>
                      {c.status.toUpperCase()}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    Project ID: {c.workId}
                  </div>
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>{c.description}</p>
                </div>
              );
            })}
          </div>
        ) : (
          <p style={{ fontStyle: 'italic', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            You haven't filed any work quality complaints yet.
          </p>
        )}
      </div>
    </div>
  );
}

// ----------------------------------------------------
// CONTRACTOR DASHBOARD
// ----------------------------------------------------
function ContractorDashboard() {
  const { currentUser, works, bids, submitBid, logExpense, uploadProgressReport, fetchWorks } = useContext(DatabaseContext);
  const [activeTab, setActiveTab] = useState('bidding');

  // Load works list when dashboard mounts to show active / bidding works
  useEffect(() => {
    // Fetch default list to show bidding works
    fetchWorks('India', 'Maharashtra', 'Pune', 'Haveli', '');
  }, []);

  const openWorksForBids = works.filter(w => w.status === 'bidding');
  const myAssignedWorks = works.filter(w => w.assignedContractorId === currentUser.contractorId);

  // States for bidding form
  const [biddingWorkId, setBiddingWorkId] = useState('');
  const [bidAmount, setBidAmount] = useState('');
  const [bidProposal, setBidProposal] = useState('');
  const [bidDocument, setBidDocument] = useState('');
  const [bidStatusMsg, setBidStatusMsg] = useState('');

  // States for logging expense
  const [expenseWorkId, setExpenseWorkId] = useState('');
  const [expenseMaterial, setExpenseMaterial] = useState('');
  const [expenseCost, setExpenseCost] = useState('');
  const [expenseMsg, setExpenseMsg] = useState('');

  // States for uploading progress
  const [progressWorkId, setProgressWorkId] = useState('');
  const [progressWeek, setProgressWeek] = useState('1');
  const [progressImg, setProgressImg] = useState('');
  const [progressDesc, setProgressDesc] = useState('');
  const [progressMsg, setProgressMsg] = useState('');

  const progressMockImages = [
    { label: 'Site Cleared & Excavation', url: 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=600&auto=format&fit=crop&q=60' },
    { label: 'Foundation & Steel Work', url: 'https://images.unsplash.com/photo-1581094288338-2314dddb7ecc?w=600&auto=format&fit=crop&q=60' },
    { label: 'Road Tar Pouring', url: 'https://images.unsplash.com/photo-1590069261209-f8e9b8642343?w=600&auto=format&fit=crop&q=60' },
    { label: 'Building Construction', url: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=600&auto=format&fit=crop&q=60' }
  ];

  const handlePlaceBid = async (e) => {
    e.preventDefault();
    if (!biddingWorkId || !bidAmount || !bidProposal || !bidDocument) return;
    
    const res = await submitBid(biddingWorkId, bidAmount, bidProposal, bidDocument);
    if (res.success) {
      setBidStatusMsg('Bid Proposal submitted successfully!');
      setBiddingWorkId('');
      setBidAmount('');
      setBidProposal('');
      setBidDocument('');
      setTimeout(() => setBidStatusMsg(''), 4000);
    } else {
      setBidStatusMsg(`Error: ${res.message}`);
      setTimeout(() => setBidStatusMsg(''), 4000);
    }
  };

  const handleLogExpense = async (e) => {
    e.preventDefault();
    if (!expenseWorkId || !expenseMaterial || !expenseCost) return;
    
    const res = await logExpense(expenseWorkId, expenseMaterial, expenseCost);
    if (res.success) {
      setExpenseMsg('Expense logged in real-time!');
      setExpenseMaterial('');
      setExpenseCost('');
      setTimeout(() => setExpenseMsg(''), 4000);
    }
  };

  const handleUploadProgress = async (e) => {
    e.preventDefault();
    if (!progressWorkId || !progressWeek || !progressDesc) return;
    
    const finalImg = progressImg || progressMockImages[0].url;
    const res = await uploadProgressReport(progressWorkId, progressWeek, finalImg, progressDesc);
    if (res.success) {
      setProgressMsg('Weekly progression report uploaded successfully into PDF!');
      setProgressWeek((Number(progressWeek) + 1).toString());
      setProgressDesc('');
      setProgressImg('');
      setTimeout(() => setProgressMsg(''), 4000);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div className="glass-card" style={{ padding: '2rem' }}>
        <h2 style={{ fontSize: '1.75rem' }}>Contractor Dashboard</h2>
        <div style={{ display: 'flex', gap: '1rem', marginTop: '0.25rem', alignItems: 'center' }}>
          <p style={{ color: 'var(--text-secondary)', margin: 0 }}>
            Welcome, <strong>{currentUser.username}</strong>.
          </p>
          <span className="badge badge-accent">License ID: {currentUser.contractorId}</span>
        </div>

        <div className="tabs-container" style={{ marginTop: '1.5rem' }}>
          <button onClick={() => setActiveTab('bidding')} className={`tab-btn ${activeTab === 'bidding' ? 'active' : ''}`}>
            Open Bidding Works ({openWorksForBids.length})
          </button>
          <button onClick={() => setActiveTab('expenses')} className={`tab-btn ${activeTab === 'expenses' ? 'active' : ''}`}>
            Real-Time Expense Logger
          </button>
          <button onClick={() => setActiveTab('progress')} className={`tab-btn ${activeTab === 'progress' ? 'active' : ''}`}>
            Upload Site Progression
          </button>
        </div>

        {/* TAB 1: BIDDING */}
        {activeTab === 'bidding' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginTop: '1rem' }}>
            <div>
              <h4 style={{ marginBottom: '1rem', fontSize: '1.1rem' }}>Open Public Works for Bidding</h4>
              {openWorksForBids.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {openWorksForBids.map(w => {
                    const alreadyBid = bids.some(b => b.workId.toString() === w.id.toString() && b.contractorId === currentUser.contractorId);
                    return (
                      <div key={w.id} className="glass-card" style={{ padding: '1rem', border: '1px solid var(--border-glass)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <span style={{ fontWeight: '700' }}>{w.title}</span>
                          {alreadyBid && <span className="badge badge-accent" style={{ fontSize: '0.6rem' }}>Bid Submitted</span>}
                        </div>
                        <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: '0.5rem 0' }}>{w.shortDescription}</div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                          <span>Budget Limit: <strong>₹{w.fundAssigned?.toLocaleString('en-IN')}</strong></span>
                          <span>Location: {w.taluka}, {w.district}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p style={{ fontStyle: 'italic', color: 'var(--text-muted)' }}>No public works are currently in bidding phase.</p>
              )}
            </div>

            <div>
              <form onSubmit={handlePlaceBid} className="glass-card" style={{ padding: '1.5rem', background: 'var(--bg-primary)', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <h4 style={{ fontSize: '1.1rem' }}>Submit Contract Bid / Proposal</h4>
                {bidStatusMsg && <div className="badge badge-accent" style={{ padding: '0.5rem', width: '100%', borderRadius: '4px' }}>{bidStatusMsg}</div>}
                
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Select Project</label>
                  <select className="form-select" value={biddingWorkId} onChange={e => setBiddingWorkId(e.target.value)} required>
                    <option value="">Select an open work...</option>
                    {openWorksForBids.map(w => (
                      <option key={w.id} value={w.id}>{w.title} (Budget: ₹{w.fundAssigned?.toLocaleString('en-IN')})</option>
                    ))}
                  </select>
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Bid Price (INR)</label>
                  <input type="number" className="form-input" placeholder="e.g. 14000000" value={bidAmount} onChange={e => setBidAmount(e.target.value)} required />
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Bidding Promises / Project Scope</label>
                  <textarea className="form-textarea" rows="2" placeholder="Outline construction timeline and deliverables..." value={bidProposal} onChange={e => setBidProposal(e.target.value)} required />
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Technical Report / Machine & Material Specifications</label>
                  <textarea className="form-textarea" rows="3" placeholder="Specify concrete grades, binder materials, and inspection quality certificates to be submitted..." value={bidDocument} onChange={e => setBidDocument(e.target.value)} required />
                </div>

                <button type="submit" className="btn btn-primary" style={{ width: 'fit-content', alignSelf: 'flex-end' }}>
                  📤 Send Promises & Technical Documents
                </button>
              </form>
            </div>
          </div>
        )}

        {/* TAB 2: EXPENSES */}
        {activeTab === 'expenses' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '2rem', marginTop: '1rem' }}>
            <div>
              <h4 style={{ marginBottom: '1rem', fontSize: '1.1rem' }}>My Assigned Contracts</h4>
              {myAssignedWorks.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {myAssignedWorks.map(w => (
                    <div key={w.id} className="glass-card" style={{ padding: '1rem', border: '1px solid var(--border-glass)' }}>
                      <div style={{ fontWeight: '700' }}>{w.title}</div>
                      <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{w.shortDescription}</div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginTop: '0.5rem' }}>
                        <span>Budget Limits: ₹{w.fundAssigned?.toLocaleString('en-IN')}</span>
                        <span className="badge badge-accent">Active Contract</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p style={{ fontStyle: 'italic', color: 'var(--text-muted)' }}>You do not have any assigned active contracts currently.</p>
              )}
            </div>

            <div>
              <form onSubmit={handleLogExpense} className="glass-card" style={{ padding: '1.5rem', background: 'var(--bg-primary)', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <h4 style={{ fontSize: '1.1rem' }}>Log Material Expenses (Real-Time Ledger)</h4>
                {expenseMsg && <div className="badge badge-accent" style={{ padding: '0.5rem', width: '100%', borderRadius: '4px' }}>{expenseMsg}</div>}
                
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Select Active Work</label>
                  <select className="form-select" value={expenseWorkId} onChange={e => setExpenseWorkId(e.target.value)} required>
                    <option value="">Select a contract...</option>
                    {myAssignedWorks.map(w => (
                      <option key={w.id} value={w.id}>{w.title}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Material / Resource Description</label>
                  <input type="text" className="form-input" placeholder="e.g. Portland Cement (500 Bags)" value={expenseMaterial} onChange={e => setExpenseMaterial(e.target.value)} required />
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Total Expense Amount (INR)</label>
                  <input type="number" className="form-input" placeholder="e.g. 225000" value={expenseCost} onChange={e => setExpenseCost(e.target.value)} required />
                </div>

                <button type="submit" className="btn btn-accent" style={{ width: 'fit-content', alignSelf: 'flex-end' }}>
                  💰 Log Expense Item
                </button>
              </form>
            </div>
          </div>
        )}

        {/* TAB 3: PROGRESS */}
        {activeTab === 'progress' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '2rem', marginTop: '1rem' }}>
            <div>
              <h4 style={{ marginBottom: '1rem', fontSize: '1.1rem' }}>Progression Upload Requirements</h4>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
                Contractors are mandated to submit weekly visual inspection logs. These uploads are dynamically embedded into the official project progress report PDF, searchable by any inspector or citizen.
              </p>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', background: 'var(--bg-primary)', padding: '0.75rem 1rem', borderRadius: '4px' }}>
                  <span style={{ fontSize: '0.8rem', fontWeight: '700', color: 'var(--text-muted)' }}>RULE 1</span>
                  <span style={{ fontSize: '0.9rem' }}>Pictures must clearly show current construction metrics.</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', background: 'var(--bg-primary)', padding: '0.75rem 1rem', borderRadius: '4px' }}>
                  <span style={{ fontSize: '0.8rem', fontWeight: '700', color: 'var(--text-muted)' }}>RULE 2</span>
                  <span style={{ fontSize: '0.9rem' }}>Include narrative descriptions explaining concrete curing or base grading steps.</span>
                </div>
              </div>
            </div>

            <div>
              <form onSubmit={handleUploadProgress} className="glass-card" style={{ padding: '1.5rem', background: 'var(--bg-primary)', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <h4 style={{ fontSize: '1.1rem' }}>Submit Weekly Progression Inspection</h4>
                {progressMsg && <div className="badge badge-accent" style={{ padding: '0.5rem', width: '100%', borderRadius: '4px' }}>{progressMsg}</div>}

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Select Active Work</label>
                  <select className="form-select" value={progressWorkId} onChange={e => setProgressWorkId(e.target.value)} required>
                    <option value="">Select a contract...</option>
                    {myAssignedWorks.map(w => (
                      <option key={w.id} value={w.id}>{w.title}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Inspection Week Number</label>
                  <input type="number" className="form-input" min="1" value={progressWeek} onChange={e => setProgressWeek(e.target.value)} required />
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Select Site Inspection Photo</label>
                  <select className="form-select" value={progressImg} onChange={e => setProgressImg(e.target.value)}>
                    <option value="">Select a visual update image...</option>
                    {progressMockImages.map(img => (
                      <option key={img.url} value={img.url}>{img.label}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Inspection Narrative Summary</label>
                  <textarea className="form-textarea" rows="3" placeholder="Write description of construction status..." value={progressDesc} onChange={e => setProgressDesc(e.target.value)} required />
                </div>

                <button type="submit" className="btn btn-accent" style={{ width: 'fit-content', alignSelf: 'flex-end' }}>
                  📷 Upload Progression to PDF
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ----------------------------------------------------
// MLA (PEOPLE'S LEADER) DASHBOARD
// ----------------------------------------------------
function MlaDashboard() {
  const { currentUser, proposeWork, works, uploadProgressReport, fetchWorks } = useContext(DatabaseContext);
  const [activeTab, setActiveTab] = useState('propose');

  useEffect(() => {
    fetchWorks('India', 'Maharashtra', 'Pune', 'Haveli', '');
  }, []);

  // Filter works for this MLA
  const mlaWorks = works.filter(w => w.proposedByMlaId === currentUser.mlaId);

  // States for Proposing Work
  const [pTitle, setPTitle] = useState('');
  const [pShortDesc, setPShortDesc] = useState('');
  const [pDesc, setPDesc] = useState('');
  const [pVillage, setPVillage] = useState('');
  const [pFund, setPFund] = useState('');
  const [proposeMsg, setProposeMsg] = useState('');

  // States for Uploading Progress
  const [progressWorkId, setProgressWorkId] = useState('');
  const [progressWeek, setProgressWeek] = useState('1');
  const [progressImg, setProgressImg] = useState('');
  const [progressDesc, setProgressDesc] = useState('');
  const [progressMsg, setProgressMsg] = useState('');

  const progressMockImages = [
    { label: 'Weekly Inspector Audit Survey', url: 'https://images.unsplash.com/photo-1581094288338-2314dddb7ecc?w=600&auto=format&fit=crop&q=60' },
    { label: 'Site Safety inspection', url: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=600&auto=format&fit=crop&q=60' }
  ];

  // Get villages for the MLA's assigned Taluka
  const mlaVillages = geoHierarchy['India']?.['Maharashtra']?.['Pune']?.[currentUser.assignedTaluka] 
    || geoHierarchy['India']?.['Karnataka']?.['Bangalore Urban']?.[currentUser.assignedTaluka] 
    || geoHierarchy['India']?.['Karnataka']?.['Bangalore South']?.[currentUser.assignedTaluka] 
    || geoHierarchy['India']?.['Maharashtra']?.['Mumbai']?.[currentUser.assignedTaluka]
    || [];

  const handleProposeWorkSubmit = async (e) => {
    e.preventDefault();
    if (!pTitle || !pShortDesc || !pDesc || !pVillage || !pFund) return;

    // State mapping based on taluka
    const state = currentUser.assignedTaluka === 'Bangalore East' || currentUser.assignedTaluka === 'Bangalore South' ? 'Karnataka' : 'Maharashtra';
    const district = state === 'Karnataka' ? 'Bangalore Urban' : (currentUser.assignedTaluka === 'Kurla' ? 'Mumbai' : 'Pune');

    const res = await proposeWork(pTitle, pShortDesc, pDesc, 'India', state, district, currentUser.assignedTaluka, pVillage, pFund);
    if (res.success) {
      setProposeMsg('Public Work proposal registered! Waiting for Admin review.');
      setPTitle('');
      setPShortDesc('');
      setPDesc('');
      setPVillage('');
      setPFund('');
      setTimeout(() => setProposeMsg(''), 4000);
    } else {
      setProposeMsg(`Error: ${res.message}`);
      setTimeout(() => setProposeMsg(''), 4000);
    }
  };

  const handleUploadProgress = async (e) => {
    e.preventDefault();
    if (!progressWorkId || !progressWeek || !progressDesc) return;
    
    const finalImg = progressImg || progressMockImages[0].url;
    const res = await uploadProgressReport(progressWorkId, progressWeek, finalImg, progressDesc);
    if (res.success) {
      setProgressMsg('Weekly progression report uploaded successfully by MLA!');
      setProgressWeek((Number(progressWeek) + 1).toString());
      setProgressDesc('');
      setProgressImg('');
      setTimeout(() => setProgressMsg(''), 4000);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div className="glass-card" style={{ padding: '2rem' }}>
        <h2 style={{ fontSize: '1.75rem' }}>People's Leader Dashboard</h2>
        <div style={{ display: 'flex', gap: '1rem', marginTop: '0.25rem', alignItems: 'center' }}>
          <p style={{ color: 'var(--text-secondary)', margin: 0 }}>
            MLA Representative: <strong>{currentUser.username}</strong>
          </p>
          <span className="badge badge-primary">MLA ID: {currentUser.mlaId}</span>
          <span className="badge badge-accent">Jurisdiction: {currentUser.assignedTaluka} Taluka</span>
        </div>

        <div className="tabs-container" style={{ marginTop: '1.5rem' }}>
          <button onClick={() => setActiveTab('propose')} className={`tab-btn ${activeTab === 'propose' ? 'active' : ''}`}>
            Propose Public Work
          </button>
          <button onClick={() => setActiveTab('progress')} className={`tab-btn ${activeTab === 'progress' ? 'active' : ''}`}>
            Upload Progress Audit
          </button>
          <button onClick={() => setActiveTab('works')} className={`tab-btn ${activeTab === 'works' ? 'active' : ''}`}>
            My Proposed Projects ({mlaWorks.length})
          </button>
        </div>

        {/* TAB 1: PROPOSE WORK */}
        {activeTab === 'propose' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: '2rem', marginTop: '1rem' }}>
            <div>
              <h4 style={{ marginBottom: '1rem', fontSize: '1.1rem' }}>Proposing Public Improvements</h4>
              <p style={{ fontSize: '0.95rem', color: 'var(--text-secondary)' }}>
                As an elected leader of {currentUser.assignedTaluka} Taluka, you are responsible for monitoring municipal deficiencies and proposing developmental works (roads, bridges, water supply, schools).
              </p>
              <div style={{ background: 'var(--color-primary-light)', padding: '1rem', borderRadius: '4px', marginTop: '1rem', fontSize: '0.9rem' }}>
                ℹ️ Proposals undergo administrative check for funding limits. Once cleared, the admin lists them for bidding to open licenses.
              </div>
            </div>

            <div>
              <form onSubmit={handleProposeWorkSubmit} className="glass-card" style={{ padding: '1.5rem', background: 'var(--bg-primary)', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <h4 style={{ fontSize: '1.1rem' }}>New Project Specification</h4>
                {proposeMsg && <div className="badge badge-accent" style={{ padding: '0.5rem', width: '100%', borderRadius: '4px' }}>{proposeMsg}</div>}

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Project Title</label>
                  <input type="text" className="form-input" placeholder="e.g. Hadapsar Municipal Health Center" value={pTitle} onChange={e => setPTitle(e.target.value)} required />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Village / City Area</label>
                    <select className="form-select" value={pVillage} onChange={e => setPVillage(e.target.value)} required>
                      <option value="">Select Village...</option>
                      {mlaVillages.map(v => <option key={v} value={v}>{v}</option>)}
                    </select>
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Requested Funds / Budget Limit (INR)</label>
                    <input type="number" className="form-input" placeholder="e.g. 5000000" value={pFund} onChange={e => setPFund(e.target.value)} required />
                  </div>
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Short Description</label>
                  <input type="text" className="form-input" placeholder="e.g. Constructing a 10-bed local clinic building" value={pShortDesc} onChange={e => setPShortDesc(e.target.value)} required />
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Detailed Project Specifications</label>
                  <textarea className="form-textarea" rows="3" placeholder="Outline specific technical deliverables, construction requirements, and inspection milestones..." value={pDesc} onChange={e => setPDesc(e.target.value)} required />
                </div>

                <button type="submit" className="btn btn-primary" style={{ width: 'fit-content', alignSelf: 'flex-end' }}>
                  Propose Development Project
                </button>
              </form>
            </div>
          </div>
        )}

        {/* TAB 2: UPLOAD PROGRESS AUDIT */}
        {activeTab === 'progress' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: '2rem', marginTop: '1rem' }}>
            <div>
              <h4 style={{ marginBottom: '1rem', fontSize: '1.1rem' }}>MLA Progression Audit Mandate</h4>
              <p style={{ fontSize: '0.95rem', color: 'var(--text-secondary)' }}>
                Elected MLAs must conduct regular weekend site audits of active contracts in their Taluka. Your progression inspection logs are compiled directly into the project's PDF records.
              </p>
              <div style={{ background: 'var(--color-warning-light)', border: '1px solid var(--color-warning)', padding: '1rem', borderRadius: '4px', marginTop: '1rem', fontSize: '0.9rem', color: 'var(--text-primary)' }}>
                ⚠️ Falsifying reports or logging incorrect metrics violates transparency rules. Citizen reviews check report accuracy.
              </div>
            </div>

            <div>
              <form onSubmit={handleUploadProgress} className="glass-card" style={{ padding: '1.5rem', background: 'var(--bg-primary)', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <h4 style={{ fontSize: '1.1rem' }}>Submit Weekly Progression Audit</h4>
                {progressMsg && <div className="badge badge-accent" style={{ padding: '0.5rem', width: '100%', borderRadius: '4px' }}>{progressMsg}</div>}

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Select Active Work</label>
                  <select className="form-select" value={progressWorkId} onChange={e => setProgressWorkId(e.target.value)} required>
                    <option value="">Select a contract...</option>
                    {works.filter(w => w.proposedByMlaId === currentUser.mlaId && w.status === 'assigned').map(w => (
                      <option key={w.id} value={w.id}>{w.title}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Inspection Week Number</label>
                  <input type="number" className="form-input" min="1" value={progressWeek} onChange={e => setProgressWeek(e.target.value)} required />
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Select Audit Image</label>
                  <select className="form-select" value={progressImg} onChange={e => setProgressImg(e.target.value)}>
                    <option value="">Select inspection photo...</option>
                    {progressMockImages.map(img => (
                      <option key={img.url} value={img.url}>{img.label}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Audit Narrative Summary</label>
                  <textarea className="form-textarea" rows="3" placeholder="Describe quality measurements, site clearance details, and project velocity checks..." value={progressDesc} onChange={e => setProgressDesc(e.target.value)} required />
                </div>

                <button type="submit" className="btn btn-accent" style={{ width: 'fit-content', alignSelf: 'flex-end' }}>
                  📸 Upload Progress Audit to PDF
                </button>
              </form>
            </div>
          </div>
        )}

        {/* TAB 3: WORKS LIST */}
        {activeTab === 'works' && (
          <div style={{ marginTop: '1rem' }}>
            <h4 style={{ marginBottom: '1.25rem', fontSize: '1.1rem' }}>My Proposed & Assigned Projects</h4>
            {mlaWorks.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {mlaWorks.map(w => (
                  <div key={w.id} className="glass-card" style={{ padding: '1.5rem', border: '1px solid var(--border-glass)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontWeight: '700', fontSize: '1.2rem' }}>{w.title}</span>
                      <span className="badge badge-primary">{w.status.toUpperCase()}</span>
                    </div>
                    <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', margin: '0.5rem 0' }}>{w.description}</div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.9rem', borderTop: '1px solid var(--border-glass)', paddingTop: '0.75rem', marginTop: '0.5rem' }}>
                      <span>Village: <strong>{w.villageOrCity}</strong></span>
                      <span>Assigned Budget: <strong>₹{w.fundAssigned?.toLocaleString('en-IN')}</strong></span>
                      <span>Contractor ID: <strong>{w.assignedContractorId || 'None'}</strong></span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ fontStyle: 'italic', color: 'var(--text-muted)' }}>You haven't proposed any projects yet.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ----------------------------------------------------
// ADMIN DASHBOARD
// ----------------------------------------------------
function AdminDashboard() {
  const { 
    users, 
    works, 
    bids, 
    complaints, 
    approveContractor, 
    assignMla, 
    suspendMla, 
    openWorkForBidding, 
    assignContract, 
    resolveComplaint,
    fetchPendingContractors,
    fetchWorks,
    generateVolumeDataset
  } = useContext(DatabaseContext);

  const [activeTab, setActiveTab] = useState('contractors');
  const [toastMsg, setToastMsg] = useState('');

  // Fetch pending contractor lists or works depending on tab
  useEffect(() => {
    if (activeTab === 'contractors') {
      fetchPendingContractors();
    } else {
      fetchWorks('India', 'Maharashtra', 'Pune', 'Haveli', '');
    }
  }, [activeTab]);

  // Filters for proposed/bids
  const proposedWorks = works.filter(w => w.status === 'proposed');
  const biddingWorks = works.filter(w => w.status === 'bidding');
  const pendingComplaints = complaints.filter(c => c.status === 'pending');

  // States for Assigning MLA
  const [selectedMlaUser, setSelectedMlaUser] = useState('');
  const [selectedMlaTaluka, setSelectedMlaTaluka] = useState('');
  const [mlaMsg, setMlaMsg] = useState('');

  // States for Selection Justification & Contractor awarding
  const [selectionBasisText, setSelectionBasisText] = useState('');
  const [assigningWorkId, setAssigningWorkId] = useState('');
  const [assigningConId, setAssigningConId] = useState('');
  const [assignMsg, setAssignMsg] = useState('');

  const handleMlaAssign = async (e) => {
    e.preventDefault();
    if (!selectedMlaUser || !selectedMlaTaluka) return;

    const success = await assignMla(selectedMlaUser, selectedMlaTaluka);
    if (success) {
      setMlaMsg(`Elections Trigerred & MLA Appointed successfully for ${selectedMlaTaluka} Taluka!`);
    } else {
      setMlaMsg('Error assigning MLA.');
    }
    setSelectedMlaUser('');
    setSelectedMlaTaluka('');
    setTimeout(() => setMlaMsg(''), 5000);
  };

  const handleAssignContract = async (e) => {
    e.preventDefault();
    if (!assigningWorkId || !assigningConId || !selectionBasisText) return;

    const success = await assignContract(assigningWorkId, assigningConId, selectionBasisText);
    if (success) {
      setAssignMsg('Contract successfully awarded. Selected bid details logged under public comparative view.');
      // Refresh list
      fetchWorks('India', 'Maharashtra', 'Pune', 'Haveli', '');
    } else {
      setAssignMsg('Failed to award contract.');
    }
    setAssigningWorkId('');
    setAssigningConId('');
    setSelectionBasisText('');
    setTimeout(() => setAssignMsg(''), 4000);
  };

  // Triggers backend volume generator API and refreshes UI
  const handleGenerateVolumeData = async () => {
    setToastMsg('Running Database Volume Generation Task...');
    const res = await generateVolumeDataset();
    if (res.success) {
      setToastMsg('Success: ' + res.message);
      // Reload works list to display the generated works
      fetchWorks('India', 'Maharashtra', 'Pune', 'Haveli', '');
    } else {
      setToastMsg('Error: ' + res.message);
    }
    setTimeout(() => setToastMsg(''), 5000);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Dynamic Toast Alerts */}
      {toastMsg && <div className="toast-msg">{toastMsg}</div>}

      <div className="glass-card" style={{ padding: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h2 style={{ fontSize: '1.75rem', marginBottom: '0.25rem' }}>Administration Console</h2>
            <p style={{ color: 'var(--text-secondary)' }}>Configure licenses, awards, and regional leader appointments.</p>
          </div>
          {/* HIGH VOLUME GENERATION API - Satifies volume requirement */}
          <button className="btn btn-accent" onClick={handleGenerateVolumeData}>
            ⚡ Inject High-Volume Test Data (MySQL Scale test)
          </button>
        </div>

        <div className="tabs-container" style={{ marginTop: '1.5rem' }}>
          <button onClick={() => setActiveTab('contractors')} className={`tab-btn ${activeTab === 'contractors' ? 'active' : ''}`}>
            Contractor Approvals ({users.length})
          </button>
          <button onClick={() => setActiveTab('mlas')} className={`tab-btn ${activeTab === 'mlas' ? 'active' : ''}`}>
            MLAs & Elections Panel
          </button>
          <button onClick={() => setActiveTab('works')} className={`tab-btn ${activeTab === 'works' ? 'active' : ''}`}>
            MLA Project Review ({proposedWorks.length})
          </button>
          <button onClick={() => setActiveTab('bids')} className={`tab-btn ${activeTab === 'bids' ? 'active' : ''}`}>
            Award Contracts ({biddingWorks.length})
          </button>
          <button onClick={() => setActiveTab('complaints')} className={`tab-btn ${activeTab === 'complaints' ? 'active' : ''}`}>
            Citizens Complaints ({pendingComplaints.length})
          </button>
        </div>

        {/* TAB 1: CONTRACTORS */}
        {activeTab === 'contractors' && (
          <div style={{ marginTop: '1rem' }}>
            <h4 style={{ marginBottom: '1.25rem', fontSize: '1.1rem' }}>Review Contractor Status Requests</h4>
            {users.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {users.map(u => (
                  <div key={u.id} className="glass-card" style={{ padding: '1.5rem', border: '1px solid var(--border-glass)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontWeight: '700', fontSize: '1.1rem' }}>{u.username}</div>
                      <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Email: {u.email}</div>
                      <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                        Aadhaar: <strong>xxxx-xxxx-{u.aadhaarCard.slice(-4)}</strong> (Verified)
                      </div>
                    </div>
                    <button className="btn btn-accent" onClick={() => approveContractor(u.id)}>
                      ✅ Approve & Assign Contractor ID
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ fontStyle: 'italic', color: 'var(--text-muted)' }}>No pending contractor applications.</p>
            )}
          </div>
        )}

        {/* TAB 2: MLAS & ELECTIONS */}
        {activeTab === 'mlas' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '2rem', marginTop: '1rem' }}>
            <div>
              <div className="election-control-panel">
                <h4 style={{ color: 'var(--color-warning)', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  ⚠️ Five-Year Election & Term Suspend Panel
                </h4>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                  Under democratic municipal code, local MLA terms run for 5 years. Trigger deactivation/suspension of any active MLA to clear their seat for new appointments.
                </p>
                <div style={{ background: 'var(--color-danger-light)', padding: '0.75rem', borderRadius: '4px', marginTop: '0.5rem', fontSize: '0.85rem' }}>
                  💡 Use the sidebar location selector to suspend active MLAs. Alternatively, you can assign a citizen to a taluka below, which automatically triggers elections and deactivates the former MLA.
                </div>
              </div>
            </div>

            <div>
              <form onSubmit={handleMlaAssign} className="glass-card" style={{ padding: '1.5rem', background: 'var(--bg-primary)', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <h4 style={{ fontSize: '1.1rem' }}>Appoint New Regional MLA</h4>
                {mlaMsg && <div className="badge badge-warning" style={{ padding: '0.5rem', width: '100%', borderRadius: '4px', textTransform: 'none' }}>{mlaMsg}</div>}

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Input Citizen User ID to Promoted</label>
                  <input type="number" className="form-input" placeholder="e.g. 2 (Look up IDs in backend)" value={selectedMlaUser} onChange={e => setSelectedMlaUser(e.target.value)} required />
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Assign Jurisdiction (Taluka)</label>
                  <select className="form-select" value={selectedMlaTaluka} onChange={e => setSelectedMlaTaluka(e.target.value)} required>
                    <option value="">Select Taluka...</option>
                    <option value="Haveli">Haveli (Pune, MH)</option>
                    <option value="Mulshi">Mulshi (Pune, MH)</option>
                    <option value="Kurla">Kurla (Mumbai, MH)</option>
                    <option value="Bangalore East">Bangalore East (Blr, KA)</option>
                    <option value="Bangalore South">Bangalore South (Blr, KA)</option>
                  </select>
                </div>

                <button type="submit" className="btn btn-primary" style={{ width: 'fit-content', alignSelf: 'flex-end' }}>
                  🗳️ Authorize & Assign MLA Seat
                </button>
              </form>
            </div>
          </div>
        )}

        {/* TAB 3: PROJECT REVIEW */}
        {activeTab === 'works' && (
          <div style={{ marginTop: '1rem' }}>
            <h4 style={{ marginBottom: '1.25rem', fontSize: '1.1rem' }}>Inspect MLA Development Proposals</h4>
            {proposedWorks.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {proposedWorks.map(w => (
                  <div key={w.id} className="glass-card" style={{ padding: '1.5rem', border: '1px solid var(--border-glass)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1.5rem' }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                        <span style={{ fontWeight: '700', fontSize: '1.15rem' }}>{w.title}</span>
                        <span className="badge badge-secondary" style={{ fontSize: '0.65rem' }}>Proposed</span>
                      </div>
                      <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>{w.description}</p>
                      <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                        Location: {w.villageOrCity}, {w.taluka} | Proposing MLA ID: {w.proposedByMlaId} | Funds Required: ₹{w.fundAssigned?.toLocaleString('en-IN')}
                      </div>
                    </div>
                    <button className="btn btn-accent" onClick={() => openWorkForBidding(w.id)}>
                      📣 Open Contract Bidding Phase
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ fontStyle: 'italic', color: 'var(--text-muted)' }}>No pending project proposals to review.</p>
            )}
          </div>
        )}

        {/* TAB 4: AWARD CONTRACTS */}
        {activeTab === 'bids' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1.3fr', gap: '2rem', marginTop: '1rem' }}>
            <div>
              <h4 style={{ marginBottom: '1rem' }}>Projects Open for Bids</h4>
              {biddingWorks.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {biddingWorks.map(w => (
                    <div key={w.id} className="glass-card" style={{ padding: '1.25rem', border: '1px solid var(--border-glass)' }}>
                      <div style={{ fontWeight: '700', fontSize: '1.05rem' }}>{w.title} (ID: {w.id})</div>
                      <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: '0.25rem 0' }}>{w.shortDescription}</div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginTop: '0.5rem', color: 'var(--text-muted)' }}>
                        <span>Region: {w.taluka} Taluka</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p style={{ fontStyle: 'italic', color: 'var(--text-muted)' }}>No works are in the active bidding phase.</p>
              )}
            </div>

            <div>
              <form onSubmit={handleAssignContract} className="glass-card" style={{ padding: '1.5rem', background: 'var(--bg-primary)', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <h4 style={{ fontSize: '1.1rem' }}>Compare & Award Contract</h4>
                {assignMsg && <div className="badge badge-accent" style={{ padding: '0.5rem', width: '100%', borderRadius: '4px' }}>{assignMsg}</div>}

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Input Bidding Project ID</label>
                  <input type="number" className="form-input" placeholder="e.g. 1" value={assigningWorkId} onChange={e => setAssigningWorkId(e.target.value)} required />
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Winning Contractor License ID</label>
                  <input type="text" className="form-input" placeholder="e.g. CON-1001" value={assigningConId} onChange={e => setAssigningConId(e.target.value)} required />
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Award Reason & Comparative Report (Publicly Visible)</label>
                  <textarea 
                    className="form-textarea" 
                    rows="3" 
                    placeholder="State why this contractor was chosen over other bidders (e.g. lowest pricing, better concrete mix grade, safety clearances)..."
                    value={selectionBasisText}
                    onChange={e => setSelectionBasisText(e.target.value)}
                    required
                  />
                </div>

                <button type="submit" className="btn btn-accent" style={{ width: 'fit-content', alignSelf: 'flex-end' }}>
                  🏆 Award Contract License
                </button>
              </form>
            </div>
          </div>
        )}

        {/* TAB 5: COMPLAINTS */}
        {activeTab === 'complaints' && (
          <div style={{ marginTop: '1rem' }}>
            <h4 style={{ marginBottom: '1.25rem', fontSize: '1.1rem' }}>Inspect Citizen Quality Audits</h4>
            {pendingComplaints.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {pendingComplaints.map(c => (
                  <div key={c.id} className="glass-card" style={{ padding: '1.5rem', border: '1px solid var(--border-glass)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1.5rem' }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                        <span style={{ fontWeight: '700', fontSize: '1.15rem' }}>{c.title}</span>
                        <span className="badge badge-warning" style={{ fontSize: '0.65rem' }}>Pending Audit</span>
                      </div>
                      <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                        Work ID: {c.workId}
                      </div>
                      <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>{c.description}</p>
                      <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.5rem', borderTop: '1px dashed var(--border-glass)', paddingTop: '0.5rem' }}>
                        Reporter: {c.reporterName} (Verified Aadhaar: {c.reporterAadhaar}) | Filed at: {new Date(c.timestamp).toLocaleString()}
                      </div>
                    </div>
                    <button className="btn btn-accent" onClick={() => resolveComplaint(c.id)}>
                      ✔️ Mark Resolved (Action Taken)
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ fontStyle: 'italic', color: 'var(--text-muted)' }}>No pending quality audits or citizen complaints.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
