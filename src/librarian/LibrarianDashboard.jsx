import { useState, useEffect } from "react";
import { api } from "./api";
import "./LibrarianDashboard.css";

const sections = [
  "Overview",
  "Catalogue",
  "Add book",
  "Inventory",
  "Issue",
  "Return",
  "Students",
  "Transactions",
  "Fines"
];

const forms = {
  "Add book": [
    "title",
    "author",
    "publisher",
    "accession_no",
    "shelf"
  ],

  Inventory: [
    "accession_no",
    "status",
    "shelf"
  ],

  Issue: [
    "roll_no",
    "accession_no"
  ],

  Return: [
    "accession_no"
  ]
};

export default function LibrarianDashboard({
  user,
  onLogout
}) {

  const [tab, setTab] = useState("Overview");
  const [data, setData] = useState(null);
  const [values, setValues] = useState({});
  const [q, setQ] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  // =====================================
  // LOAD DASHBOARD DATA
  // =====================================

  async function load(t = tab) {

    setNotice("");
    setData(null);

    try {

      const path = {
        Overview: "overview",
        Students: "students",
        Transactions: "transactions",
        Fines: "transactions"
      }[t];

      if (path) {

        const result = await api(
          "/api/librarian/" + path
        );

        setData(result);
      }

    } catch (e) {

      setNotice(e.message);
    }
  }

  // Load data when sidebar tab changes

  useEffect(() => {

    setValues({});
    load(tab);

  }, [tab]);

  // =====================================
  // HANDLE API OPERATIONS
  // =====================================

  async function run(fn) {

    setBusy(true);
    setNotice("");

    try {

      await fn();

    } catch (e) {

      setNotice(e.message);

    } finally {

      setBusy(false);
    }
  }

  // =====================================
  // SUBMIT FORMS
  // =====================================

  async function submit(e) {

    e.preventDefault();

    await run(async () => {

      const body = { ...values };

      let path = {
        "Add book": "books",
        Issue: "issue",
        Return: "return"
      }[tab];

      let method = "POST";

      if (tab === "Inventory") {

        path =
          "copies/" +
          encodeURIComponent(body.accession_no);

        delete body.accession_no;

        method = "PATCH";

        if (!body.shelf) {
          delete body.shelf;
        }
      }

      const result = await api(
        "/api/librarian/" + path,
        method,
        body
      );

      setNotice(
        result.message || "Operation successful."
      );

      setValues({});
    });
  }

  // =====================================
  // PREPARE TABLE DATA
  // =====================================

  let list = Array.isArray(data)
    ? data
    : data?.books;

  if (tab === "Fines" && list) {

    list = list.filter(
      (x) => x.fine_rupees > 0
    );
  }

  // =====================================
  // DASHBOARD UI
  // =====================================

  return (

    <div className="lib-admin">

      {/* SIDEBAR */}

      <nav>

        <h2>LibraAI</h2>

        <p>Librarian portal</p>

        {sections.map((section) => (

          <button
            key={section}
            className={
              tab === section ? "selected" : ""
            }
            disabled={busy}
            onClick={() => setTab(section)}
          >
            {section}
          </button>

        ))}

        <button onClick={onLogout}>
          Logout
        </button>

      </nav>

      {/* MAIN CONTENT */}

      <main>

        <header>

          <small>
            PVPSIT · DEMONSTRATION
          </small>

          <h1>{tab}</h1>

          <p>
            Welcome, {user?.name || "Librarian"}
          </p>

        </header>

        {/* STATUS MESSAGE */}

        {notice && (

          <p role="status">
            {notice}
          </p>

        )}

        {/* =====================================
            OVERVIEW STATISTICS
        ===================================== */}

        {tab === "Overview" && data && (

          <div className="admin-stats">

            {[
              ["Titles", data.titles],

              [
                "Registered copies",
                (data.copies || []).reduce(
                  (total, copy) => total + copy.n,
                  0
                )
              ],

              ...(data.copies || []).map(
                (copy) => [
                  copy.status,
                  copy.n
                ]
              ),

              ["Overdue", data.overdue],

              ["Unpaid ₹", data.unpaid_rupees]

            ].map(([label, value]) => (

              <article key={label}>

                <small>{label}</small>

                <h2>{value ?? "—"}</h2>

              </article>

            ))}

          </div>

        )}

        {/* =====================================
            CATALOGUE SEARCH
        ===================================== */}

        {tab === "Catalogue" && (

          <form
            onSubmit={(e) => {

              e.preventDefault();

              run(async () => {

                const result = await api(
                  "/api/catalogue/search?q=" +
                  encodeURIComponent(q)
                );

                setData(result);

              });
            }}
          >

            <input
              required
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search title, author or publisher"
            />

            <button disabled={busy}>

              {busy ? "Searching..." : "Search"}

            </button>

          </form>

        )}

        {/* =====================================
            ADD BOOK / INVENTORY / ISSUE / RETURN
        ===================================== */}

        {forms[tab] && (

          <form onSubmit={submit}>

            {forms[tab].map((field) => (

              <label key={field}>

                {field.replaceAll("_", " ")}

                {field === "status" ? (

                  <select
                    required
                    value={values[field] || ""}
                    onChange={(e) =>
                      setValues({
                        ...values,
                        [field]: e.target.value
                      })
                    }
                  >

                    <option value="">
                      Select status
                    </option>

                    {[
                      "Available",
                      "Unknown",
                      "Lost",
                      "Damaged",
                      "Reference Only"
                    ].map((status) => (

                      <option
                        key={status}
                        value={status}
                      >
                        {status}
                      </option>

                    ))}

                  </select>

                ) : (

                  <input
                    required={
                      !(
                        tab === "Inventory" &&
                        field === "shelf"
                      )
                    }
                    value={values[field] || ""}
                    placeholder={
                      "Enter " +
                      field.replaceAll("_", " ")
                    }
                    onChange={(e) =>
                      setValues({
                        ...values,
                        [field]: e.target.value
                      })
                    }
                  />

                )}

              </label>

            ))}

            <button
              type="submit"
              disabled={busy}
            >

              {busy
                ? "Processing..."
                : tab === "Issue"
                ? "Issue Book"
                : tab === "Return"
                ? "Return Book"
                : tab === "Add book"
                ? "Add Book"
                : "Update Inventory"}

            </button>

          </form>

        )}

        {/* =====================================
            DATA TABLE
        ===================================== */}

        {list && (

          <div className="admin-table">

            {list.length > 0 ? (

              <table>

                <thead>

                  <tr>

                    {Object.keys(list[0]).map(
                      (key) => (

                        <th key={key}>

                          {key.replaceAll("_", " ")}

                        </th>

                      )
                    )}

                    {(tab === "Fines" ||
                      tab === "Catalogue") && (

                      <th>Action</th>

                    )}

                  </tr>

                </thead>

                <tbody>

                  {list.map((row, index) => (

                    <tr key={index}>

                      {Object.keys(list[0]).map(
                        (key) => (

                          <td key={key}>

                            {String(row[key] ?? "—")}

                          </td>

                        )
                      )}

                      {/* VIEW PHYSICAL COPIES */}

                      {tab === "Catalogue" && (

                        <td>

                          {row.catalogue_id &&
                            !row.accession_no && (

                            <button
                              disabled={busy}
                              onClick={() =>
                                run(async () => {

                                  const result =
                                    await api(
                                      "/api/librarian/catalogue/" +
                                      row.catalogue_id +
                                      "/copies"
                                    );

                                  setData(result);

                                })
                              }
                            >
                              View Copies
                            </button>

                          )}

                        </td>

                      )}

                      {/* RECORD FINE PAYMENT */}

                      {tab === "Fines" && (

                        <td>

                          <button
                            disabled={
                              busy ||
                              row.paid ||
                              !row.return_date
                            }
                            onClick={() =>
                              run(async () => {

                                await api(
                                  "/api/librarian/pay/" +
                                  row.id,
                                  "POST"
                                );

                                await load();

                                setNotice(
                                  "Payment recorded successfully."
                                );

                              })
                            }
                          >

                            {row.paid
                              ? "Paid"
                              : "Record Payment"}

                          </button>

                        </td>

                      )}

                    </tr>

                  ))}

                </tbody>

              </table>

            ) : (

              <p>No records found.</p>

            )}

          </div>

        )}

      </main>

    </div>

  );
}