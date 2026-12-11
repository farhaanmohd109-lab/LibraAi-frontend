import { useEffect, useRef, useState } from "react";

import {
  Bot,
  ArrowUpRight,
  CalendarDays,
  BookOpen,
  BookPlus,
  Bell,
  LayoutDashboard,
  Laptop,
  Search,
  ChevronRight,
  LogOut
} from "lucide-react";

import IntelliDesk from "./IntelliDesk";
import Login from "./Login";
import StudentDashboard from "./StudentDashboard";
import StudentCatalogue from "./StudentCatalogue";
import BorrowedBooks from "./BorrowedBooks";
import BookRequests from "./BookRequests";

import LibrarianLogin from "./librarian/LibrarianLogin";
import LibrarianDashboard from "./librarian/LibrarianDashboard";

import "./Portal.css";
import "./StudentPages.css";


// =====================================
// STUDENT PORTAL
// =====================================

function CompanyPortal({ onOpen, student, onLogout }) {

  const [page, setPage] = useState("Overview");

  const navigation = [
    [LayoutDashboard, "Overview"],
    [BookOpen, "Catalogue"],
    [CalendarDays, "Borrowing"],
    [BookPlus, "Request a Book"]
  ];

  const links = [
    [
      BookOpen,
      "Find books",
      "Search the library catalogue",
      () => setPage("Catalogue")
    ],
    [
      CalendarDays,
      "My borrowings",
      "View borrowed books and due dates",
      () => setPage("Borrowing")
    ],
    [
      Laptop,
      "Library assistant",
      "Get AI-powered library help",
      onOpen
    ]
  ];

  return (
    <div className="employee-portal">

      {/* SIDEBAR */}

      <aside className="employee-nav">

        <div className="employee-brand">
          N<span> LibraAI</span>
          <small>DIGITAL LIBRARY</small>
        </div>

        {navigation.map(([Icon, name]) => (

          <button
            key={name}
            className={
              page === name
                ? "employee-nav-active"
                : ""
            }
            onClick={() => setPage(name)}
            aria-current={
              page === name ? "page" : undefined
            }
          >
            <Icon size={18} />
            {name}
          </button>

        ))}

        <button onClick={onOpen}>
          <Laptop size={18} />
          Library assistant
        </button>

        <button onClick={onLogout}>
          <LogOut size={18} />
          Logout
        </button>

      </aside>


      {/* MAIN CONTENT */}

      <main className="employee-main">

        <header className="employee-header">

          <span>Library / {page}</span>

          <div>

            <button
              className="employee-header-action"
              onClick={() => setPage("Catalogue")}
              aria-label="Search catalogue"
              title="Search catalogue"
            >
              <Search size={19} />
            </button>

            <button
              className="employee-header-action"
              onClick={() => setPage("Borrowing")}
              aria-label="View borrowing records"
              title="View borrowing records"
            >
              <Bell size={19} />
            </button>

            <span className="employee-avatar">
              {student.name.slice(0, 2).toUpperCase()}
            </span>

          </div>

        </header>


        <div className="employee-content">

          {/* =====================================
              OVERVIEW PAGE
          ===================================== */}

          {page === "Overview" && (

            <>

              <p className="employee-kicker">
                PVPSIT LIBRARY
              </p>

              <h1>Welcome, {student.name}.</h1>

              <p>
                Discover books and manage your library
                account with AI.
              </p>

              <section className="employee-banner">

                <div>

                  <small>SMART LIBRARY</small>

                  <h2>Find your next great read.</h2>

                  <p>
                    Search books, manage borrowings
                    and ask library questions.
                  </p>

                  <button
                    className="employee-banner-button"
                    onClick={() => setPage("Catalogue")}
                  >
                    Explore catalogue
                    <ArrowUpRight size={16} />
                  </button>

                </div>

                <div
                  className="employee-banner-art"
                  aria-hidden="true"
                >
                  âœ³
                </div>

              </section>


              {/* STUDENT STATISTICS */}

              <StudentDashboard />


              {/* QUICK ACCESS */}

              <h2>Quick access</h2>

              <div className="employee-grid">

                {links.map(([Icon, title, desc, action]) => (

                  <div
                    className="employee-card"
                    key={title}
                  >

                    <Icon size={23} />

                    <h3>{title}</h3>

                    <p>{desc}</p>

                    <button onClick={action}>
                      Open <ArrowUpRight size={14} />
                    </button>

                  </div>

                ))}

              </div>


              {/* EXPLORE LIBRARY */}

              <section className="employee-news">

                <h2>Explore the library</h2>

                <button
                  className="employee-news-link"
                  onClick={() => setPage("Catalogue")}
                >
                  <span>Book catalogue</span>
                  <ChevronRight size={17} />
                </button>

                <button
                  className="employee-news-link"
                  onClick={() => setPage("Borrowing")}
                >
                  <span>Borrowing history and fines</span>
                  <ChevronRight size={17} />
                </button>

                <button
                  className="employee-news-link"
                  onClick={onOpen}
                >
                  <span>Ask the library assistant</span>
                  <ChevronRight size={17} />
                </button>

              </section>

              <small>
                Demonstration portal Â· Sample library data
              </small>

            </>

          )}


          {/* =====================================
              CATALOGUE PAGE
          ===================================== */}

          {page === "Catalogue" && (
            <StudentCatalogue />
          )}


          {/* =====================================
              BORROWING PAGE
          ===================================== */}

          {page === "Borrowing" && (
            <BorrowedBooks />
          )}

          {page === "Request a Book" && (
            <BookRequests />
          )}

        </div>

      </main>

    </div>
  );
}


