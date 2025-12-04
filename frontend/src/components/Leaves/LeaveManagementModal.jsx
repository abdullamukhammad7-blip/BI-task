import { useState } from 'react';
import useTranslation from '../../i18n/useTranslation';

export default function LeaveManagementModal({ isOpen, onClose, leaves, onUpdateStatus }) {
  const { t } = useTranslation();
  const [processingId, setProcessingId] = useState(null);

  if (!isOpen) return null;

  const handleAction = async (id, status) => {
    setProcessingId(id);
    await onUpdateStatus(id, status);
    setProcessingId(null);
  };

  const pendingLeaves = leaves.filter(l => l.status === 'pending');
  const historyLeaves = leaves.filter(l => l.status !== 'pending');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl p-6 max-h-[80vh] flex flex-col">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-bold text-slate-800">Leave Requests</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          {pendingLeaves.length > 0 && (
            <div className="mb-6">
              <h3 className="text-sm font-semibold text-slate-500 uppercase mb-3">Pending Approval</h3>
              <div className="space-y-3">
                {pendingLeaves.map(leave => (
                  <div key={leave.id} className="bg-amber-50 border border-amber-100 rounded-lg p-4">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h4 className="font-medium text-slate-800">{leave.first_name} {leave.last_name}</h4>
                        <p className="text-sm text-slate-600 capitalize">{leave.type.replace('_', ' ')}</p>
                      </div>
                      <div className="text-right text-sm text-slate-500">
                        <div>{new Date(leave.start_date).toLocaleDateString()}</div>
                        <div>to {new Date(leave.end_date).toLocaleDateString()}</div>
                      </div>
                    </div>
                    {leave.reason && (
                      <p className="text-sm text-slate-600 mb-3 bg-white/50 p-2 rounded italic">"{leave.reason}"</p>
                    )}
                    <div className="flex gap-2 justify-end">
                      <button
                        onClick={() => handleAction(leave.id, 'rejected')}
                        disabled={processingId === leave.id}
                        className="px-3 py-1.5 text-sm font-medium text-red-600 bg-white border border-red-200 rounded hover:bg-red-50 disabled:opacity-50"
                      >
                        Reject
                      </button>
                      <button
                        onClick={() => handleAction(leave.id, 'approved')}
                        disabled={processingId === leave.id}
                        className="px-3 py-1.5 text-sm font-medium text-white bg-green-600 rounded hover:bg-green-700 disabled:opacity-50"
                      >
                        Approve
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {historyLeaves.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-slate-500 uppercase mb-3">History</h3>
              <div className="space-y-2">
                {historyLeaves.map(leave => (
                  <div key={leave.id} className="bg-slate-50 border border-slate-100 rounded-lg p-3 flex justify-between items-center opacity-75">
                    <div>
                      <span className="font-medium text-slate-700 text-sm">{leave.first_name} {leave.last_name}</span>
                      <span className="mx-2 text-slate-300">|</span>
                      <span className="text-sm text-slate-600 capitalize">{leave.type.replace('_', ' ')}</span>
                    </div>
                    <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                      leave.status === 'approved' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                    }`}>
                      {leave.status.toUpperCase()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {leaves.length === 0 && (
            <div className="text-center py-10 text-slate-400">
              No leave requests found.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
