import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { booksAPI } from '../api/apiClient';
import '../styles/Dashboard.css';

const Dashboard = () => {
  const { user, isAdmin, logout } = useAuth();
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchBooks();
  }, []);

  const fetchBooks = async () => {
    try {
      setLoading(true);
      const response = await booksAPI.getAllBooks();
      setBooks(response.data.data.books);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch books');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleDeleteBook = async (bookId) => {
    if (!window.confirm('Are you sure you want to delete this book?')) return;

    try {
      await booksAPI.deleteBook(bookId);
      setBooks(books.filter((b) => b._id !== bookId));
      alert('Book deleted successfully');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete book');
    }
  };

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>Book Management System</h1>
        <div className="user-info">
          <span>{user?.name}</span>
          <span className={`role ${isAdmin() ? 'admin' : 'user'}`}>{isAdmin() ? 'Admin' : 'User'}</span>
          <button onClick={handleLogout}>Logout</button>
        </div>
      </header>

      <main className="dashboard-content">
        <div className="actions-bar">
          <h2>Books Library</h2>
          {isAdmin() && (
            <button onClick={() => navigate('/create-book')} className="btn-primary">
              + Add New Book
            </button>
          )}
        </div>

        {error && <div className="error-message">{error}</div>}

        {loading ? (
          <div className="loading">Loading books...</div>
        ) : (
          <div className="books-grid">
            {books.length === 0 ? (
              <p className="no-books">No books available</p>
            ) : (
              books.map((book) => (
                <div key={book._id} className="book-card">
                  <h3>{book.title}</h3>
                  <p className="author">by {book.author}</p>
                  {book.category && <p className="category">{book.category}</p>}
                  <p className="description">{book.description?.substring(0, 100)}...</p>
                  <div className="book-meta">
                    {book.isbn && <span>ISBN: {book.isbn}</span>}
                    {book.pages && <span>{book.pages} pages</span>}
                    {book.price && <span>${book.price}</span>}
                  </div>
                  <div className="book-actions">
                    <button onClick={() => navigate(`/book/${book._id}`)}>View</button>
                    {isAdmin() && (
                      <>
                        <button onClick={() => navigate(`/edit-book/${book._id}`)} className="btn-edit">
                          Edit
                        </button>
                        <button onClick={() => handleDeleteBook(book._id)} className="btn-delete">
                          Delete
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default Dashboard;
