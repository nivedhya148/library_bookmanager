
import React, { useEffect, useState } from "react";

import {
  Library,
  BookOpen,
  Users,
  Clock,
  IndianRupee,
  Plus,
  Search,
  Pencil,
  Trash2,
  RotateCcw,
  History,
  X,
  ChevronLeft,
  ChevronRight
} from "lucide-react";

import "./App.css";

import {
  getBooks,
  addBook,
  editBook,
  deleteBook,
  issueBook,
  returnBook,
  getLoanHistory,
  getStats
} from "./api";

const categories = [
  "Fiction",
  "Science",
  "History",
  "Technology",
  "Biography",
  "Other"
];

const emptyForm = {
  title: "",
  author: "",
  isbn: "",
  category: "Fiction",
  totalCopies: 1
};

function App() {
  const [books, setBooks] = useState([]);
  const [stats, setStats] = useState({});
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [availableOnly, setAvailableOnly] = useState(false);

  const [modal, setModal] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [selectedBook, setSelectedBook] = useState(null);
  const [history, setHistory] = useState([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [issueForm, setIssueForm] = useState({
    memberName: "",
    memberId: "",
    issueDate: new Date().toLocaleDateString("en-CA")
  });

  const notify = (msg) => {
    setMessage(msg);
    setError("");
  };

  const fail = (err) => {
    setError(
      err.response?.data?.message ||
      err.message ||
      "Something went wrong"
    );
    setMessage("");
  };

  const refresh = async () => {
    try {
      const [bookRes, statsRes] = await Promise.all([
        getBooks({
          page,
          search,
          category,
          availableOnly
        }),
        getStats()
      ]);

      setBooks(bookRes.data.data.books);
      setTotalPages(
        Math.max(1, bookRes.data.data.totalPages)
      );
      setStats(statsRes.data.data);

    } catch (err) {
      fail(err);
    }
  };

  useEffect(() => {
    refresh();
  }, [page, search, category, availableOnly]);

  const openAdd = () => {
    setForm(emptyForm);
    setModal("add");
    setError("");
  };

  const openEdit = (book) => {
    setSelectedBook(book);

    setForm({
      title: book.title,
      author: book.author,
      totalCopies: book.totalCopies
    });

    setModal("edit");
    setError("");
  };

  const submitBook = async (e) => {
    e.preventDefault();

    if (!form.title.trim() || !form.author.trim()) {
      setError("Title and author are required");
      return;
    }

    if (modal === "add") {
      if (!/^(\d{10}|\d{13})$/.test(form.isbn)) {
        setError("ISBN must contain exactly 10 or 13 digits");
        return;
      }

      if (
        !Number.isInteger(Number(form.totalCopies)) ||
        form.totalCopies < 1 ||
        form.totalCopies > 20
      ) {
        setError("Total copies must be between 1 and 20");
        return;
      }
    }

    setLoading(true);

    try {
      if (modal === "add") {
        await addBook(form);
        notify("Book added successfully!");
      } else {
        await editBook(selectedBook._id, form);
        notify("Book updated successfully!");
      }

      setModal("");
      await refresh();

    } catch (err) {
      fail(err);
    } finally {
      setLoading(false);
    }
  };

  const removeBook = async (book) => {
    if (!window.confirm(`Delete "${book.title}"?`)) {
      return;
    }

    try {
      await deleteBook(book._id);
      notify("Book deleted successfully!");
      await refresh();

    } catch (err) {
      fail(err);
    }
  };

  const openIssue = (book) => {
    setSelectedBook(book);

    setIssueForm({
      memberName: "",
      memberId: "",
      issueDate: new Date().toLocaleDateString("en-CA")
    });

    setModal("issue");
    setError("");
  };

  const submitIssue = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      await issueBook({
        bookId: selectedBook._id,
        ...issueForm
      });

      notify("Book issued successfully!");
      setModal("");
      await refresh();

    } catch (err) {
      fail(err);
    } finally {
      setLoading(false);
    }
  };

  const showHistory = async (book) => {
    try {
      setSelectedBook(book);

      const response = await getLoanHistory(book._id);

      setHistory(response.data.data);
      setModal("history");
      setError("");

    } catch (err) {
      fail(err);
    }
  };

  const handleReturn = async (loan) => {
    if (!window.confirm("Confirm book return?")) {
      return;
    }

    try {
      await returnBook(loan._id);

      notify("Book returned successfully!");

      await showHistory(selectedBook);
      await refresh();

    } catch (err) {
      fail(err);
    }
  };

  return (
    <div className="app">

      <aside className="sidebar">

        <div className="brand">
          <div className="brand-icon">
            <Library size={25} />
          </div>

          <div>
            <h2>LibraDesk</h2>
            <small>LIBRARY MANAGEMENT</small>
          </div>
        </div>

        <div className="side-label">WORKSPACE</div>

        <div className="nav-item active">
          <BookOpen size={19} />
          Book Collection
        </div>

        <div className="side-note">
          Manage books, members and lending records in one place.
        </div>

        <div className="sidebar-bottom">
          <Library size={18} />
          <span>Library Admin Panel</span>
        </div>

      </aside>

      <main className="main">

        <header className="topbar">

          <div>
            <p className="eyebrow">LIBRARY / MANAGEMENT</p>
            <h1>Library Dashboard</h1>

            <p className="subheading">
              Manage your collection and lending activity.
            </p>
          </div>

          <button className="primary" onClick={openAdd}>
            <Plus size={18} />
            Add New Book
          </button>

        </header>

        {message && (
          <div className="alert success">
            {message}

            <button onClick={() => setMessage("")}>
              <X size={15} />
            </button>
          </div>
        )}

        {error && (
          <div className="alert danger">
            {error}

            <button onClick={() => setError("")}>
              <X size={15} />
            </button>
          </div>
        )}

        <section className="stats-grid">

          <Stat
            icon={<BookOpen />}
            label="Total Titles"
            value={stats.totalTitles ?? 0}
          />

          <Stat
            icon={<Library />}
            label="Total Copies"
            value={stats.totalCopies ?? 0}
          />

          <Stat
            icon={<Users />}
            label="Currently Issued"
            value={stats.issuedCopies ?? 0}
          />

          <Stat
            icon={<Clock />}
            label="Overdue Loans"
            value={stats.overdueLoans ?? 0}
            red
          />

          <Stat
            icon={<IndianRupee />}
            label="Fine Collected"
            value={`₹${stats.totalFineCollected ?? 0}`}
          />

        </section>

        <section className="content-card">

          <div className="section-heading">

            <div>
              <h2>Book Collection</h2>
              <p>Browse and manage all registered books.</p>
            </div>

            <span className="count">
              {books.length} books shown
            </span>

          </div>

          <div className="filters">

            <div className="search-box">
              <Search size={18} />

              <input
                placeholder="Search title or author..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
              />
            </div>

            <select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
            >
              <option value="">All Categories</option>

              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>

            <label className="available-filter">

              <input
                type="checkbox"
                checked={availableOnly}
                onChange={(e) => {
                  setAvailableOnly(e.target.checked);
                  setPage(1);
                }}
              />

              Available only

            </label>

          </div>

          <div className="table-wrap">

            <table>

              <thead>
                <tr>
                  <th>BOOK DETAILS</th>
                  <th>BOOK CODE</th>
                  <th>CATEGORY</th>
                  <th>AVAILABILITY</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>

              <tbody>

                {books.map((book) => (
                  <tr key={book._id}>

                    <td>
                      <strong>{book.title}</strong>
                      <small>by {book.author}</small>
                    </td>

                    <td>
                      <span className="book-code">
                        {book.bookCode}
                      </span>
                    </td>

                    <td>
                      <span className="category-tag">
                        {book.category}
                      </span>
                    </td>

                    <td>
                      <strong
                        className={
                          book.availableCopies === 0
                            ? "red"
                            : "green"
                        }
                      >
                        {book.availableCopies}/{book.totalCopies}
                      </strong>

                      <small>Available</small>
                    </td>

                    <td>
                      <div className="actions">

                        <button
                          title="Issue"
                          disabled={book.availableCopies === 0}
                          onClick={() => openIssue(book)}
                        >
                          <Plus size={17} />
                        </button>

                        <button
                          title="Edit"
                          onClick={() => openEdit(book)}
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          title="History"
                          onClick={() => showHistory(book)}
                        >
                          <History size={17} />
                        </button>

                        <button
                          title="Delete"
                          disabled={
                            book.availableCopies !== book.totalCopies
                          }
                          onClick={() => removeBook(book)}
                        >
                          <Trash2 size={17} />
                        </button>

                      </div>
                    </td>

                  </tr>
                ))}

                {books.length === 0 && (
                  <tr>
                    <td colSpan="5" className="empty">
                      No books found. Add your first book!
                    </td>
                  </tr>
                )}

              </tbody>

            </table>

          </div>

          <div className="pagination">

            <span>
              Page {page} of {totalPages}
            </span>

            <div>

              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                <ChevronLeft size={18} />
              </button>

              <button
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                <ChevronRight size={18} />
              </button>

            </div>

          </div>

        </section>

        <footer>
          LibraDesk · Library Book Lending Manager
        </footer>

      </main>

      {modal && (

        <div
          className="overlay"
          onClick={() => setModal("")}
        >

          <div
            className="modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="modal-header">

              <div>

                <h2>
                  {modal === "add" && "Add New Book"}
                  {modal === "edit" && "Edit Book"}
                  {modal === "issue" && "Issue Book"}
                  {modal === "history" && "Loan History"}
                </h2>

                <p>
                  {modal === "history"
                    ? selectedBook?.title
                    : "Enter the required details below."}
                </p>

              </div>

              <button
                className="close"
                onClick={() => setModal("")}
              >
                <X />
              </button>

            </div>

            {(modal === "add" || modal === "edit") && (

              <form onSubmit={submitBook}>

                <Field label="Book Title">
                  <input
                    required
                    value={form.title}
                    onChange={(e) =>
                      setForm({ ...form, title: e.target.value })
                    }
                  />
                </Field>

                <Field label="Author">
                  <input
                    required
                    value={form.author}
                    onChange={(e) =>
                      setForm({ ...form, author: e.target.value })
                    }
                  />
                </Field>

                {modal === "add" && (
                  <>

                    <Field label="ISBN">
                      <input
                        required
                        value={form.isbn}
                        maxLength={13}
                        inputMode="numeric"
                        onChange={(e) =>
                          setForm({ ...form, isbn: e.target.value })
                        }
                        placeholder="10 or 13 digits"
                      />
                    </Field>

                    <Field label="Category">
                      <select
                        value={form.category}
                        onChange={(e) =>
                          setForm({ ...form, category: e.target.value })
                        }
                      >
                        {categories.map((c) => (
                          <option key={c}>{c}</option>
                        ))}
                      </select>
                    </Field>

                  </>
                )}

                <Field label="Total Copies">
                  <input
                    required
                    type="number"
                    min="1"
                    max="20"
                    value={form.totalCopies}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        totalCopies: Number(e.target.value)
                      })
                    }
                  />
                </Field>

                {error && (
                  <p className="form-error">{error}</p>
                )}

                <button
                  className="primary full"
                  disabled={loading}
                >
                  {loading
                    ? "Saving..."
                    : modal === "add"
                      ? "Add Book"
                      : "Save Changes"}
                </button>

              </form>

            )}

            {modal === "issue" && (

              <form onSubmit={submitIssue}>

                <div className="selected-book">
                  <strong>{selectedBook?.title}</strong>

                  <span>
                    {selectedBook?.bookCode} ·{" "}
                    {selectedBook?.availableCopies} copies available
                  </span>
                </div>

                <Field label="Member Name">
                  <input
                    required
                    value={issueForm.memberName}
                    onChange={(e) =>
                      setIssueForm({
                        ...issueForm,
                        memberName: e.target.value
                      })
                    }
                  />
                </Field>

                <Field label="Member ID">
                  <input
                    required
                    value={issueForm.memberId}
                    onChange={(e) =>
                      setIssueForm({
                        ...issueForm,
                        memberId: e.target.value
                      })
                    }
                  />
                </Field>

                <Field label="Issue Date">
                  <input
                    required
                    type="date"
                    max={new Date().toLocaleDateString("en-CA")}
                    value={issueForm.issueDate}
                    onChange={(e) =>
                      setIssueForm({
                        ...issueForm,
                        issueDate: e.target.value
                      })
                    }
                  />
                </Field>

                {error && (
                  <p className="form-error">{error}</p>
                )}

                <button
                  className="primary full"
                  disabled={loading}
                >
                  {loading ? "Issuing..." : "Confirm Issue"}
                </button>

              </form>

            )}

            {modal === "history" && (

              <div className="history-list">

                {history.length === 0 && (
                  <p>No loan records found.</p>
                )}

                {history.map((loan) => (

                  <div className="loan-card" key={loan._id}>

                    <div className="loan-top">

                      <strong>{loan.memberName}</strong>

                      <div>

                        <span
                          className={`status ${loan.status.toLowerCase()}`}
                        >
                          {loan.status}
                        </span>

                        {loan.isOverdue && (
                          <span className="status overdue">
                            Overdue
                          </span>
                        )}

                      </div>

                    </div>

                    <p>Member ID: {loan.memberId}</p>

                    <div className="loan-details">

                      <span>
                        Issued: {formatDate(loan.issueDate)}
                      </span>

                      <span>
                        Due: {formatDate(loan.dueDate)}
                      </span>

                      <span>
                        Returned: {formatDate(loan.returnDate)}
                      </span>

                      <span>
                        Fine: ₹{loan.fine}
                      </span>

                    </div>

                    {!loan.returnDate && (

                      <button
                        className="return-btn"
                        onClick={() => handleReturn(loan)}
                      >
                        <RotateCcw size={15} />
                        Return Book
                      </button>

                    )}

                  </div>

                ))}

              </div>

            )}

          </div>

        </div>

      )}

    </div>
  );
}

function Stat({ icon, label, value, red }) {
  return (
    <div className="stat-card">

      <div className="stat-icon">{icon}</div>

      <p>{label}</p>

      <h2 className={red ? "red" : ""}>
        {value}
      </h2>

    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
    </label>
  );
}

function formatDate(date) {
  return date
    ? new Date(date).toLocaleDateString("en-IN")
    : "—";
}

export default App;
