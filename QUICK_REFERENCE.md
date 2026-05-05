# Medicine Management System - Quick Reference

## 🎯 Common Tasks

### 1. Load Sample Data
```bash
cd initialweb
node init/medicines.js
```
Output: Creates 5 sample medicines

---

### 2. Browse Medicines
```
URL: http://localhost:3000/medicines
Features:
- Grid view of all medicines
- Search bar (search by name, generic name, description, manufacturer)
- Category filter dropdown
- Click any medicine to view details
```

---

### 3. Search Medicines
```
http://localhost:3000/medicines?search=aspirin
http://localhost:3000/medicines?category=Pain%20Relief
http://localhost:3000/medicines?search=aspirin&category=Pain%20Relief&page=2
```

---

### 4. View Medicine Details
```
URL: http://localhost:3000/medicines/{id}
Shows:
- Full medicine information
- Complete description
- Usages with checkmarks
- Precautions with warnings
- Side effects with symbols
- Customer reviews section
```

---

### 5. Add a Review (User)
```
1. Login first
2. Go to medicine detail page
3. Fill "Add Your Review" form:
   - Select 1-5 stars
   - Write comment (5-500 chars)
   - Click "Post Review"
```

---

### 6. Admin: Add New Medicine
```
URL: http://localhost:3000/admin/medicines/new

Form Fields:
- Name (required)
- Generic Name
- Description
- Price (required)
- Stock (required)
- Category (required dropdown)
- Dosage
- Manufacturer
- Expiry Date
- Image URL
- Usages (paste each on new line)
- Precautions (paste each on new line)
- Side Effects (paste each on new line)
```

---

### 7. Admin: Edit Medicine
```
URL: http://localhost:3000/admin/medicines/{id}/edit
Same form as Add, but pre-filled with current data
```

---

### 8. Admin: Delete Medicine
```
URL: http://localhost:3000/admin/medicines
Click Delete button → Confirm → Medicine removed
```

---

### 9. Admin: View All Medicines
```
URL: http://localhost:3000/admin/medicines
Shows table with:
- Name and Generic Name
- Category
- Price
- Stock count
- Number of reviews
- Availability status
- Action buttons (View/Edit/Delete)
```

---

## 🗄️ Database Structure

### Medicine Schema
```javascript
{
  name: String (required),
  genericName: String,
  description: String,
  price: Number (required),
  dosage: String,
  manufacturer: String,
  expiryDate: Date,
  stock: Number (required),
  category: Enum,
  sideEffects: [String],
  precautions: [String],
  usages: [String],
  image: String,
  comments: [CommentSchema],
  avgRating: Number,
  totalComments: Number,
  isAvailable: Boolean,
  timestamps: auto
}
```

### Comment Schema (Embedded)
```javascript
{
  user: ObjectId (ref: User),
  userName: String,
  userEmail: String,
  comment: String,
  rating: Number (1-5),
  isApproved: Boolean,
  createdAt: Date
}
```

---

## 🔗 API Routes Summary

| Method | URL | Purpose | Auth |
|--------|-----|---------|------|
| GET | /medicines | List all medicines | - |
| GET | /medicines/:id | View details | - |
| POST | /medicines/:id/comment | Add review | ✓ Login |
| DELETE | /medicines/:id/comment/:commentId | Delete review | ✓ Own only |
| GET | /admin/medicines | Admin list | - |
| GET | /admin/medicines/new | Add form | - |
| POST | /admin/medicines | Create | - |
| GET | /admin/medicines/:id/edit | Edit form | - |
| PUT | /admin/medicines/:id | Update | - |
| DELETE | /admin/medicines/:id | Delete | - |

---

## 📁 Files Created

```
models/
  └── medicine.js (New)

routes/
  └── medicines.js (New)

views/products/
  ├── medicines.ejs (New)
  ├── medicineDetail.ejs (New)
  ├── adminMedicines.ejs (New)
  ├── newMedicine.ejs (New)
  ├── editMedicine.ejs (New)

init/
  └── medicines.js (New)

Documentation/
  ├── MEDICINES_DOCS.md (New)
  ├── MEDICINE_SETUP.md (New)
  └── QUICK_REFERENCE.md (This file)
```

---

## 🔄 Form Submission Flow

### Adding Medicine
```
GET /admin/medicines/new
    ↓
User fills form
    ↓
POST /admin/medicines
    ↓
Validate with Joi
    ↓
Save to MongoDB
    ↓
Redirect to /admin/medicines
```

### Adding Review
```
User logs in
    ↓
GET /medicines/{id}
    ↓
User fills review form
    ↓
POST /medicines/{id}/comment
    ↓
Validate comment length & rating
    ↓
Add to comments array
    ↓
Recalculate avgRating
    ↓
Redirect to /medicines/{id}
```

---

## 🎨 Categories

```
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
```

---

## ⚡ Quick Tips

1. **Searching Works On:**
   - Medicine name
   - Generic/chemical name
   - Description
   - Manufacturer

2. **Pagination:**
   - 12 medicines per page
   - Auto-paginates results
   - Preserves search/filter in pagination

3. **Ratings:**
   - Calculated automatically
   - Updates when review added/deleted
   - Shows up instantly

4. **Stock Management:**
   - Can set to any number
   - Shows status on product card
   - Admin can update anytime

5. **Images:**
   - Store as URL
   - Any image hosting service works
   - Default placeholder if none provided

---

## 🛡️ Validation Rules

### Medicine Fields
- **name**: Required, min 1 char
- **price**: Required, min 0
- **stock**: Required, min 0
- **category**: Required, must be from enum

### Comments
- **comment**: Required, 5-500 characters
- **rating**: Required, 1-5 (integer)

---

## 🌐 Query Examples

```
# Search for paracetamol
/medicines?search=paracetamol

# Filter antibiotics
/medicines?category=Antibiotics

# Search + Filter
/medicines?search=aspirin&category=Pain%20Relief

# Pagination
/medicines?page=2

# Complex query
/medicines?search=tablet&category=Vitamins&page=3
```

---

## 💾 Environment Variables

```
ATLUSDB_URL=mongodb://localhost:27017/tiniylink
SECRET=your-secret-key
NODE_ENV=development
```

---

## 🧪 Testing

### Test Search
1. Go to /medicines
2. Search "aspirin"
3. Should show Aspirin medicine

### Test Add Review
1. Login first
2. Go to medicine detail
3. Fill review form
4. Check if review appears

### Test Admin
1. Go to /admin/medicines
2. Click "Add New Medicine"
3. Fill form and submit
4. Should appear in list

---

## 📞 Common Issues

### Medicine not appearing?
- Check if database is connected
- Run `node init/medicines.js` to add samples
- Check MongoDB connection URL

### Search not working?
- Make sure field names are correct
- Search is case-insensitive
- Try searching for full name first

### Review not saving?
- Check if logged in
- Comment must be 5-500 chars
- Rating must be 1-5

### Admin pages not loading?
- Check routes are added in app.js
- Check medicine model is imported
- Restart server

---

## 🚀 Next Steps

1. Load sample data: `node init/medicines.js`
2. Visit: http://localhost:3000/medicines
3. Create account and add review
4. Go to admin: http://localhost:3000/admin/medicines
5. Add new medicine
6. Test search and filters

**Enjoy! 🎉**