// =====================================
// MAIN APPLICATION
// =====================================

export default function App() {

  const [student, setStudent] = useState(null);

  const [librarian, setLibrarian] = useState(null);

  const [loginRole, setLoginRole] = useState("student");


  // CHATBOT STATES

  const [open, setOpen] = useState(false);

  const [mounted, setMounted] = useState(false);

  const [cycle, setCycle] = useState(0);


  // ANIMATION REFERENCES

  const launcher = useRef(null);

  const overlay = useRef(null);

  const timer = useRef(null);


  // OPEN CHATBOT

  const show = () => {

    clearTimeout(timer.current);

    setMounted(true);

    setCycle(v => v + 1);

    setOpen(true);

  };


  // CLOSE CHATBOT

  const hide = () => {

    setOpen(false);

    clearTimeout(timer.current);

    timer.current = setTimeout(

      () => launcher.current?.focus(),

      850

    );

  };


  // RESET CHATBOT

  const resetChat = () => {

    clearTimeout(timer.current);

    setOpen(false);

    setMounted(false);

    setCycle(0);

  };


  // STUDENT LOGIN

  const handleStudentLogin = (data) => {

    sessionStorage.removeItem("librarian_token");

    resetChat();

    setLibrarian(null);

    setStudent(data);

  };


  // LIBRARIAN LOGIN

  const handleLibrarianLogin = (data) => {

    sessionStorage.removeItem("access_token");

    resetChat();

    setStudent(null);

    setLibrarian(data);

  };


  // LOGOUT

  const handleLogout = () => {

    sessionStorage.removeItem("access_token");

    sessionStorage.removeItem("librarian_token");

    resetChat();

    setStudent(null);

    setLibrarian(null);

    setLoginRole("student");

  };


  // ANIMATION CLEANUP

  useEffect(() => {

    return () => clearTimeout(timer.current);

  }, []);


  useEffect(() => {

    if (!open) return;

    const t = setTimeout(() => {

      overlay.current
        ?.querySelector(".portal-close-chat")
        ?.focus();

    }, 850);

    const listener = e => {

      if (e.key === "Escape") hide();

    };

    window.addEventListener("keydown", listener);

    return () => {

      clearTimeout(t);

      window.removeEventListener(
        "keydown",
        listener
      );

    };

  }, [open]);


  // LOGIN ROLE SELECTION

  if (!student && !librarian) {

    if (loginRole === "librarian") {

      return (

        <LibrarianLogin

          onLogin={handleLibrarianLogin}

          onBack={() => setLoginRole("student")}

        />

      );

    }

    return (

      <Login

        onLogin={handleStudentLogin}

        onLibrarianLogin={() =>
          setLoginRole("librarian")
        }

      />

    );

  }


  // SHARED DASHBOARD AND CHATBOT

  const isLibrarian = Boolean(librarian);

  return (

    <div className="portal-shell">

      <div inert={open || undefined}>

        {isLibrarian ? (

          <LibrarianDashboard

            user={librarian}

            onLogout={handleLogout}

          />

        ) : (

          <CompanyPortal

            onOpen={show}

            student={student}

            onLogout={handleLogout}

          />

        )}


        {/* CHATBOT LAUNCHER */}

        <button

          ref={launcher}

          className="portal-launcher"

          onClick={show}

          aria-label="Open LibraAI"

        >

          <Bot size={29} />

          <span>Ask LibraAI</span>

        </button>

      </div>


      {/* CHATBOT BACKGROUND */}

      <div

        className={`portal-veil ${
          open ? "is-open" : ""
        }`}

        aria-hidden="true"

      />


      {/* CHATBOT OVERLAY */}

      <section

        ref={overlay}

        className={`portal-chat-overlay ${
          open ? "is-open" : ""
        }`}

        inert={!open || undefined}

        aria-hidden={!open}

        aria-label="LibraAI Library assistant"

      >

        {mounted && (

          <IntelliDesk

            key={
              isLibrarian
                ? `librarian-${librarian.librarian_id}`
                : `student-${student.roll_no}`
            }

            onClose={hide}

            openCycle={cycle}

          />

        )}

      </section>

    </div>

  );

}

