import { useEffect, useState } from "react";

import {
  BookOpen,
  Clock,
  IndianRupee
} from "lucide-react";

import { API_BASE_URL } from "./config/env";
import "./StudentDashboard.css";

export default function StudentDashboard() {

  const [books, setBooks] = useState([]);
  const [fine, setFine] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {

    async function fetchStudentData() {

      try {
        const token = sessionStorage.getItem("access_token");

        if (!token) {
          throw new Error("Please log in again.");
        }

        const headers = {
          Authorization: `Bearer ${token}`
        };

        const [booksResponse, finesResponse] =
          await Promise.all([

            fetch(
              `${API_BASE_URL}/api/student/borrowings`,
              { headers }
            ),

            fetch(
              `${API_BASE_URL}/api/student/fines`,
              { headers }
            )

          ]);

        if (
          booksResponse.status === 401 ||
          finesResponse.status === 401
        ) {
          throw new Error(
            "Session expired. Please log in again."
          );
        }

        if (!booksResponse.ok || !finesResponse.ok) {
          throw new Error(
            "Unable to retrieve student records."
          );
        }

        const booksData = await booksResponse.json();
        const finesData = await finesResponse.json();

        setBooks(booksData);
        setFine(finesData.total_unpaid_fine || 0);

      } catch (err) {
        setError(err.message);

      } finally {
        setLoading(false);
      }
    }

    fetchStudentData();

  }, []);

  const activeBooks = books.filter(
    book => book.status === "Issued"
  );

  const overdueBooks = activeBooks.filter(
    book => book.is_overdue
  );

  if (loading) {
    return <p>Loading your library records...</p>;
  }

  if (error) {
    return (
      <p className="student-error" role="alert">
        {error}
      </p>
    );
  }

  return (
    <section className="student-dashboard">

      <h2>My Library</h2>

      <div className="student-stats">

        <div className="student-stat">

          <BookOpen size={24} color="#2563eb" />

          <p>Borrowed Books</p>

          <h2>{activeBooks.length}</h2>

        </div>

        <div className="student-stat">

          <Clock size={24} color="#dc2626" />

          <p>Overdue Books</p>

          <h2>{overdueBooks.length}</h2>

        </div>

        <div className="student-stat">

          <IndianRupee size={24} color="#d97706" />

          <p>Outstanding Fine</p>

          <h2>₹{fine.toFixed(2)}</h2>

        </div>

      </div>

    </section>
  );
}