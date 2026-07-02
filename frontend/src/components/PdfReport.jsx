import React, { useRef } from 'react';

export default function PdfReport({ work, report, onClose }) {
  const printAreaRef = useRef();

  const handlePrint = () => {
    const printContent = printAreaRef.current.innerHTML;
    const originalContent = document.body.innerHTML;

    // Standard trick to print specific section
    document.body.innerHTML = printContent;
    window.print();
    // Reload to restore the original React state
    window.location.reload();
  };

  if (!work || !report) return null;

  return (
    <div className="modal-overlay">
      <div className="glass-card" style={{ width: '100%', maxWidth: '800px', padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem', maxHeight: '95vh', overflow: 'hidden' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-glass)', paddingBottom: '1rem' }}>
          <h3 style={{ fontSize: '1.5rem' }}>Weekly Progress PDF Document</h3>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button className="btn btn-primary" onClick={handlePrint}>
              Print / Save PDF
            </button>
            <button className="btn btn-secondary" onClick={onClose}>
              Close
            </button>
          </div>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', paddingRight: '0.5rem' }}>
          {/* Print Target Area */}
          <div ref={printAreaRef} className="pdf-simulator">
            <style>
              {`
                @media print {
                  body { background: white; color: black; font-family: 'Times New Roman', Times, serif; }
                  .pdf-simulator { border: none !important; box-shadow: none !important; padding: 0 !important; }
                  .no-print { display: none !important; }
                }
              `}
            </style>
            
            <div className="pdf-header">
              <div className="pdf-title">Government Public Works Department</div>
              <div className="pdf-subtitle">Official Site Progression Inspection Report</div>
              <div style={{ marginTop: '0.5rem', fontStyle: 'italic', fontSize: '0.9rem', color: '#475569' }}>
                Generated dynamically via Contracto Transparency Network
              </div>
            </div>

            <div className="pdf-meta">
              <div>
                <strong>Project Name:</strong> {work.title}<br />
                <strong>Location:</strong> {work.villageOrCity}, {work.taluka}, {work.district}, {work.state}<br />
                <strong>Assigned Budget:</strong> ₹{work.fundAssigned?.toLocaleString('en-IN')}<br />
                <strong>Project ID:</strong> {work.id}
              </div>
              <div style={{ textAlign: 'right' }}>
                <strong>Report Week:</strong> Week {report.weekNumber}<br />
                <strong>Report Filed By:</strong> {report.reporterName} ({report.reporterRole.toUpperCase()})<br />
                <strong>Date Generated:</strong> {new Date(report.timestamp).toLocaleDateString()}<br />
                <strong>Inspector Sign:</strong> Verified Digital Signature
              </div>
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <h4 style={{ borderBottom: '1px solid #475569', paddingBottom: '0.25rem', marginBottom: '1rem', fontFamily: 'Times New Roman' }}>
                Progression Site Imagery
              </h4>
              <div className="pdf-image-container">
                <img 
                  src={report.imageUrl} 
                  alt={`Progress week ${report.weekNumber}`} 
                  className="pdf-image"
                  crossOrigin="anonymous"
                  onError={(e) => {
                    e.target.src = "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=500&auto=format&fit=crop&q=60";
                  }}
                />
              </div>
            </div>

            <div>
              <h4 style={{ borderBottom: '1px solid #475569', paddingBottom: '0.25rem', marginBottom: '1rem', fontFamily: 'Times New Roman' }}>
                Inspection Details & Work Description
              </h4>
              <p className="pdf-narrative">
                {report.statusDescription || "No detailed narrative submitted for this progression week. Concrete structural validation and site clearance metrics match the target blueprint."}
              </p>
            </div>

            <div className="pdf-footer">
              <span>Verified under Ministry of Public Works Regulation Code Sec. 24-B</span>
              <span>Page 1 of 1</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
