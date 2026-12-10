import { useEffect, useState } from "react";
import { BookOpen, Clock, IndianRupee } from "lucide-react";
import "./StudentDashboard.css";

export default function StudentDashboard() {

  const [books, setBooks] = useState([]);
  const [fine, setFine] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {

    const fetchStudentData = async () => {

      try {
        const token = sessionStorage.getItem("access_token");

        const headers = {
          Authorization: `Bearer ${token}`,
        };

        const [booksResponse, finesResponse] = await Promise.all([

          fetch("http://localhost:8000/api/student/borrowings", {
            headers,
          }),

          fetch("http://localhost:8000/api/student/fines", {
            headers,
          }),

        ]);

        if (!booksResponse.ok || !finesResponse.ok) {
          throw new Error("Unable to retrieve student records.");
        }

        const booksData = await booksResponse.json();
        const finesData = await finesResponse.json();

        setBooks(booksData);
        setFine(finesData.total_unpaid_fine);

      } catch (err) {
        setError(err.message);

      } finally {
        setLoading(false);
      }
    };

    fetchStudentData();

  }, []);

  const now = new Date();

  const today = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0")
  ].join("-");

  const activeBooks = books.filter(
    book => book.status === "Issued"
  );

  const overdueBooks = activeBooks.filter(
    book => book.due_date < today
  );

  if (loading) {
    return <p>Loading your library records...</p>;
  }

  if (error) {
    return <p>{error}</p>;
  }

  return (
    <section className="student-dashboard">

      <h2>My Library</h2>

      <div className="student-stats">

        <div className="student-stat">
          <BookOpen size={24} />
          <p>Borrowed Books</p>
          <h2>{activeBooks.length}</h2>
        </div>

        <div className="student-stat">
          <Clock size={24} />
          <p>Overdue Books</p>
          <h2>{overdueBooks.length}</h2>
        </div>

        <div className="student-stat">
          <IndianRupee size={24} />
          <p>Outstanding Fine</p>
          <h2>₹{fine}</h2>
        </div>

      </div>

      <h2>My Borrowed Books</h2>

      <div className="student-books">

        {activeBooks.length === 0 && (
          <p>No currently borrowed books.</p>
        )}

        {activeBooks.map((book, index) => (

          <div className="student-book" key={index}>

            <BookOpen size={24} />

            <div className="student-book-info">

              <h3>{book.title}</h3>
              <p>{book.author}</p>
              <p>Issued: {book.issue_date}</p>
              <p>Due: {book.due_date}</p>

            </div>

            <span className={
              book.due_date < today
                ? "book-overdue"
                : "book-active"
            }>

              {book.due_date < today
                ? "Overdue"
                : "Active"}

            </span>

          </div>

        ))}

      </div>

    </section>
  );
}