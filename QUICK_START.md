# SpendMint Frontend - Quick Start Guide

## 🚀 Get Started in 5 Minutes

### Prerequisites

- Node.js 16+ installed
- Laravel backend running on `http://localhost:8000`
- Backend database seeded with test data

---

## Step 1: Install Dependencies

```bash
npm install
```

---

## Step 2: Configure API URL

The `.env` file is already created with the default configuration:

```env
VITE_API_BASE_URL=http://localhost:8000/api
```

**If your backend is on a different URL**, update the `.env` file.

---

## Step 3: Start the Development Server

```bash
npm run dev
```

The app will open at `http://localhost:5173`

---

## Step 4: Login

Use one of these test accounts (from your backend):

### Demo Credentials

| Email | Role | Password |
|-------|------|----------|
| `employee@spendmint.com` | Employee | `password` |
| `manager@spendmint.com` | Manager | `password` |
| `accounts@spendmint.com` | Accounts | `password` |
| `admin@spendmint.com` | Admin | `password` |

**Note**: The actual credentials depend on your backend database seeders.

---

## Step 5: Test the Integration

After logging in, open the browser DevTools (F12) and check:

1. **Network Tab**: See API calls to your backend
2. **Console**: No errors should appear
3. **Application Tab → Local Storage**: Check for `spendmint_token`

---

## 📁 Project Structure

```
src/
├── services/          # API service classes (NEW - Using Axios)
│   ├── apiService.ts  # Axios-based HTTP client
│   ├── requestService.ts
│   ├── userService.ts
│   ├── categoryService.ts
│   ├── departmentService.ts
│   ├── dashboardService.ts
│   ├── notificationService.ts
│   └── uploadService.ts
├── types/
│   └── api.ts         # TypeScript types (NEW)
├── contexts/
│   └── AuthContext.tsx # Updated for real API
├── components/        # React components
├── pages/            # Page components
└── data/
    └── mockData.ts    # Legacy mock data (to be replaced)
```

---

## 🔧 Using the API Services

### Example: Fetch Requests

```typescript
import { requestService } from './services';

// In your component
const fetchRequests = async () => {
  try {
    const response = await requestService.getRequests({
      status: 'pending',
      per_page: 20
    });
    
    console.log('Requests:', response.data);
  } catch (error) {
    console.error('Error:', error);
  }
};
```

### Example: Create a Request

```typescript
import { requestService } from './services';

const createRequest = async () => {
  try {
    const response = await requestService.createRequest({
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
    });
    
    console.log('Created:', response.data);
  } catch (error) {
    console.error('Error:', error);
  }
};
```

---

## 🛠️ Available Services

All services are exported from `src/services/index.ts`:

```typescript
import {
  apiService,         // Core HTTP client
  requestService,     // Request management
  userService,        // User management
  categoryService,    // Category management
  departmentService,  // Department management
  dashboardService,   // Dashboard & reports
  notificationService,// Notifications
  uploadService,      // File uploads
} from './services';
```

---

## ⚠️ Troubleshooting

### CORS Error

**Problem**: `Access-Control-Allow-Origin` error

**Solution**: Update Laravel `config/cors.php`:

```php
'allowed_origins' => ['http://localhost:5173'],
'supports_credentials' => true,
```

### 401 Unauthorized

**Problem**: Every request returns 401

**Solution**: 
1. Check backend is running
2. Check Sanctum is configured
3. Clear browser localStorage and login again

### Connection Refused

**Problem**: `ERR_CONNECTION_REFUSED`

**Solution**:
1. Verify backend is running: `php artisan serve`
2. Check backend URL in `.env` file
3. Verify backend is on port 8000

### Token Not Saving

**Problem**: Token disappears after refresh

**Solution**: Check browser DevTools → Application → Local Storage for `spendmint_token`

---

## 📚 Documentation

- **Detailed API Guide**: See `API_INTEGRATION_GUIDE.md`
- **Implementation Summary**: See `IMPLEMENTATION_SUMMARY.md`
- **Axios Migration Guide**: See `AXIOS_MIGRATION.md`
- **Backend API Docs**: See `D:\php\spendmint\backend\API_DOCUMENTATION.md`

---

## 🧪 Testing the API

### Test Authentication

```bash
# In browser console after logging in
console.log(localStorage.getItem('spendmint_token'));
```

### Test API Call

```bash
# In browser console after logging in
import { requestService } from './services';
const result = await requestService.getRequests();
console.log(result);
```

---

## 🎯 Next Steps

### For Developers

1. **Replace Mock Data in Components**: Update components to use API services
2. **Add Loading States**: Show spinners while data is loading
3. **Add Error Handling**: Display user-friendly error messages
4. **Add Success Notifications**: Toast messages for successful actions

### Priority Components to Update

1. ✅ `Login.tsx` - Already updated
2. 🔄 Dashboard pages - Use `dashboardService`
3. 🔄 Request pages - Use `requestService`
4. 🔄 User management - Use `userService`
5. 🔄 Category management - Use `categoryService`
6. 🔄 Department management - Use `departmentService`

---

## 🐛 Common Issues

| Issue | Cause | Fix |
|-------|-------|-----|
| Login fails | Backend not running | Start backend: `php artisan serve` |
| CORS errors | CORS not configured | Update `config/cors.php` |
| 422 errors | Invalid data format | Check API documentation for correct format |
| Token expired | Token older than 24h | Logout and login again |

---

## 💡 Pro Tips

1. **Use DevTools Network Tab**: Monitor all API calls
2. **Check Backend Logs**: See errors in Laravel logs
3. **Read API Docs**: Refer to backend documentation for data formats
4. **Use TypeScript**: Let TypeScript catch errors before runtime
5. **Test in Postman**: Test API endpoints independently

---

## 🔑 Environment Variables

```env
# API Configuration
VITE_API_BASE_URL=http://localhost:8000/api

# For production
# VITE_API_BASE_URL=https://api.yourproductiondomain.com/api
```

---

## 📞 Support

- Backend API Docs: `D:\php\spendmint\backend\API_DOCUMENTATION.md`
- Detailed Guide: `API_INTEGRATION_GUIDE.md`
- Implementation Details: `IMPLEMENTATION_SUMMARY.md`
- Axios Migration: `AXIOS_MIGRATION.md`

---

## ✨ What's New

### ✅ Implemented Features

- Real API authentication with Laravel Sanctum
- Complete API service layer for all resources (using **Axios**)
- TypeScript types matching backend models
- File upload support with validation and progress tracking
- Axios interceptors for automatic token management
- Error handling and loading states
- Token management and persistence
- Request/response interceptors for centralized error handling

### 🔄 Status

**API Integration**: ✅ Complete  
**Component Updates**: 🔄 In Progress  
**Testing**: 🔄 Pending  

---

Happy Coding! 🚀