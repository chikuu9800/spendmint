# SpendMint Frontend API Integration Guide

This guide explains how the frontend connects to the Laravel backend API and how to use the API services.

## Table of Contents

1. [Configuration](#configuration)
2. [Architecture](#architecture)
3. [Available Services](#available-services)
4. [Usage Examples](#usage-examples)
5. [Error Handling](#error-handling)
6. [Authentication](#authentication)
7. [File Uploads](#file-uploads)
8. [Environment Setup](#environment-setup)

---

## Configuration

### Environment Variables

The API base URL is configured via environment variables. Create a `.env` file in the project root:

```env
VITE_API_BASE_URL=http://localhost:8000/api
```

For production, update to your production backend URL:

```env
VITE_API_BASE_URL=https://api.yourproductiondomain.com/api
```

---

## Architecture

The API integration follows a service-based architecture:

```
src/
├── services/
│   ├── apiService.ts          # Core HTTP client with auth handling
│   ├── requestService.ts      # Request/expense management
│   ├── userService.ts         # User management
│   ├── categoryService.ts     # Category management
│   ├── departmentService.ts   # Department management
│   ├── dashboardService.ts    # Dashboard and reports
│   ├── notificationService.ts # Notifications
│   ├── uploadService.ts       # File uploads
│   └── index.ts              # Service exports
├── types/
│   └── api.ts                # TypeScript type definitions
└── contexts/
    └── AuthContext.tsx       # Authentication context (uses API)
```

### Key Features

- **Automatic Authentication**: Bearer token automatically included in requests
- **Error Handling**: Centralized error handling with proper HTTP status codes
- **TypeScript Support**: Full type safety with backend API types
- **File Upload Support**: Multipart/form-data with progress tracking
- **Token Management**: Automatic token storage and refresh handling

---

## Available Services

### 1. Authentication Service

Integrated into `AuthContext`. Automatically handles login, logout, and token management.

```typescript
import { useAuth } from './contexts/AuthContext';

function LoginComponent() {
  const { login, logout, user, isAuthenticated, isLoading } = useAuth();
  
  const handleLogin = async () => {
    const success = await login('user@example.com', 'password');
    if (success) {
      // Login successful
    }
  };
}
```

### 2. Request Service

Manage expense and pre-book requests:

```typescript
import { requestService } from './services';

// Get all requests
const response = await requestService.getRequests({
  page: 1,
  per_page: 20,
  status: 'pending',
  type: 'expense'
});

// Create request with file attachments
const newRequest = await requestService.createRequest(
  {
    type: 'expense',
    subject: 'Office Supplies',
    line_items: [
      {
        amount: 150.50,
        category_id: 1,
        description: 'Printer paper'
      }
    ],
    approvers: [2, 3]
  },
  [receiptFile] // Optional file attachments
);

// Submit request for approval
await requestService.submitRequest(requestId);

// Approve/reject request
await requestService.approveRequest(requestId, {
  action: 'approve',
  comment: 'Approved'
});

// Fund request (Accounts/Admin)
await requestService.fundRequest(requestId);
```

### 3. User Service

Manage users (Admin only):

```typescript
import { userService } from './services';

// Get all users
const users = await userService.getUsers({
  page: 1,
  per_page: 15,
  search: 'john'
});

// Create user
const newUser = await userService.createUser({
  email: 'newuser@example.com',
  fullName: 'Jane Smith',
  role: 'Employee',
  department: 'IT',
  isActive: true
});

// Get approvers
const approvers = await userService.getApprovers();
```

### 4. Category Service

Manage expense categories:

```typescript
import { categoryService } from './services';

// Get all categories
const categories = await categoryService.getCategories();

// Create category (Admin only)
const newCategory = await categoryService.createCategory({
  name: 'Travel',
  code: 'TRV',
  description: 'Business travel expenses',
  budget_limit: 10000,
  requires_approval: true
});
```

### 5. Department Service

Manage departments:

```typescript
import { departmentService } from './services';

// Get all departments
const departments = await departmentService.getDepartments();

// Get managers
const managers = await departmentService.getManagers();
```

### 6. Dashboard Service

Get dashboard statistics and reports:

```typescript
import { dashboardService } from './services';

// Get dashboard stats
const stats = await dashboardService.getDashboardStats();

// Get quick stats
const quickStats = await dashboardService.getQuickStats();

// Get spending report
const report = await dashboardService.getSpendingReport({
  by: 'category',
  date_from: '2025-01-01',
  date_to: '2025-12-31'
});
```

### 7. Notification Service

Manage notifications:

```typescript
import { notificationService } from './services';

// Get notifications
const notifications = await notificationService.getNotifications({
  per_page: 10
});

// Mark as read
await notificationService.markAsRead(notificationId);

// Mark all as read
await notificationService.markAllAsRead();

// Get unread count
const unreadCount = await notificationService.getUnreadCount();
```

### 8. Upload Service

Handle file uploads with validation:

```typescript
import { uploadService } from './services';

// Validate files before upload
const validation = uploadService.validateFiles(files);
if (!validation.valid) {
  console.error(validation.errors);
  return;
}

// Upload files with progress tracking
const response = await uploadService.uploadFiles(files, (progress) => {
  console.log(`Upload progress: ${progress}%`);
});

// Download file
const blob = await uploadService.downloadFile(filePath);

// Get file URL
const url = uploadService.getFileUrl(filePath);
```

---

## Usage Examples

### Example: Fetching and Displaying Requests

```typescript
import { useState, useEffect } from 'react';
import { requestService } from './services';
import type { Request } from './types/api';

function RequestList() {
  const [requests, setRequests] = useState<Request[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchRequests = async () => {
      try {
        setLoading(true);
        const response = await requestService.getRequests({
          status: 'pending',
          per_page: 20
        });
        
        if (response.success) {
          setRequests(response.data);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch requests');
      } finally {
        setLoading(false);
      }
    };

    fetchRequests();
  }, []);

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      {requests.map(request => (
        <div key={request.id}>
          {request.subject} - ${request.total_amount}
        </div>
      ))}
    </div>
  );
}
```

### Example: Creating a Request with File Upload

```typescript
import { useState } from 'react';
import { requestService, uploadService } from './services';

function CreateRequestForm() {
  const [files, setFiles] = useState<File[]>([]);
  const [uploadProgress, setUploadProgress] = useState(0);

  const handleSubmit = async (formData: any) => {
    try {
      // Validate files
      if (files.length > 0) {
        const validation = uploadService.validateFiles(files);
        if (!validation.valid) {
          alert(validation.errors.join('\n'));
          return;
        }
      }

      // Create request with files
      const response = await requestService.createRequest(
        {
          type: 'expense',
          subject: formData.subject,
          line_items: formData.lineItems,
          approvers: formData.approvers
        },
        files
      );

      if (response.success) {
        alert('Request created successfully!');
      }
    } catch (error) {
      alert(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* Form fields */}
      <input
        type="file"
        multiple
        onChange={(e) => setFiles(Array.from(e.target.files || []))}
      />
      <button type="submit">Create Request</button>
    </form>
  );
}
```

---

## Error Handling

All API services throw errors that should be caught and handled:

```typescript
try {
  const response = await requestService.getRequests();
  // Handle success
} catch (error) {
  if (error instanceof Error) {
    // Handle specific error types
    switch (error.message) {
      case 'Authentication required. Please log in again.':
        // Redirect to login
        break;
      case 'You do not have permission to perform this action.':
        // Show permission error
        break;
      default:
        // Show generic error
        console.error(error.message);
    }
  }
}
```

### Common Error Status Codes

- **401**: Authentication required - token expired or invalid
- **403**: Permission denied - user doesn't have required role
- **404**: Resource not found
- **422**: Validation error - check form data
- **500**: Server error - contact support

---

## Authentication

Authentication is handled automatically via the `AuthContext`:

### Login Flow

1. User submits credentials
2. `AuthContext.login()` calls `/auth/login` endpoint
3. Backend returns user data and token
4. Token is stored in `localStorage` and `apiService`
5. All subsequent API calls include the token

### Token Management

- Token is automatically included in all API requests
- Token is verified on app initialization
- Invalid tokens are automatically cleared
- User is redirected to login on 401 errors

### Logout Flow

1. `AuthContext.logout()` calls `/auth/logout` endpoint
2. Token is revoked on backend
3. Local token and user data are cleared
4. User is redirected to login page

---

## File Uploads

### Supported File Types

- **Images**: JPG, JPEG, PNG
- **Documents**: PDF
- **Max Size**: 2MB per file

### Upload Process

1. Validate files using `uploadService.validateFiles()`
2. Upload using `requestService.createRequest()` with attachments
3. Or use `uploadService.uploadFiles()` directly
4. Track progress with callback function

### Example with Validation

```typescript
const files = [receiptFile1, receiptFile2];

// Validate
const validation = uploadService.validateFiles(files);
if (!validation.valid) {
  console.error('Validation errors:', validation.errors);
  return;
}

// Upload
const response = await uploadService.uploadFiles(files, (progress) => {
  console.log(`Upload progress: ${progress}%`);
});
```

---

## Environment Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

Create `.env` file:

```env
VITE_API_BASE_URL=http://localhost:8000/api
```

### 3. Start Backend

Ensure the Laravel backend is running:

```bash
cd ../backend
php artisan serve
```

### 4. Start Frontend

```bash
npm run dev
```

### 5. Test Connection

- Open browser to `http://localhost:5173`
- Try logging in with backend credentials
- Check browser console for API requests

---

## Backend Requirements

Ensure your Laravel backend is configured correctly:

1. **CORS**: Enable CORS for frontend origin
2. **Sanctum**: Laravel Sanctum must be configured
3. **Database**: Migrations and seeders must be run
4. **Storage**: Storage link must be created (`php artisan storage:link`)

### CORS Configuration

In `config/cors.php`:

```php
'paths' => ['api/*', 'sanctum/csrf-cookie'],
'allowed_origins' => ['http://localhost:5173'],
'supports_credentials' => true,
```

---

## Troubleshooting

### Issue: "Failed to fetch" errors

- **Solution**: Check backend is running and CORS is configured

### Issue: "Authentication required" on every request

- **Solution**: Check token is being saved (`localStorage.getItem('spendmint_token')`)

### Issue: File uploads failing

- **Solution**: Check file size (<2MB) and type (JPG, PNG, PDF)

### Issue: 422 Validation errors

- **Solution**: Check request data matches backend validation rules

---

## Next Steps

1. Update all React components to use API services instead of mock data
2. Add loading states to all API calls
3. Implement error boundaries for better error handling
4. Add toast notifications for API success/error messages
5. Test all API endpoints with real backend

---

## Additional Resources

- [Laravel API Documentation](../backend/API_DOCUMENTATION.md)
- [Backend Repository](../backend/)
- [Vite Environment Variables](https://vitejs.dev/guide/env-and-mode.html)