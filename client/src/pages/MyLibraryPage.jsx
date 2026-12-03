import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

function MyLibraryPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const user = JSON.parse(localStorage.getItem("user") || "null");

  useEffect(() => {
    const fetchMyRequests = async () => {
      try {
        const response = await api.get("/borrow-requests/my-requests");

        setRequests(
          Array.isArray(response.data)
            ? response.data
            : response.data.data || [],
        );
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load your library records.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchMyRequests();
  }, []);

  const summary = useMemo(() => {
    const today = new Date();

    const borrowed = requests.filter(
      (request) => request.status === "BORROWED",
    );

    const pending = requests.filter(
      (request) => request.status === "REQUESTED",
    );

    const approved = requests.filter(
      (request) => request.status === "APPROVED",
    );

    const overdue = borrowed.filter(
      (request) => request.dueDate && new Date(request.dueDate) < today,
    );

    const dueSoon = borrowed.filter((request) => {
      if (!request.dueDate) return false;

      const dueDate = new Date(request.dueDate);
      const daysRemaining = (dueDate - today) / (1000 * 60 * 60 * 24);

      return daysRemaining >= 0 && daysRemaining <= 3;
    });

    const fines = requests.reduce(
      (total, request) => total + Number(request.fineAmount || 0),
      0,
    );

    return {
      borrowed: borrowed.length,
      pending: pending.length,
      approved: approved.length,
      overdue: overdue.length,
      dueSoon: dueSoon.length,
      fines,
    };
  }, [requests]);

  const borrowedBooks = requests.filter(
    (request) => request.status === "BORROWED",
  );

  const recentRequests = requests.slice(0, 5);

  const getStatusClass = (status) => {
    return `patron-status patron-status-${status.toLowerCase()}`;
  };

  if (loading) {
    return <main className="my-library-page">Loading your library...</main>;
  }

  if (error) {
    return (
      <main className="my-library-page">
        <p className="patron-error">{error}</p>
      </main>
    );
  }

  return (
    <main className="my-library-page">
      <section className="patron-welcome">
        <div>
          <p className="patron-eyebrow">STUDENT LIBRARY PORTAL</p>
          <h1>My Library</h1>
          <p>
            Welcome back, {user?.name || "Reader"}. Here's an overview of your
            library activity.
          </p>
        </div>

        <Link to="/" className="patron-browse-button">
          Explore Books
        </Link>
      </section>
      <section className="patron-panel patron-profile">
        <div className="patron-panel-heading">
          <div>
            <h2>My Profile</h2>
            <p>Your library account information</p>
          </div>
        </div>

        <div className="patron-profile-details">
          <div>
            <span>Full Name</span>
            <strong>{user?.name || "Not available"}</strong>
          </div>

          <div>
            <span>Email Address</span>
            <strong>{user?.email || "Not available"}</strong>
          </div>

          <div>
            <span>Account Type</span>
            <strong>Student / Patron</strong>
          </div>
        </div>

        <div className="patron-profile-links">
          <Link to="/reading-list">My Reading List</Link>
          <Link to="/spaces/booking">Book a Study Space</Link>
        </div>
      </section>

      <section className="patron-summary-grid">
        <div className="patron-summary-card">
          <span>Currently Borrowed</span>
          <strong>{summary.borrowed}</strong>
          <small>Books in your possession</small>
        </div>

        <div className="patron-summary-card">
          <span>Pending Approval</span>
          <strong>{summary.pending}</strong>
          <small>Waiting for librarian review</small>
        </div>

        <div className="patron-summary-card">
          <span>Approved Requests</span>
          <strong>{summary.approved}</strong>
          <small>Awaiting book collection</small>
        </div>

        <div className="patron-summary-card">
          <span>Due Soon</span>
          <strong>{summary.dueSoon}</strong>
          <small>Due within the next 3 days</small>
        </div>

        <div className="patron-summary-card">
          <span>Overdue Books</span>
          <strong>{summary.overdue}</strong>
          <small>Past their due date</small>
        </div>

        <div className="patron-summary-card">
          <span>Outstanding Fines</span>
          <strong>KSh {summary.fines.toFixed(2)}</strong>
          <small>Total recorded fines</small>
        </div>
      </section>

      <section className="patron-content-grid">
        <div className="patron-panel">
          <div className="patron-panel-heading">
            <div>
              <h2>My Borrowed Books</h2>
              <p>Books currently issued to you</p>
            </div>
          </div>

          {borrowedBooks.length === 0 ? (
            <div className="patron-empty">
              <span>📚</span>
              <h3>No books currently borrowed</h3>
              <p>
                Your borrowed books will appear here once a librarian issues
                them to you.
              </p>
              <Link to="/">Browse the catalogue</Link>
            </div>
          ) : (
            <div className="patron-book-list">
              {borrowedBooks.map((request) => (
                <article key={request.id} className="patron-book-item">
                  <div className="patron-book-icon">📖</div>

                  <div className="patron-book-info">
                    <h3>{request.book?.title || request.bookTitle}</h3>
                    <p>By {request.book?.author || request.bookAuthor}</p>
                    {(() => {
                      const dueDate = request.dueDate
                        ? new Date(request.dueDate)
                        : null;

                      const now = new Date();
                      const daysRemaining = dueDate
                        ? Math.ceil((dueDate - now) / (1000 * 60 * 60 * 24))
                        : null;

                      const isOverdue = dueDate && dueDate < now;
                      const isDueSoon =
                        dueDate && !isOverdue && daysRemaining <= 3;

                      return (
                        <div className="patron-due-info">
                          <small>
                            Due:{" "}
                            {dueDate ? dueDate.toLocaleDateString() : "Not set"}
                          </small>

                          {isOverdue && (
                            <span className="patron-due-alert overdue-alert">
                              Overdue — Return immediately
                            </span>
                          )}

                          {isDueSoon && (
                            <span className="patron-due-alert due-soon-alert">
                              Due soon — {daysRemaining} day(s) remaining
                            </span>
                          )}
                        </div>
                      );
                    })()}
                  </div>

                  <span className={getStatusClass(request.status)}>
                    {request.status}
                  </span>
                </article>
              ))}
            </div>
          )}
        </div>

        <div className="patron-panel">
          <div className="patron-panel-heading">
            <div>
              <h2>Recent Activity</h2>
              <p>Your latest borrowing requests</p>
            </div>
          </div>

          {recentRequests.length === 0 ? (
            <div className="patron-empty">
              <p>You have no borrowing activity yet.</p>
            </div>
          ) : (
            <div className="patron-activity-list">
              {recentRequests.map((request) => (
                <article key={request.id} className="patron-activity-item">
                  <div className="patron-activity-dot" />

                  <div>
                    <h3>{request.book?.title || request.bookTitle}</h3>

                    <p>
                      {request.status === "REQUESTED"
                        ? "Borrowing request submitted"
                        : request.status === "APPROVED"
                          ? "Request approved"
                          : request.status === "BORROWED"
                            ? "Book issued"
                            : request.status === "RETURNED"
                              ? "Book returned"
                              : "Request cancelled"}
                    </p>

                    <small>
                      {new Date(request.requestDate).toLocaleDateString()}
                    </small>
                  </div>

                  <span className={getStatusClass(request.status)}>
                    {request.status}
                  </span>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="patron-panel patron-history">
        <div className="patron-panel-heading">
          <div>
            <h2>Borrowing History</h2>
            <p>All your borrowing requests and their current statuses</p>
          </div>
        </div>

        {requests.length === 0 ? (
          <p>No borrowing records found.</p>
        ) : (
          <div className="patron-table-wrapper">
            <table className="patron-table">
              <thead>
                <tr>
                  <th>Book</th>
                  <th>Request Date</th>
                  <th>Due Date</th>
                  <th>Return Date</th>
                  <th>Status</th>
                  <th>Fine</th>
                </tr>
              </thead>

              <tbody>
                {requests.map((request) => (
                  <tr key={request.id}>
                    <td>
                      <strong>
                        {request.book?.title || request.bookTitle}
                      </strong>
                      <small>
                        {request.book?.author || request.bookAuthor}
                      </small>
                    </td>

                    <td>
                      {new Date(request.requestDate).toLocaleDateString()}
                    </td>

                    <td>
                      {request.dueDate
                        ? new Date(request.dueDate).toLocaleDateString()
                        : "—"}
                    </td>

                    <td>
                      {request.returnDate
                        ? new Date(request.returnDate).toLocaleDateString()
                        : "—"}
                    </td>

                    <td>
                      <span className={getStatusClass(request.status)}>
                        {request.status}
                      </span>
                    </td>

                    <td>KSh {Number(request.fineAmount || 0).toFixed(2)}</td>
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

export default MyLibraryPage;
