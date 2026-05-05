# Medicine Management System - Getting Started

## ✅ Setup Complete!

Your medicine management system is ready to use. The server is running on **http://localhost:3000**

---

## 🚀 Quick Start

### Option 1: Load Sample Data
Run this in a new terminal to populate with sample medicines:
```bash
cd /home/navgurukul/Desktop/client-project-2/initialweb
node init/medicines.js
```

This will add 5 sample medicines:
- Aspirin (Pain Relief)
- Amoxicillin (Antibiotics)
- Vitamin C (Vitamins)
- Paracetamol (Pain Relief)
- Metformin (Diabetes)

---

## 📱 Access Points

### For Users
1. **Browse Medicines**: http://localhost:3000/medicines
   - Search by name, generic name, or manufacturer
   - Filter by category
   - View detailed information
   - Add reviews (after login)

2. **View Details**: Click on any medicine to see:
   - Complete information
   - Usages, precautions, side effects
   - Customer reviews and ratings
   - Option to add your own review

3. **Add Reviews** (Login Required)
   - Rate with 1-5 stars
   - Write your experience
   - Delete your own reviews anytime

---

### For Admins
1. **Manage Medicines**: http://localhost:3000/admin/medicines
   - View all medicines in table format
   - Edit medicine details
   - Delete medicines
   - Manage stock

2. **Add New Medicine**: Click "+ Add New Medicine"
   - Fill in all medicine details
   - Add usages, precautions, side effects
   - Set price and stock

3. **Edit Medicine**: Click "Edit" on any medicine
   - Update all information
   - Modify stock
   - Change availability status

---

## 🔍 Search & Filter Features

### Search Options
- Medicine name (e.g., "Aspirin")
- Generic/chemical name
- Description
- Manufacturer name

### Categories Available
- Pain Relief
- Cold & Flu
- Antibiotics
- Vitamins
- Digestive
- Skin Care
- Diabetes
- Blood Pressure
- Allergy
- Others

---

## 💬 Review System

### Adding a Review
1. Login to your account
2. Go to medicine detail page
3. Scroll to "Add Your Review" section
4. Select 1-5 stars
5. Write your comment (5-500 characters)
6. Click "Post Review"

### Viewing Reviews
- See all reviews with ratings
- Sort by recent
- View reviewer name and date
- Delete your own reviews

### Rating Calculation
- Automatic average rating
- Total review count displayed
- Updated in real-time

---

## 📋 Medicine Details Available

Each medicine includes:
- **Name & Generic Name**
- **Description** - What it does
- **Price** - Cost in rupees
- **Dosage** - How to take it
- **Manufacturer** - Who makes it
- **Expiry Date** - Expiration info
- **Stock Status** - Available quantity
- **Usages** - What it's used for
- **Precautions** - Warnings and notes
- **Side Effects** - Potential reactions
- **Category** - Medicine type
- **Customer Reviews** - Ratings and comments

---

## 🛠️ Technical Details

### Database: MongoDB
- URL: `mongodb://localhost:27017/tiniylink`
- Collections: medicines, users, sessions

### API Endpoints

**User Endpoints:**
```
GET    /medicines              - List all medicines
GET    /medicines?search=...   - Search medicines
GET    /medicines?category=... - Filter by category
GET    /medicines/:id          - View details
POST   /medicines/:id/comment  - Add review (login required)
DELETE /medicines/:id/comment/:commentId - Delete review
```

**Admin Endpoints:**
```
GET    /admin/medicines        - List all medicines (table)
GET    /admin/medicines/new    - Add form
POST   /admin/medicines        - Create medicine
GET    /admin/medicines/:id/edit - Edit form
PUT    /admin/medicines/:id    - Update medicine
DELETE /admin/medicines/:id    - Delete medicine
```

---

## 🔐 Authentication

- **Login Required For:**
  - Adding reviews
  - Deleting own reviews
  - Admin access (can be added)

- **Not Required For:**
  - Browsing medicines
  - Viewing details
  - Reading reviews
  - Searching

---

## 📝 Data Format

### Adding Medicine (Form Data)
```
medicine[name]           - Required
medicine[genericName]    - Optional
medicine[description]    - Optional
medicine[price]          - Required (number)
medicine[stock]          - Required (number)
medicine[category]       - Required (dropdown)
medicine[dosage]         - Optional
medicine[manufacturer]   - Optional
medicine[expiryDate]     - Optional (date)
medicine[image]          - Optional (URL)
medicine[usages]         - Optional (textarea, newlines)
medicine[precautions]    - Optional (textarea, newlines)
medicine[sideEffects]    - Optional (textarea, newlines)
```

### Adding Comment (Form Data)
```
comment[comment]  - Required (5-500 chars)
comment[rating]   - Required (1-5 stars)
```

---

## ⚙️ Configuration

Edit `.env` file to change:
```
ATLUSDB_URL=mongodb://localhost:27017/tiniylink
SECRET=your-secret-key-here
NODE_ENV=development
```

---

## 📚 Documentation

Full documentation available in: `MEDICINES_DOCS.md`

---

## ✨ Features Implemented

✅ Medicine database with detailed information
✅ Search and filtering system
✅ Pagination (12 medicines per page)
✅ User review system with ratings
✅ Admin CRUD operations
✅ Stock management
✅ Category organization
✅ Responsive design (Tailwind CSS)
✅ Flash messages for user feedback
✅ Form validation

---

## 🐛 Troubleshooting

### MongoDB Connection Failed
```bash
# Make sure MongoDB is running
# Check if connection string is correct in .env
```

### Module Not Found Error
```bash
npm install
```

### Port Already in Use
Edit `app.js` and change port 3000 to another port:
```javascript
app.listen(3001, () => {...})
```

---

## 📞 Need Help?

Refer to `MEDICINES_DOCS.md` for:
- Complete API documentation
- Database schema details
- View file structures
- Setup instructions
- Future enhancement ideas

---

**Happy coding! 🚀**
