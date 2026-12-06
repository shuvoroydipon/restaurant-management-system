# Restaurant Management System

A full-stack web application built with **Django + Django REST Framework** (backend) and **React.js** (frontend) — Batch 10, Module 31 Assignment.

Restaurant owners manage food categories, menu items, tables, orders and billing. Customers register, browse the menu, add food to the cart, place orders and track order status.

## Features

### Authentication & Roles
- User registration, login, logout (Token Authentication, password hashing)
- Role-based access: Admin (staff) vs Customer — customers cannot access admin pages or APIs

### Admin / Restaurant Manager
- **Dashboard:** total food items, categories, customers, orders, today's orders, total sales, recent orders
- **Category Management:** create, view, update, delete food categories
- **Food Management:** add, update, delete menu items, change availability (customers only see available items)
- **Table Management:** add tables, change status (Available / Reserved / Occupied), delete
- **Order Management:** view all orders, update order status (Pending → Confirmed → Preparing → Ready → Completed / Cancelled), mark payment as paid
- **Billing:** bill per order with items, subtotal and total; payment methods Cash / Card / Mobile Banking; payment status Pending / Paid (simulated, no real gateway)

### Customer
- Browse menu with search and category filter, view food details
- Shopping cart (backend cart): add, increase/decrease quantity, remove, subtotal & total
- Checkout with table selection and payment method; **order total is calculated on the backend** from menu prices
- My Orders + order details with live status and bill

## Tech Stack

- **Backend:** Python, Django, Django REST Framework, SQLite, Token Authentication, django-cors-headers
- **Frontend:** React 19 + Vite, React Router v7, Axios, plain CSS (responsive)

## Project Structure

```
restaurant-management-system/
├── backend/            # Django + DRF
│   ├── config/         # settings, urls
│   ├── restaurant/     # models, serializers, views, urls, seed command
│   ├── requirements.txt
│   └── manage.py
└── frontend/           # React + Vite
    ├── src/
    │   ├── api/        # axios client
    │   ├── context/    # AuthContext
    │   ├── components/ # Navbar, ProtectedRoute
    │   └── pages/      # Home, Menu, Cart, Checkout, Orders, Admin pages
    └── .env.example
```

## Setup Instructions

### Backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # macOS / Linux
pip install -r requirements.txt
python manage.py migrate
python manage.py seed_data   # demo data: 6 categories, 18 foods, 6 tables
python manage.py runserver   # API at http://localhost:8000/api
```

Demo accounts (created by `seed_data`):
- **Admin:** username `admin`, password `admin123`
- **Customer:** username `dipon`, password `dipon123`

### Frontend

```bash
cd frontend
npm install
npm run dev                  # app at http://localhost:5173
```

The frontend talks to the backend at `http://localhost:8000/api` by default.
To use a different backend URL, copy `.env.example` to `.env` and set `VITE_API_URL`.

## API Endpoints (main ones)

| Method | Endpoint | Purpose |
|---|---|---|
| POST | /api/register/ | User registration |
| POST | /api/login/ | User login |
| POST | /api/logout/ | User logout |
| GET | /api/categories/ | Get categories |
| POST | /api/categories/ | Create category (admin) |
| GET | /api/foods/ | Get food items |
| POST | /api/foods/ | Create food item (admin) |
| GET | /api/foods/:id/ | Get food details |
| PUT | /api/foods/:id/ | Update food (admin) |
| DELETE | /api/foods/:id/ | Delete food (admin) |
| GET | /api/tables/ | Get restaurant tables |
| GET | /api/cart/ | Get my cart |
| POST | /api/cart/ | Add item to cart |
| GET | /api/orders/ | Get permitted orders |
| POST | /api/orders/ | Place an order |
| GET | /api/orders/:id/ | Get order details |
| PATCH | /api/orders/:id/ | Update order status (admin) |
| GET | /api/dashboard/ | Dashboard statistics (admin) |
| GET | /api/payments/ | Payment records |

## Live Project Link

(Deploy the backend on Render/Railway and the frontend on Vercel/Netlify, then paste the live URLs here.)

## Screenshots

(Add screenshots of the Home page, Menu, Cart, Checkout, My Orders and Admin Dashboard here.)
