# Medicine Management System Documentation

## Overview
A complete medicine management system has been implemented with user-facing features for browsing medicines and admin features for managing inventory.

## Features Implemented

### 1. **Medicine Schema** (`models/medicine.js`)
Complete MongoDB schema with the following fields:

**Main Fields:**
- `name` - Medicine name (required)
- `genericName` - Generic/chemical name
- `description` - Detailed description
- `price` - Cost in rupees (required)
- `dosage` - Dosage information (e.g., 500mg, 2 tablets daily)
- `manufacturer` - Manufacturing company
- `expiryDate` - Expiration date
- `stock` - Available quantity (required)
- `category` - Medicine category (required)
- `isAvailable` - Availability status (default: true)

**Additional Fields:**
- `image` - Product image URL
- `usages` - Array of use cases
- `precautions` - Array of warnings/precautions
- `sideEffects` - Array of potential side effects

**Review System:**
- `comments` - Embedded comment schema with:
  - `user` - Reference to User model
  - `userName` & `userEmail` - User details
  - `comment` - Review text
  - `rating` - 1-5 star rating
  - `isApproved` - Moderation flag
  - `createdAt` - Timestamp

- `avgRating` - Average rating calculation
- `totalComments` - Total review count

---

## API Routes (`routes/medicines.js`)

### User Routes

#### 1. **Get All Medicines** (Search & Filter)
```
GET /medicines
```
**Query Parameters:**
- `search` - Search by name, generic name, description, or manufacturer
- `category` - Filter by category
- `page` - Pagination (default: 1)

**Features:**
- Full-text search across multiple fields
- Category filtering
- 12 medicines per page
- Sorting by latest

---

#### 2. **Get Medicine Details**
```
GET /medicines/:id
```
**Returns:**
- Complete medicine information
- All comments with user details
- Average rating calculation

---

#### 3. **Add Comment/Review**
```
POST /medicines/:id/comment
```
**Required:**
- User must be logged in
- Body: `comment[comment]` - Review text (5-500 characters)
- Body: `comment[rating]` - Rating (1-5)

**Features:**
- Validates comment length
- Auto-calculates average rating
- Updates comment count

---

#### 4. **Delete Comment**
```
DELETE /medicines/:id/comment/:commentId
```
**Rules:**
- Only comment author can delete
- Updates ratings automatically
- Auto-removes from average calculation

---

### Admin Routes

#### 5. **Get All Medicines (Admin)**
```
GET /admin/medicines
```
**Returns:**
- All medicines in table format
- Edit and delete options
- Stock status visualization

---

#### 6. **Create New Medicine Form**
```
GET /admin/medicines/new
```

---

#### 7. **Create New Medicine**
```
POST /admin/medicines
```
**Body:** All medicine fields in `medicine` object

---

#### 8. **Edit Medicine Form**
```
GET /admin/medicines/:id/edit
```

---

#### 9. **Update Medicine**
```
PUT /admin/medicines/:id
```
**Body:** All medicine fields in `medicine` object

---

#### 10. **Delete Medicine**
```
DELETE /admin/medicines/:id
```

---

## Views Created

### User Views

#### 1. **`views/products/medicines.ejs`**
- Grid view of all medicines
- Search bar with multiple fields
- Category filter dropdown
- Pagination controls
- Stock status indicators
- Rating display
- "View Details" button for each medicine

#### 2. **`views/products/medicineDetail.ejs`**
- Full medicine details
- Image display
- Price and stock information
- Star rating system
- Usages list with checkmarks
- Precautions list with warnings
- Side effects list
- Review section (sidebar):
  - Add review form (if logged in)
  - Display all reviews
  - Delete own reviews
  - Star rating for each review

---

### Admin Views

#### 3. **`views/products/adminMedicines.ejs`**
- Table of all medicines
- Edit/Delete/View buttons
- Stock status highlighting
- Category display
- Review count

#### 4. **`views/products/newMedicine.ejs`**
- Form to add new medicine
- All fields including:
  - Basic info (name, generic name, price, stock)
  - Category selection
  - Dosage and manufacturer
  - Expiry date picker
  - Image URL input
  - Multi-line textarea for usages/precautions/side effects
- Form validation

#### 5. **`views/products/editMedicine.ejs`**
- Pre-filled form with existing data
- Same fields as newMedicine.ejs
- Update and Cancel buttons

---

## Validation Schema (`schema.js`)

### Medicine Validation
```javascript
{
  name: required string
  price: required number (min 0)
  stock: required number (min 0)
  category: required enum
  dosage, manufacturer, description: optional strings
  sideEffects, precautions, usages: optional arrays
}
```

### Comment Validation
```javascript
{
  comment: required string (5-500 chars)
  rating: required number (1-5)
}
```

---

## Sample Data

Run this command to add sample medicines:
```bash
node init/medicines.js
```

**Included Medicines:**
1. Aspirin (Pain Relief)
2. Amoxicillin (Antibiotics)
3. Vitamin C (Vitamins)
4. Paracetamol (Pain Relief)
5. Metformin (Diabetes)

---

## Setup Instructions

### 1. Install Dependencies
```bash
npm install
```

### 2. Create `.env` file
```
ATLUSDB_URL=mongodb://localhost:27017/tiniylink
SECRET=your-secret-key
NODE_ENV=development
```

### 3. Initialize Sample Data (Optional)
```bash
node init/medicines.js
```

### 4. Start Server
```bash
node app.js
```

### 5. Access Application
- **User Dashboard:** http://localhost:3000/medicines
- **Admin Panel:** http://localhost:3000/admin/medicines

---

## Feature Highlights

### Search & Filter
- Real-time search across multiple fields
- Category-based filtering
- Case-insensitive search
- Pagination support

### Review System
- 1-5 star ratings
- User comments with timestamps
- Auto-calculated average ratings
- Delete own reviews
- Review count tracking

### Admin Management
- Full CRUD operations
- Stock management
- Category organization
- Availability status toggle
- Bulk actions ready

### User Experience
- Responsive design with Tailwind CSS
- Clear information hierarchy
- Easy navigation
- Intuitive forms
- Flash messages for feedback

---

## Technologies Used
- **Backend:** Express.js, Node.js
- **Database:** MongoDB with Mongoose
- **Frontend:** EJS templating, Tailwind CSS
- **Validation:** Joi
- **Authentication:** Passport.js

---

## Future Enhancements
- [ ] Shopping cart functionality
- [ ] Order management system
- [ ] Payment integration
- [ ] Email notifications
- [ ] Admin analytics dashboard
- [ ] Advanced filtering options
- [ ] Medicine comparison feature
- [ ] Wishlist functionality
- [ ] User medicine history

---

## File Structure
```
initialweb/
├── models/
│   ├── medicine.js (NEW)
│   └── user.js
├── routes/
│   ├── medicines.js (NEW)
│   └── [other routes]
├── views/products/
│   ├── medicines.ejs (NEW)
│   ├── medicineDetail.ejs (NEW)
│   ├── adminMedicines.ejs (NEW)
│   ├── newMedicine.ejs (NEW)
│   └── editMedicine.ejs (NEW)
├── init/
│   └── medicines.js (NEW)
├── schema.js (UPDATED)
└── app.js (UPDATED)
```

---

## Notes
- Comments are auto-approved (can be changed in routes)
- Search is case-insensitive
- Pagination: 12 medicines per page
- Average rating updates automatically
- Stock count decreases can be added to cart system
