import { useEffect, useState } from "react";
import api from "../services/api";

function AdminBorrowRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const [dueDates, setDueDates] = useState({});

  const fetchRequests = async () => {
    try {
      const response = await api.get("/borrow-requests/admin/borrow-requests");

      // Supports either a direct array or { data: [...] }
      const data = response.data;
      setRequests(Array.isArray(data) ? data : data.data || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load borrowing requests.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const updateStatus = async (id, status) => {
    setUpdatingId(id);
    setError("");
    setMessage("");

    try {
      const payload = { status };

      if (status === "APPROVED") {
        const dueDate = dueDates[id];

        if (!dueDate) {
          setError("Please select a due date before approving.");
          return;
        }

        payload.dueDate = dueDate;
      }

      await api.patch(`/borrow-requests/admin/borrow-requests/${id}`, payload);

      setMessage(`Request successfully updated to ${status}.`);

      await fetchRequests();
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to update borrowing request.",
      );
    } finally {
      setUpdatingId(null);
    }
  };
  if (loading) return <p>Loading borrowing requests...</p>;

  return (
    <main>
      <h1>Borrowing Requests</h1>
      <p>Review and manage patron borrowing requests.</p>

      {message && <p style={{ color: "green" }}>{message}</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      {requests.length === 0 ? (
        <p>No borrowing requests found.</p>
      ) : (
        <table border="1" cellPadding="10">
          <thead>
            <tr>
              <th>Patron</th>
              <th>Book</th>
              <th>Request Date</th>
              <th>Status</th>
              <th>Fine</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {requests.map((request) => (
              <tr key={request.id}>
                <td>{request.user?.name}</td>
                <td>{request.book?.title}</td>
                <td>{new Date(request.requestDate).toLocaleDateString()}</td>
                <td>{request.status}</td>
                <td>{request.fineAmount ?? 0}</td>
                <td>
                  {request.status === "REQUESTED" && (
                    <>
                      <input
                        type="date"
                        min={
                          new Date(Date.now() + 86400000)
                            .toISOString()
                            .split("T")[0]
                        }
                        value={dueDates[request.id] || ""}
                        onChange={(e) =>
                          setDueDates({
                            ...dueDates,
                            [request.id]: e.target.value,
                          })
                        }
                      />

                      <button
                        disabled={updatingId === request.id}
                        onClick={() => updateStatus(request.id, "APPROVED")}
                      >
                        Approve
                      </button>

                      <button
                        disabled={updatingId === request.id}
                        onClick={() => updateStatus(request.id, "CANCELLED")}
                      >
                        Cancel
                      </button>
                    </>
                  )}

                  {request.status === "APPROVED" && (
                    <button
                      disabled={updatingId === request.id}
                      onClick={() => updateStatus(request.id, "BORROWED")}
                    >
                      Mark Borrowed
                    </button>
                  )}

                  {request.status === "BORROWED" && (
                    <button
                      disabled={updatingId === request.id}
                      onClick={() => updateStatus(request.id, "RETURNED")}
                    >
                      Mark Returned
                    </button>
                  )}

                  {["RETURNED", "CANCELLED"].includes(request.status) && (
                    <span>Completed</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  );
}

export default AdminBorrowRequests;
