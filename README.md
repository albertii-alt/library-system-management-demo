# Library Management System - Frontend

A lightweight frontend for the Library Management System. This is a static HTML/CSS/JavaScript application that can be deployed to Vercel.

## Features

- 📚 Add and view books
- 👥 Register library members
- 🔄 Borrow and return books
- 🌙 Dark mode toggle
- ✨ Beautiful glassmorphism UI
- 💾 **Local Storage Persistence** - Works completely offline! Demo data is stored in browser localStorage
- 🔄 **Smart Fallback** - Automatically switches to localStorage if backend API is unavailable

## Local Development

### Prerequisites
- A modern web browser (Chrome, Firefox, Safari, Edge)
- Python 3.x (for local testing) or any HTTP server

### Running Locally

1. Clone this repo and navigate to the frontend directory:
```bash
cd frontend
```

2. Start a local HTTP server:
```bash
# Using Python 3
python -m http.server 3000

# Or using Node.js (if you have http-server installed)
npx http-server -p 3000
```

3. Open your browser and go to `http://localhost:3000`

4. Make sure your backend API is running on `http://localhost:8080`

## Deployment to Vercel

### Step 1: Create a GitHub Repository

1. Initialize a git repo in the `frontend` folder:
```bash
git init
git add .
git commit -m "Initial commit"
```

2. Create a new repository on [GitHub](https://github.com/new)

3. Push your code:
```bash
git remote add origin https://github.com/YOUR_USERNAME/library-frontend.git
git branch -M main
git push -u origin main
```

### Step 2: Deploy on Vercel

1. Go to [vercel.com](https://vercel.com) and sign in with your GitHub account

2. Click **Add New...** → **Project**

3. Select your `library-frontend` repository

4. In the **Environment Variables** section, add:
   - **Name:** `REACT_APP_API_URL`
   - **Value:** Your backend API URL (e.g., `https://your-backend.herokuapp.com`)

5. Click **Deploy**

Your frontend will be live! 🎉

## Environment Variables

The frontend uses the following logic to determine the API URL:

```javascript
const API_URL = window.location.hostname === 'localhost' 
  ? 'http://localhost:8080'
  : (window.REACT_APP_API_URL || 'https://your-backend-api.herokuapp.com');
```

- **Local Development:** Defaults to `http://localhost:8080`
- **Production:** Uses `REACT_APP_API_URL` environment variable set in Vercel

### Setting API URL in Vercel

1. Go to your Vercel project settings
2. Navigate to **Settings** → **Environment Variables**
3. Add `REACT_APP_API_URL` with your backend API URL

## Local Storage & Demo Mode

### What is Local Storage Mode?

The frontend automatically detects if your backend API is unavailable and switches to **Local Storage Mode**. This means:

✅ **No backend needed** - Everything works completely in the browser
✅ **Demo data included** - Pre-populated with sample books and members
✅ **Full CRUD support** - Add, view, borrow, and return books
✅ **Persistent** - Data persists across browser sessions
⚠️ **Per-browser storage** - Data is stored locally on each browser/device

### How It Works

1. On page load, the app tries to connect to your backend API
2. If the API is unreachable, it automatically activates **Local Storage Mode**
3. All operations (add book, borrow, return, etc.) are stored in browser localStorage
4. Console message: `📦 Local Storage Mode Activated - Demo data ready`

### Demo Data

The app comes with pre-loaded demo data:

**Books:**
- The Great Gatsby by F. Scott Fitzgerald (available)
- To Kill a Mockingbird by Harper Lee (available)
- 1984 by George Orwell (not available)

**Members:**
- John Doe (Student)
- Jane Smith (Teacher)

### Testing Local Storage

Open your browser's Developer Tools (F12) and:

```javascript
// Access stored books
JSON.parse(localStorage.getItem('books'))

// Access stored members
JSON.parse(localStorage.getItem('members'))

// Clear all data (to start fresh)
localStorage.clear()

// Re-initialize demo data
StorageManager.clearAll()
```

### Use Cases

Perfect for:
- **Portfolio demos** - No backend deployment needed
- **Offline testing** - Works without internet connection
- **Presentations** - Demo the UI/UX without infrastructure
- **Learning** - Understand how CRUD operations work

## Backend CORS Setup (Optional)

**Note:** This is only needed if you deploy a backend. The frontend works perfectly fine with Local Storage Mode!

If you're connecting to a backend API, your API must allow CORS requests from your Vercel frontend domain.

### For Java (SparkJava)

Add CORS headers in your `Main.java`:

```java
import static spark.Spark.*;

public class Main {
    public static void main(String[] args) {
        // Enable CORS
        before((request, response) -> {
            response.header("Access-Control-Allow-Origin", "*");
            response.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
            response.header("Access-Control-Allow-Headers", "Content-Type");
        });

        options("/*", (request, response) -> {
            String accessControlRequestHeaders = request.headers("Access-Control-Request-Headers");
            if (accessControlRequestHeaders != null) {
                response.header("Access-Control-Allow-Headers", accessControlRequestHeaders);
            }
            return "OK";
        });

        // Your existing routes...
    }
}
```

## Troubleshooting

### "Failed to fetch" errors
- Check that your backend API URL is correct
- Verify CORS is enabled in your backend
- Ensure your backend is running and accessible

### "No members/books available"
- Make sure your backend API is properly configured
- Check the browser console (F12) for specific error messages

### Environment variables not working
- Redeploy after adding environment variables in Vercel
- Vercel requires a redeploy to use new environment variables

## File Structure

```
frontend/
├── index.html          # Main HTML file
├── index.css           # Styling
├── index.js            # JavaScript logic
├── package.json        # Project metadata
├── vercel.json         # Vercel deployment config
├── .gitignore          # Git ignore rules
└── README.md           # This file
```

## Need the background image?

The `index.css` references `books2.jpg`. Copy it from the backend resources:

```bash
cp ../src/main/resources/public/html/books2.jpg ./
```

If you don't have the image, the app will still work with a fallback color.

---

Happy deploying! 🚀
