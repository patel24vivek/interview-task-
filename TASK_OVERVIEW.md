# Interview Task Overview: Business Portfolio Web Application

## 1. What Kind of Task Is This?
This is a **Full-Stack CRUD (Create, Read, Update, Delete) + Role-Based Web Application**.  
Interviewers assign this task to evaluate whether you can build a complete, real-world system connecting:
- **Frontend (UI):** Clean customer-facing pages and a private dashboard.
- **Backend (API / Server Logic):** Authentication, role checks, sorting, and pagination.
- **Database:** Persistent, structured storage for users and portfolio content.

---

## 2. What You Have to Build (Core Requirements)

### A. Two Main Sides of the Application
1. **Customer Side (Public View)**
   - Accessible to anyone without logging in.
   - Displays business portfolios, services, and projects.
   - Supports **pagination** and **date-wise sorting**.

2. **Admin / Dashboard Side (Private View)**
   - Includes **Register** and **Login** functionality.
   - Supports **two user roles**:
     - **Business Person:** Registers/logs in to create and manage their *own* business portfolio (profile, services, projects).
     - **Admin:** Has full system control—can view/manage *all* business persons and portfolios (approve, edit, or delete).

### B. Required Features
- **Authentication & Authorization:**
  - Secure registration and login (hashed passwords, session or JWT).
  - Role-based access control (RBAC) so a Business Person cannot access Admin-only controls or edit someone else's portfolio.
- **Pagination:**
  - Support selectable page sizes: **10, 25, or 50** items per page, with Next / Previous / Page number controls.
  - Must be handled at the database/API level (e.g., `LIMIT` and `OFFSET` or `skip` and `limit`).
- **Date-wise Sorting:**
  - Allow sorting portfolio items/businesses by **Newest First** (`DESC`) and **Oldest First** (`ASC`) using their creation/update timestamp (`created_at`).
- **Database Integration:**
  - All users, roles, and portfolio data must be stored in and queried from a real database.

---

## 3. What to Include in a Business Portfolio
A practical, well-rounded business portfolio should contain:
- **Business Profile:** Business name, logo/cover image, tagline, "About Us" description, category, location, and contact info (email/phone).
- **Services Offered:** List of services with title, description, and optional pricing/category.
- **Projects / Work Showcase:** Past work or case studies with title, description, image, and **created date** (ideal for demonstrating pagination and date-wise sorting).
- **Customer Inquiry Form (Optional Bonus):** Allows customers to send a message to a business, which the Business Person/Admin can view in their dashboard.

---

## 4. Why Do We Need a Database?
Without a database, any registered user or added project would be lost as soon as the page refreshes or the server restarts. A database is essential to:
1. **Persist Data:** Permanently store user accounts, roles, and portfolio items.
2. **Securely Manage Auth & Roles:** Verify login credentials and check whether a user is an `Admin` or `Business Person`.
3. **Perform Efficient Sorting & Pagination:** Query only the exact slice of data needed (e.g., *"Page 2, sorted by newest date first"*) directly from storage instead of loading everything into memory.

---

## 5. High-Level Data Structure (Conceptual)
- **Users Table / Collection:** `id`, `name`, `email`, `password_hash`, `role` (`admin` | `business_person`), `created_at`
- **Portfolios / Businesses Table:** `id`, `user_id` (owner), `business_name`, `tagline`, `about`, `email`, `phone`, `location`, `created_at`
- **Projects / Services Table:** `id`, `portfolio_id`, `title`, `description`, `image_url`, `category`, `created_at`
