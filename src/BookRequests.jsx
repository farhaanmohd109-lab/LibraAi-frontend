import { useEffect, useRef, useState } from "react";
import {
  BookPlus,
  Send,
  Loader2,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Mail,
} from "lucide-react";

import { API_BASE_URL } from "./config/env";
import "./BookRequests.css";

export default function BookRequests() {
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [requests, setRequests] = useState([]);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState(null);
  const [historyError, setHistoryError] = useState("");
  const submitting = useRef(false);

  const getHeaders = () => ({
    "Content-Type": "application/json",
    Authorization: `Bearer ${sessionStorage.getItem("access_token")}`,
  });

  const loadRequests = async () => {
    setLoading(true);
    setHistoryError("");

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/book-requests`,
        { headers: getHeaders() }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : "Unable to load requests."
        );
      }

      setRequests(data.requests || []);
    } catch (error) {
      setHistoryError(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRequests();
  }, []);

  const submitRequest = async (event) => {
    event.preventDefault();

    if (!title.trim() || submitting.current) return;

    const confirmed = window.confirm(
      `Submit a request for "${title.trim()}"?\n\nYour student details and book request will be emailed to the librarian.`
    );

    if (!confirmed) return;

    submitting.current = true;
    setBusy(true);
    setNotice(null);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/book-requests`,
        {
          method: "POST",
          headers: getHeaders(),
          body: JSON.stringify({
            title: title.trim(),
            author: author.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : "Unable to submit request."
        );
      }

      setNotice({
        type: data.email_sent ? "success" : "warning",
        text: data.message,
      });

      setTitle("");
      setAuthor("");

      await loadRequests();
    } catch (error) {
      setNotice({
        type: "error",
        text: error.message,
      });
    } finally {
      setBusy(false);
      submitting.current = false;
    }
  };

  return (
    <div className="book-request-page">

      <p className="employee-kicker">
        PVPSIT LIBRARY
      </p>

      <h1>Request a Book</h1>

      <p className="br-description">
        Can't find the book you need? Send a request
        directly to your librarian.
      </p>

      <section className="br-banner">
        <BookPlus size={38} />

        <div>
          <h2>Help us grow our library</h2>

          <p>
            Request academic books, reference materials
            or other titles you would like to see in
            our collection.
          </p>
        </div>
      </section>

      <section className="br-form-card">

        <h2>Submit a new request</h2>

        <form onSubmit={submitRequest}>

          <label htmlFor="request-title">
            Book title *
          </label>

          <input
            id="request-title"
            type="text"
            placeholder="e.g. Clean Code"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={300}
            required
            disabled={busy}
          />

          <label htmlFor="request-author">
            Author (optional)
          </label>

          <input
            id="request-author"
            type="text"
            placeholder="e.g. Robert C. Martin"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            maxLength={200}
            disabled={busy}
          />

          <div className="br-email-info">
            <Mail size={20} />

            <span>
              Your request will be emailed to the
              librarian along with your student details.
            </span>
          </div>

          <button
            className="br-submit"
            type="submit"
            disabled={busy || !title.trim()}
          >
            {busy ? (
              <Loader2 size={18} className="br-spin" />
            ) : (
              <Send size={18} />
            )}

            {busy ? "Submitting..." : "Submit Request"}
          </button>

        </form>

        {notice && (
          <div
            className={`br-notice br-${notice.type}`}
            role="status"
          >
            {notice.type === "success" ? (
              <CheckCircle2 size={20} />
            ) : (
              <AlertCircle size={20} />
            )}

            <span>{notice.text}</span>
          </div>
        )}

      </section>

      <section className="br-history-card">

        <div className="br-history-header">

          <h2>My Book Requests</h2>

          <button
            className="br-refresh"
            onClick={loadRequests}
            disabled={loading || busy}
            aria-label="Refresh requests"
          >
            <RefreshCw
              size={17}
              className={loading ? "br-spin" : ""}
            />

            Refresh
          </button>

        </div>

        {loading ? (

          <p>Loading your requests...</p>

        ) : historyError ? (

          <p className="br-error">{historyError}</p>

        ) : requests.length === 0 ? (

          <div className="br-empty">

            <BookPlus size={34} />

            <h3>No requests yet</h3>

            <p>
              Your submitted book requests will appear here.
            </p>

          </div>

        ) : (

          <div className="br-table-wrapper">

            <table className="br-table">

              <thead>
                <tr>
                  <th>Book</th>
                  <th>Author</th>
                  <th>Requested on</th>
                  <th>Status</th>
                  <th>Email</th>
                </tr>
              </thead>

              <tbody>

                {requests.map((request) => (

                  <tr key={request.request_id}>

                    <td>{request.title}</td>

                    <td>
                      {request.author || "Not specified"}
                    </td>

                    <td>
                      {request.requested_at?.slice(0, 10)}
                    </td>

                    <td>
                      <span className="br-badge br-pending">
                        {request.status}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`br-badge ${
                          request.email_status === "Sent"
                            ? "br-sent"
                            : request.email_status === "Failed"
                            ? "br-failed"
                            : "br-pending"
                        }`}
                      >
                        {request.email_status}
                      </span>
                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        )}

      </section>

    </div>
  );
}