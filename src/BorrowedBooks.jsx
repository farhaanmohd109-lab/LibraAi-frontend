import { useEffect, useState } from "react";
import {
  BookOpen,
  Clock,
  IndianRupee,
  CheckCircle,
  RefreshCw,
  Search
} from "lucide-react";

import { API_BASE_URL } from "./config/env";
import "./StudentDashboard.css";
import "./StudentPages.css";

export default function BorrowedBooks() {
  const [books, setBooks] = useState([]);
  const [fines, setFines] = useState([]);
  const [totalFine, setTotalFine] = useState(0);
  const [tab, setTab] = useState("Active");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadData() {
    setLoading(true);
    setError("");

    try {
      const token = sessionStorage.getItem("access_token");

      if (!token) {
        throw new Error("Please log in again.");
      }

      const headers = {
        Authorization: `Bearer ${token}`
      };

      const [booksResponse, finesResponse] = await Promise.all([
        fetch(`${API_BASE_URL}/api/student/borrowings`, {
          headers
        }),
        fetch(`${API_BASE_URL}/api/student/fines`, {
          headers
        })
      ]);

      if (
        booksResponse.status === 401 ||
        finesResponse.status === 401
      ) {
        throw new Error("Session expired. Please log in again.");
      }

      if (!booksResponse.ok || !finesResponse.ok) {
        throw new Error("Unable to retrieve library records.");
      }

      const booksData = await booksResponse.json();
      const finesData = await finesResponse.json();

      setBooks(booksData);
      setFines(finesData.fines || []);
      setTotalFine(finesData.total_unpaid_fine || 0);

    } catch (err) {
      setError(err.message);

    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const active = books.filter(
    book => book.status === "Issued"
  );

  const overdue = active.filter(
    book => book.is_overdue
  );

  const returned = books.filter(
    book => book.status === "Returned"
  );

  const tabs = [
    ["Active", active.length],
    ["Overdue", overdue.length],
    ["History", returned.length],
    ["Fines", fines.length]
  ];

  const selectedBooks =
    tab === "Active"
      ? active
      : tab === "Overdue"
        ? overdue
        : returned;

  const filteredBooks = selectedBooks.filter(book =>
    `${book.title} ${book.author || ""} ${book.accession_no}`
      .toLowerCase()
      .includes(query.toLowerCase())
  );

  const filteredFines = fines.filter(fine =>
    `${fine.title} ${fine.accession_no}`
      .toLowerCase()
      .includes(query.toLowerCase())
  );

  function formatDate(value) {
    if (!value) return "—";

    return new Date(`${value}T00:00:00`)
      .toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
      });
  }

  function dueMessage(book) {
    if (book.status === "Returned") {
      return "Completed";
    }

    const today = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit"
    }).format(new Date());

    const days = Math.round(
      (
        Date.parse(book.due_date + "T00:00:00Z") -
        Date.parse(today + "T00:00:00Z")
      ) / 86400000
    );

    if (!Number.isFinite(days)) return "—";

    if (days < 0) {
      return `${Math.abs(days)} day(s) overdue`;
    }

    if (days === 0) return "Due today";

    return `${days} day(s) remaining`;
  }

  return (
    <section className="student-page">

      <p className="employee-kicker">
        PVPSIT LIBRARY
      </p>

      <div className="student-page-heading">

        <div>
          <h1>My Borrowings</h1>

          <p>
            Manage your borrowed books, due dates
            and library fines.
          </p>
        </div>

        <button
          className="student-refresh"
          onClick={loadData}
          disabled={loading}
        >
          <RefreshCw size={17} />
          {loading ? "Loading..." : "Refresh"}
        </button>

      </div>

      {error && (
        <p className="student-error" role="alert">
          {error}
        </p>
      )}

      {loading ? (
        <div className="student-empty">
          <BookOpen size={35} />
          <p>Loading your library records...</p>
        </div>
      ) : !error && (
        <>
          {/* SUMMARY CARDS */}

          <div
            className="student-stats"
            style={{ marginTop: 28 }}
          >

            <div className="student-stat">
              <BookOpen size={25} color="#2563eb" />
              <p>Currently Borrowed</p>
              <h2>{active.length}</h2>
            </div>

            <div className="student-stat">
              <Clock size={25} color="#dc2626" />
              <p>Overdue Books</p>
              <h2>{overdue.length}</h2>
            </div>

            <div className="student-stat">
              <CheckCircle size={25} color="#16a34a" />
              <p>Returned Books</p>
              <h2>{returned.length}</h2>
            </div>

            <div className="student-stat">
              <IndianRupee size={25} color="#d97706" />
              <p>Outstanding Fine</p>
              <h2>₹{totalFine.toFixed(2)}</h2>
            </div>

          </div>

          {/* NAVIGATION TABS */}

          <div className="student-tabs">

            {tabs.map(([name, count]) => (
              <button
                key={name}
                className={tab === name ? "selected" : ""}
                onClick={() => {
                  setTab(name);
                  setQuery("");
                }}
              >
                {name} ({count})
              </button>
            ))}

          </div>

          {/* SEARCH */}

          <div className="student-search">

            <Search size={20} />

            <input
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search your books..."
              aria-label="Search borrowing records"
            />

          </div>

          {/* FINES TABLE */}

          {tab === "Fines" ? (

            <div className="student-table">

              {filteredFines.length === 0 ? (
                <div className="student-empty">
                  <CheckCircle size={38} />
                  <h3>No matching fine records</h3>
                </div>
              ) : (
                <table>
                  <thead>
                    <tr>
                      <th>Book</th>
                      <th>Accession No.</th>
                      <th>Reason</th>
                      <th>Amount</th>
                      <th>Status</th>
                      <th>Paid date</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredFines.map(fine => (
                      <tr key={fine.borrowing_id}>

                        <td>{fine.title}</td>

                        <td>{fine.accession_no}</td>

                        <td>{fine.reason}</td>

                        <td>
                          ₹{Number(fine.amount).toFixed(2)}
                        </td>

                        <td>
                          <span className={
                            fine.status === "Paid"
                              ? "student-badge green"
                              : "student-badge red"
                          }>
                            {fine.status}
                          </span>
                        </td>

                        <td>{formatDate(fine.paid_date)}</td>

                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

            </div>

          ) : (

            /* BORROWED BOOKS TABLE */

            <div className="student-table">

              {filteredBooks.length === 0 ? (

                <div className="student-empty">
                  <BookOpen size={40} />
                  <h3>No matching books</h3>
                  <p>No records found in this section.</p>
                </div>

              ) : (

                <table>

                  <thead>
                    <tr>
                      <th>Book title</th>
                      <th>Accession No.</th>
                      <th>Issue date</th>
                      <th>Due date</th>

                      {tab === "History" && (
                        <th>Return date</th>
                      )}

                      <th>Status</th>
                      <th>Loan details</th>
                    </tr>
                  </thead>

                  <tbody>

                    {filteredBooks.map(book => (

                      <tr key={book.borrowing_id}>

                        <td>
                          <strong>{book.title}</strong>

                          <p style={{
                            fontSize: 12,
                            marginTop: 5
                          }}>
                            {book.author || "Unknown author"}
                          </p>
                        </td>

                        <td>{book.accession_no}</td>

                        <td>{formatDate(book.issue_date)}</td>

                        <td>{formatDate(book.due_date)}</td>

                        {tab === "History" && (
                          <td>
                            {formatDate(book.return_date)}
                          </td>
                        )}

                        <td>
                          <span className={
                            book.status === "Returned"
                              ? "student-badge blue"
                              : book.is_overdue
                                ? "student-badge red"
                                : "student-badge green"
                          }>
                            {book.status === "Returned"
                              ? "Returned"
                              : book.is_overdue
                                ? "Overdue"
                                : "Active"}
                          </span>
                        </td>

                        <td>{dueMessage(book)}</td>

                      </tr>

                    ))}

                  </tbody>

                </table>

              )}

            </div>

          )}

        </>
      )}

    </section>
  );
}