
# Library Book Lending Manager

## Project Description
The Library Book Lending Manager is a MERN Stack web application
used to manage library books, issue books to members, track returns,
calculate late return fines, and monitor library statistics.

## Technologies Used
- MongoDB Atlas
- Express.js
- React.js
- Node.js
- CSS
- Vite

## Features
- Add, view, edit and delete books.
- Automatically generate unique Book Codes.
- Validate ISBN (10 or 13 digits).
- Manage book categories and copies.
- Issue books to library members.
- Set a due date of 14 days from the issue date.
- Return books and calculate fines.
- Fine calculation: ₹5 per day after the due date.
- Prevent duplicate active issues for the same member and book.
- Display overdue loan status.
- Search books by title and author.
- Filter books by category and availability.
- Pagination (5 books per page).
- Dashboard statistics.

## Project Structure

library-book-manager/
│
├── backend/
│   ├── models/
│   ├── routes/
│   ├── .env
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── index.html
│
└── README.md

## Installation and Setup

### 1. Clone the repository

git clone YOUR_GITHUB_REPOSITORY_URL

### 2. Backend Setup

cd backend
npm install

Create a .env file inside backend:

PORT=5000
MONGO_URI=YOUR_MONGODB_ATLAS_CONNECTION_STRING

Start the backend:

npm run dev

Backend URL:
http://localhost:5000

### 3. Frontend Setup

Open another terminal:

cd frontend
npm install
npm run dev

Frontend URL:
http://localhost:5173

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/books | Get all books |
| GET | /api/books/:id | Get book details |
| POST | /api/books | Add a book |
| PUT | /api/books/:id | Edit a book |
| DELETE | /api/books/:id | Delete a book |
| POST | /api/loans/issue/:bookId | Issue a book |
| GET | /api/loans/book/:bookId | Get loan history |
| PUT | /api/loans/return/:loanId | Return a book |
| GET | /api/stats | Get dashboard statistics |

## Fine Calculation

- Loan duration: 14 days.
- Fine: ₹5 per day after the due date.
- No fine is charged for on-time or early returns.

Example:

Due Date: 03-11-2026
Return Date: 26-11-2026
Late Days: 23
Fine: 23 × 5 = ₹115

## Screenshots

Add your actual application screenshots here.

### Dashboard
![Dashboard](screenshots/dashboard.png)

### Loan History
![Loan History](screenshots/loan-history.png)

## Author

Your Name
