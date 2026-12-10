import { useEffect, useRef, useState } from 'react';

import {
  Bot, ArrowUpRight, CalendarDays, Clock,
  FileText, Users, Bell, LayoutDashboard,
  Laptop, Search, ChevronRight, LogOut
} from 'lucide-react';

import IntelliDesk from './IntelliDesk';
import Login from './Login';
import StudentDashboard from './StudentDashboard';

import LibrarianLogin from './librarian/LibrarianLogin';
import LibrarianDashboard from './librarian/LibrarianDashboard';

import './Portal.css';

const links = [
  [CalendarDays, 'Find books', 'Search the catalogue'],
  [Clock, 'Borrowing policies', 'Learn borrowing rules'],
  [FileText, 'Digital resources', 'Explore academic materials'],
  [Laptop, 'Library assistant', 'Get library help']
];


// =====================================
// STUDENT PORTAL
// =====================================

function CompanyPortal({ onOpen, student, onLogout }) {

  return (
    <div className="employee-portal">

      <aside className="employee-nav">

        <div className="employee-brand">
          N<span> LibraAI</span>
          <small>DIGITAL LIBRARY</small>
        </div>

        <div className="employee-nav-active">
          <LayoutDashboard size={18}/> Overview
        </div>

        <div><Users size={18}/> Catalogue</div>
        <div><CalendarDays size={18}/> Borrowing</div>
        <div><FileText size={18}/> Resources</div>

        <button onClick={onOpen}>
          <Laptop size={18}/> Library assistant
        </button>

        <button onClick={onLogout}>
          <LogOut size={18}/> Logout
        </button>

      </aside>

      <main className="employee-main">

        <header className="employee-header">

          <span>Library / Overview</span>

          <div>

            <Search size={19}/>
            <Bell size={19}/>

            <span className="employee-avatar">
              {student.name.slice(0, 2).toUpperCase()}
            </span>

          </div>

        </header>

        <div className="employee-content">

          <p className="employee-kicker">
            PVPSIT LIBRARY
          </p>

          <h1>Welcome, {student.name}.</h1>

          <p>
            Discover books and library resources with AI.
          </p>

          <section className="employee-banner">

            <div>

              <small>SMART LIBRARY</small>

              <h2>Find your next great read.</h2>

              <p>
                Search books, explore resources and ask
                library questions.
              </p>

            </div>

            <div
              className="employee-banner-art"
              aria-hidden="true"
            >
              ✳
            </div>

          </section>

          <StudentDashboard />

          <h2>Quick access</h2>

          <div className="employee-grid">

            {links.map(([Icon, title, desc]) => (

              <div
                className="employee-card"
                key={title}
              >

                <Icon size={23}/>

                <h3>{title}</h3>

                <p>{desc}</p>

                <button onClick={onOpen}>
                  Open assistant <ArrowUpRight size={14}/>
                </button>

              </div>

            ))}

          </div>

          <section className="employee-news">

            <h2>Explore the library</h2>

            {[
              'Book catalogue',
              'Library policies',
              'Academic resources'
            ].map(title => (

              <div key={title}>

                <span>{title}</span>

                <ChevronRight size={17}/>

              </div>

            ))}

          </section>

          <small>
            Demonstration portal · Sample library data
          </small>

        </div>

      </main>

    </div>
  );
}


// =====================================
// MAIN APPLICATION
// =====================================

export default function App() {

  // Authentication states

  const [student, setStudent] = useState(null);

  const [librarian, setLibrarian] = useState(null);

  const [loginRole, setLoginRole] = useState("student");


  // Chatbot states

  const [open, setOpen] = useState(false);

  const [mounted, setMounted] = useState(false);

  const [cycle, setCycle] = useState(0);


  // Animation references

  const launcher = useRef(null);

  const overlay = useRef(null);

  const timer = useRef(null);


  // =====================================
  // OPEN CHATBOT
  // =====================================

  const show = () => {

    clearTimeout(timer.current);

    setMounted(true);

    setCycle(v => v + 1);

    setOpen(true);

  };


  // =====================================
  // CLOSE CHATBOT
  // =====================================

  const hide = () => {

    setOpen(false);

    clearTimeout(timer.current);

    timer.current = setTimeout(

      () => launcher.current?.focus(),

      850

    );

  };


  // =====================================
  // RESET CHATBOT
  // =====================================

  const resetChat = () => {

    clearTimeout(timer.current);

    setOpen(false);

    setMounted(false);

    setCycle(0);

  };


  // =====================================
  // STUDENT LOGIN
  // =====================================

  const handleStudentLogin = (data) => {

    sessionStorage.removeItem("librarian_token");

    resetChat();

    setLibrarian(null);

    setStudent(data);

  };


  // =====================================
  // LIBRARIAN LOGIN
  // =====================================

  const handleLibrarianLogin = (data) => {

    sessionStorage.removeItem("access_token");

    resetChat();

    setStudent(null);

    setLibrarian(data);

  };


  // =====================================
  // LOGOUT
  // =====================================

  const handleLogout = () => {

    sessionStorage.removeItem("access_token");

    sessionStorage.removeItem("librarian_token");

    resetChat();

    setStudent(null);

    setLibrarian(null);

    setLoginRole("student");

  };


  // =====================================
  // CHATBOT ANIMATION CLEANUP
  // =====================================

  useEffect(() => {

    return () => clearTimeout(timer.current);

  }, []);


  useEffect(() => {

    if (!open) return;

    const t = setTimeout(() => {

      overlay.current
        ?.querySelector('.portal-close-chat')
        ?.focus();

    }, 850);

    const listener = e => {

      if (e.key === 'Escape') hide();

    };

    window.addEventListener('keydown', listener);

    return () => {

      clearTimeout(t);

      window.removeEventListener(
        'keydown',
        listener
      );

    };

  }, [open]);


  // =====================================
  // LOGIN ROLE SELECTION
  // =====================================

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


  // =====================================
  // SHARED DASHBOARD AND CHATBOT
  // =====================================

  const isLibrarian = Boolean(librarian);

  return (

    <div className="portal-shell">

      <div inert={open || undefined}>

        {/* Display dashboard based on login role */}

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


        {/* Shared chatbot launcher */}

        <button

          ref={launcher}

          className="portal-launcher"

          onClick={show}

          aria-label="Open LibraAI"

        >

          <Bot size={29}/>

          <span>Ask LibraAI</span>

        </button>

      </div>


      {/* Shared chatbot background */}

      <div

        className={`portal-veil ${
          open ? 'is-open' : ''
        }`}

        aria-hidden="true"

      />


      {/* Shared chatbot overlay */}

      <section

        ref={overlay}

        className={`portal-chat-overlay ${
          open ? 'is-open' : ''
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