import { useState } from "react";
import { Search, BookOpen, LibraryBig } from "lucide-react";
import { API_BASE_URL } from "./config/env";
import "./StudentPages.css";

export default function StudentCatalogue() {
  const [query, setQuery] = useState("");
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState("");

  async function searchBooks(e) {
    e.preventDefault();

    if (!query.trim()) return;

    setLoading(true);
    setError("");
    setSearched(false);
    setBooks([]);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/catalogue/search?q=${encodeURIComponent(
          query.trim()
        )}&limit=50`
      );

      if (!response.ok) {
        throw new Error("Unable to search the catalogue.");
      }

      const data = await response.json();

      setBooks(data.books || []);
      setSearched(true);

    } catch (err) {
      setError(err.message);

    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="student-page">

      <p className="employee-kicker">
        PVPSIT LIBRARY
      </p>

      <h1>Book Catalogue</h1>

      <p>
        Discover books and check their availability
        in the central library.
      </p>

      <div className="student-page-banner">
        <LibraryBig size={42} />

        <div>
          <h2>Find your next great read</h2>
          <p>Search by title, author or publisher.</p>
        </div>
      </div>

      <form
        className="student-search"
        onSubmit={searchBooks}
      >
        <Search size={21} />

        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search books, authors or publishers..."
          aria-label="Search catalogue"
          maxLength={200}
          required
        />

        <button
          type="submit"
          disabled={loading}
        >
          {loading ? "Searching..." : "Search"}
        </button>
      </form>

      {error && (
        <p className="student-error" role="alert">
          {error}
        </p>
      )}

      {!searched && !loading && !error && (
        <div className="student-empty">
          <BookOpen size={42} />
          <h3>Explore the library</h3>
          <p>Enter a book title or author to get started.</p>
        </div>
      )}

      {searched && (
        <>
          <h2>
            Search results ({books.length})
          </h2>

          <div className="student-table">

            {books.length === 0 ? (
              <div className="student-empty">
                <BookOpen size={35} />
                <h3>No books found</h3>
                <p>Try another title or author.</p>
              </div>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Book title</th>
                    <th>Author</th>
                    <th>Publisher</th>
                    <th>Total copies</th>
                    <th>Available</th>
                    <th>Borrowed</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {books.map((book, index) => {

                    const available =
                      Number(book.available_copies ?? book.available ?? 0);

                    const unknown =
                      Number(book.unknown_copies ?? book.unknown ?? 0);

                    const unverified =
                      unknown > 0 ||
                      book.availability_status === "Not fully verified";

                    return (
                      <tr key={book.catalogue_id ?? index}>

                        <td>
                          <strong>{book.title}</strong>
                        </td>

                        <td>{book.author || "—"}</td>

                        <td>{book.publisher || "—"}</td>

                        <td>
                          {book.registered_copies ??
                           book.total_copies ?? "—"}
                        </td>

                        <td>
                          {book.available_copies ??
                           book.available ?? "—"}
                        </td>

                        <td>
                          {book.borrowed_copies ??
                           book.borrowed ?? "—"}
                        </td>

                        <td>
                          <span className={
                            unverified
                              ? "student-badge neutral"
                              : available > 0
                                ? "student-badge green"
                                : "student-badge red"
                          }>
                            {unverified
                              ? "Not fully verified"
                              : available > 0
                                ? "Available"
                                : "Unavailable"}
                          </span>
                        </td>

                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}

          </div>
        </>
      )}

    </section>
  );
}