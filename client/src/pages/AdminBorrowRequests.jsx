
import { useEffect, useMemo, useState } from 'react';
import api from '../services/api';

function AdminBorrowRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [updatingId, setUpdatingId] = useState(null);
  const [dueDates, setDueDates] = useState({});
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const fetchRequests = async () => {
    try {
      setError('');

      const response = await api.get(
        '/borrow-requests/admin/borrow-requests'
      );

      const data = response.data;
      setRequests(Array.isArray(data) ? data : data.data || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Failed to load borrowing requests.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const updateStatus = async (id, status) => {
    setError('');
    setMessage('');

    const payload = { status };

    if (status === 'APPROVED') {
      const dueDate = dueDates[id];

      if (!dueDate) {
        setError('Please select a due date before approving.');
        return;
      }

      payload.dueDate = dueDate;
    }

    setUpdatingId(id);

    try {
      await api.patch(
        `/borrow-requests/admin/borrow-requests/${id}`,
        payload
      );

      setMessage(`Request successfully updated to ${status}.`);
      await fetchRequests();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Failed to update borrowing request.'
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const counts = useMemo(() => ({
    requested: requests.filter((r) => r.status === 'REQUESTED').length,
    approved: requests.filter((r) => r.status === 'APPROVED').length,
    borrowed: requests.filter((r) => r.status === 'BORROWED').length,
    returned: requests.filter((r) => r.status === 'RETURNED').length,
  }), [requests]);

  const filteredRequests = useMemo(() => {
    return requests.filter((request) => {
      const matchesStatus =
        statusFilter === 'ALL' || request.status === statusFilter;

      const searchText = search.toLowerCase();

      const matchesSearch =
        (request.user?.name || '').toLowerCase().includes(searchText) ||
        (request.book?.title || '').toLowerCase().includes(searchText);

      return matchesStatus && matchesSearch;
    });
  }, [requests, search, statusFilter]);

  const formatDate = (date) => {
    if (!date) return '—';

    return new Date(date).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const getStatusClass = (status) => {
    return `borrow-status ${status.toLowerCase()}`;
  };

  if (loading) {
    return (
      <main className="borrow-admin-page">
        <p>Loading borrowing requests...</p>
      </main>
    );
  }

  return (
    <main className="borrow-admin-page">
      <div className="borrow-page-heading">
        <div>
          <span className="borrow-eyebrow">LIBRARY MANAGEMENT</span>
          <h1>Borrowing Requests</h1>
          <p>
            Review patron requests, manage book circulation and track returns.
          </p>
        </div>

        <button
          className="borrow-refresh-button"
          onClick={fetchRequests}
        >
          Refresh Requests
        </button>
      </div>

      {message && (
        <div className="borrow-alert success">{message}</div>
      )}

      {error && (
        <div className="borrow-alert error">{error}</div>
      )}

      {/* Summary cards */}
      <section className="borrow-summary-grid">
        <div className="borrow-summary-card">
          <span className="summary-label">Pending Requests</span>
          <strong>{counts.requested}</strong>
          <span className="summary-description">
            Awaiting librarian review
          </span>
        </div>

        <div className="borrow-summary-card">
          <span className="summary-label">Approved</span>
          <strong>{counts.approved}</strong>
          <span className="summary-description">
            Ready for collection
          </span>
        </div>

        <div className="borrow-summary-card">
          <span className="summary-label">Currently Borrowed</span>
          <strong>{counts.borrowed}</strong>
          <span className="summary-description">
            Books with patrons
          </span>
        </div>

        <div className="borrow-summary-card">
          <span className="summary-label">Returned</span>
          <strong>{counts.returned}</strong>
          <span className="summary-description">
            Completed borrowings
          </span>
        </div>
      </section>

      {/* Request management */}
      <section className="borrow-requests-panel">
        <div className="borrow-panel-heading">
          <div>
            <h2>Request Management</h2>
            <p>
              {filteredRequests.length} of {requests.length} requests
            </p>
          </div>
        </div>

        <div className="borrow-toolbar">
          <div className="borrow-search">
            <span>⌕</span>
            <input
              type="search"
              placeholder="Search patron or book title..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            className="borrow-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="ALL">All statuses</option>
            <option value="REQUESTED">Pending</option>
            <option value="APPROVED">Approved</option>
            <option value="BORROWED">Borrowed</option>
            <option value="RETURNED">Returned</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        </div>

        {filteredRequests.length === 0 ? (
          <div className="borrow-empty-state">
            <div className="borrow-empty-icon">▤</div>
            <h3>No requests found</h3>
            <p>
              {requests.length === 0
                ? 'There are no borrowing requests yet.'
                : 'Try changing your search or status filter.'}
            </p>
          </div>
        ) : (
          <div className="borrow-table-wrapper">
            <table className="borrow-requests-table">
              <thead>
                <tr>
                  <th>Patron</th>
                  <th>Book</th>
                  <th>Request Date</th>
                  <th>Fine</th>
                  <th>Status</th>
                  <th>Manage Request</th>
                </tr>
              </thead>

              <tbody>
                {filteredRequests.map((request) => (
                  <tr key={request.id}>
                    <td>
                      <div className="borrow-patron">
                        <div className="patron-avatar">
                          {(request.user?.name || 'P')
                            .charAt(0)
                            .toUpperCase()}
                        </div>

                        <div>
                          <strong>
                            {request.user?.name || 'Unknown patron'}
                          </strong>
                          <small>Patron #{request.user?.id || '—'}</small>
                        </div>
                      </div>
                    </td>

                    <td>
                      <div className="borrow-book">
                        <strong>
                          {request.book?.title || 'Unknown book'}
                        </strong>
                        <small>
                          Book ID: {request.book?.id || '—'}
                        </small>
                      </div>
                    </td>

                    <td>{formatDate(request.requestDate)}</td>

                    <td>
                      <strong className="borrow-fine">
                        KSh {Number(request.fineAmount || 0).toFixed(2)}
                      </strong>
                    </td>

                    <td>
                      <span className={getStatusClass(request.status)}>
                        {request.status}
                      </span>
                    </td>

                    <td>
                      <div className="borrow-row-actions">
                        {request.status === 'REQUESTED' && (
                          <>
                            <input
                              className="borrow-due-date"
                              type="date"
                              aria-label={`Due date for ${request.book?.title || 'book'}`}
                              min={
                                new Date(Date.now() + 86400000)
                                  .toISOString()
                                  .split('T')[0]
                              }
                              value={dueDates[request.id] || ''}
                              onChange={(e) =>
                                setDueDates({
                                  ...dueDates,
                                  [request.id]: e.target.value,
                                })
                              }
                            />

                            <button
                              className="borrow-action approve"
                              disabled={updatingId === request.id}
                              onClick={() =>
                                updateStatus(request.id, 'APPROVED')
                              }
                            >
                              {updatingId === request.id
                                ? 'Updating...'
                                : 'Approve'}
                            </button>

                            <button
                              className="borrow-action reject"
                              disabled={updatingId === request.id}
                              onClick={() =>
                                updateStatus(request.id, 'CANCELLED')
                              }
                            >
                              Cancel
                            </button>
                          </>
                        )}

                        {request.status === 'APPROVED' && (
                          <button
                            className="borrow-action mark-borrowed"
                            disabled={updatingId === request.id}
                            onClick={() =>
                              updateStatus(request.id, 'BORROWED')
                            }
                          >
                            {updatingId === request.id
                              ? 'Updating...'
                              : 'Mark Borrowed'}
                          </button>
                        )}

                        {request.status === 'BORROWED' && (
                          <button
                            className="borrow-action mark-returned"
                            disabled={updatingId === request.id}
                            onClick={() =>
                              updateStatus(request.id, 'RETURNED')
                            }
                          >
                            {updatingId === request.id
                              ? 'Updating...'
                              : 'Mark Returned'}
                          </button>
                        )}

                        {['RETURNED', 'CANCELLED'].includes(
                          request.status
                        ) && (
                          <span className="borrow-completed">
                            Completed
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}

export default AdminBorrowRequests;
