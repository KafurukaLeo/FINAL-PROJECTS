# Inter University Library System

A comprehensive library management system that allows multiple universities to share and access educational resources seamlessly. The system supports role-based access control with dynamic permission management.

## Features

### Public Access (No Login Required)
- Browse and search for books across all connected universities
- View book details, ratings, and reviews
- Read book summaries and author information
- View university notice boards

### Authenticated Access
Users must log in to:
- Download book PDFs
- Share/upload new books
- Post reviews and ratings
- Access personalized dashboards

## User Roles & Permissions

### Admin Role
**Full system access with all permissions:**
- Manage universities (create, edit, delete)
- Manage users (create, edit, activate/deactivate)
- Manage roles and permissions (dynamic role creation)
- Manage all books in the system
- Post notices to any university
- View comprehensive reports and analytics
- Download books and post reviews

### Staff Role
**University staff with management capabilities:**
- Manage books (edit and delete books)
- Post notices to their university's notice board
- View university-specific reports
- Download books and post reviews

### Student Role
**Basic access for students:**
- Upload and share new books
- Download book PDFs
- Post reviews and ratings for books

## Default Credentials

### Admin Account
- **Email:** admin@interlibrary.edu
- **Password:** admin123
- **Access:** Full system administration

### Staff Account
- **Email:** staff@harvard.edu
- **Password:** staff123
- **University:** Harvard University
- **Access:** Staff management capabilities

### Student Accounts
- **MIT Student**
  - Email: student@mit.edu
  - Password: student123
  - University: Massachusetts Institute of Technology

- **Harvard Student**
  - Email: student@harvard.edu
  - Password: student123
  - University: Harvard University

## Dynamic Role & Permission Management

The system includes a comprehensive role and permission management interface accessible to admins:

### Available Permissions
1. **Universities Category**
   - `manage_universities` - Create, edit, and delete universities

2. **Users Category**
   - `manage_users` - Create, edit, and manage user accounts
   - `manage_roles` - Create and manage roles and permissions

3. **Books Category**
   - `manage_books` - Edit and delete any books in the system
   - `share_books` - Upload and share new books
   - `download_books` - Download book PDFs
   - `post_reviews` - Post reviews and ratings for books

4. **Notices Category**
   - `manage_notices` - Create and manage notice board posts

5. **Reports Category**
   - `view_reports` - View system reports and analytics

### Creating Custom Roles
1. Log in as admin
2. Navigate to Admin Dashboard → Roles tab
3. Click "Create Role"
4. Define role name and description
5. Select permissions from categorized list
6. Save the new role

Custom roles can then be assigned to users through the User Management interface.

## System Architecture

### Technology Stack
- **Frontend:** Next.js 16 with React 19
- **Styling:** Tailwind CSS v4 with shadcn/ui components
- **Backend:** Next.js API routes with JSON-based storage
- **Authentication:** JWT-less session management with localStorage

### Data Storage
The system uses in-memory JSON structures for data persistence:
- Users with role-based permissions
- Universities with branding (logos, colors)
- Books with metadata and PDF links
- Reviews and ratings
- Download tracking
- Notice board posts
- Roles and permissions

## Key Features

### Search & Discovery
- Google-like search interface
- Search by title, author, or ISBN
- Filter by university
- View book ratings and reviews

### Book Management
- Upload books with cover images
- Rich metadata (title, author, ISBN, summary)
- PDF storage and download tracking
- Review system with star ratings

### University Branding
- Custom university logos
- Primary color theming per university
- University-specific notice boards

### Analytics & Reports
- System-wide statistics
- University-specific metrics
- Book download tracking
- User activity reports

## Getting Started

1. Clone the repository
2. Install dependencies: `npm install`
3. Run development server: `npm run dev`
4. Open http://localhost:3000
5. Use demo credentials to explore different roles

## Navigation

### For All Users (Logged Out)
- Home page with book search
- Browse all books
- View book details and reviews
- Read notice boards

### For Students
- Home → Search and browse books
- Share Book → Upload new books
- My Downloads → View download history
- My Reviews → Manage your reviews

### For Staff
- Staff Dashboard → Post notices
- Staff Dashboard → View reports
- Manage university books

### For Admin
- Admin Dashboard → Universities management
- Admin Dashboard → User management
- Admin Dashboard → Roles & permissions
- Admin Dashboard → Book management
- Admin Dashboard → System reports

## Security Notes

- This is a demonstration system with simplified authentication
- In production, implement proper password hashing (bcrypt)
- Use secure session management (HTTP-only cookies)
- Add CSRF protection
- Implement rate limiting
- Use environment variables for sensitive data

## Support

For issues or questions, contact the system administrator at admin@interlibrary.edu
