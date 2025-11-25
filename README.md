# Google Calendar Clone

A full-featured Google Calendar clone built with Next.js, React, Express.js, and SQLite. This application replicates the core functionality of Google Calendar including event creation, recurring events, multiple views (Month, Week, Day, Schedule), and a modern, responsive UI.

## 📋 Table of Contents

- [Features](#features)
- [Technology Stack](#technology-stack)
- [Architecture](#architecture)
- [Setup and Installation](#setup-and-installation)
- [Running the Application](#running-the-application)
- [Business Logic and Edge Cases](#business-logic-and-edge-cases)
- [Animations and Interactions](#animations-and-interactions)
- [API Documentation](#api-documentation)
- [Future Enhancements](#future-enhancements)
- [Troubleshooting](#troubleshooting)

## ✨ Features

### Core Features
- **Multiple View Modes**: Month, Week, Day, and Schedule (Agenda) views
- **Event Management**: Create, edit, delete, and view events
- **Recurring Events**: Support for Daily, Weekly, Monthly, Yearly, Weekday, and Custom recurrence patterns
- **All-Day Events**: Toggle all-day events with proper time handling
- **Event Colors**: Customizable event colors for visual organization
- **Location Autocomplete**: Google Maps Places API integration for location suggestions
- **Holiday Integration**: Automatic display of holidays and festivals (including Hindi festivals)
- **Responsive Design**: Mobile-first design with adaptive layouts

### Advanced Features
- **Availability Status**: Mark events as Busy, Available, or Out of Office
- **Visibility Settings**: Default, Public, or Private event visibility
- **Notifications**: Configurable event reminders (popup, email)
- **Rich Text Editor**: Basic rich text formatting for event descriptions
- **Calendar Selection**: Multiple calendar support with color coding
- **Event Search**: (Planned) Search functionality for events
- **Quick Add**: (Planned) Quick event creation

## 🛠 Technology Stack

### Frontend
- **Next.js 14**: React framework with SSR/SSG capabilities
- **React 18**: UI library with hooks and modern patterns
- **TypeScript**: Type-safe JavaScript
- **CSS Modules**: Component-scoped styling
- **Google Maps Places API**: Location autocomplete

### Backend
- **Express.js**: RESTful API server
- **SQLite**: Lightweight, file-based database
- **CORS**: Cross-origin resource sharing
- **Body Parser**: Request body parsing middleware

### Development Tools
- **ESLint**: Code linting
- **Nodemon**: Auto-restart for backend development

## 🏗 Architecture

### Project Structure

```
google-calendar-clone/
├── frontend/
│   ├── components/
│   │   ├── Calendar.js          # Main calendar component
│   │   ├── EventModal.js        # Event creation/editing modal
│   │   ├── WeekView.js          # Week view component
│   │   ├── DayView.js           # Day view component
│   │   ├── ScheduleView.js      # Schedule/Agenda view
│   │   └── MonthGridView.js     # Month grid modal
│   ├── lib/
│   │   ├── api.js               # API client functions
│   │   ├── recurrence.js        # Recurrence logic
│   │   ├── holidays.js          # Holiday data and calculations
│   │   ├── googlePlaces.js      # Google Maps integration
│   │   └── locations.js         # Fallback location suggestions
│   ├── pages/
│   │   ├── index.js             # Main page
│   │   └── _app.js              # App wrapper
│   ├── styles/
│   │   ├── globals.css          # Global styles
│   │   └── *.module.css         # Component styles
│   └── public/
│       └── images/               # Static assets
├── backend/
│   ├── server.js                # Express server
│   └── calendar.db              # SQLite database (auto-generated)
└── README.md
```

### Architecture Patterns

#### 1. **Component-Based Architecture**
- Modular React components with single responsibility
- Props-based data flow
- State management using React hooks (useState, useEffect, useCallback)

#### 2. **API-First Design**
- RESTful API endpoints for all CRUD operations
- Separation of concerns between frontend and backend
- JSON-based data exchange

#### 3. **Database Schema**
```sql
CREATE TABLE events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  description TEXT,
  start_time TEXT NOT NULL,
  end_time TEXT NOT NULL,
  all_day INTEGER DEFAULT 0,
  color TEXT DEFAULT '#4285f4',
  location TEXT,
  notifications TEXT,
  recurrence TEXT DEFAULT 'none',
  availability TEXT DEFAULT 'busy',
  visibility TEXT DEFAULT 'default',
  calendar_name TEXT DEFAULT 'Muskan',
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP
)
```

#### 4. **Data Flow**
```
User Action → Component → API Call → Backend → Database
                ↓                              ↓
            State Update ← JSON Response ← Query Result
```

## 🚀 Setup and Installation

### Prerequisites
- **Node.js**: v18.0.0 or higher
- **npm**: v9.0.0 or higher
- **Google Maps API Key**: (Optional) For location autocomplete

### Step 1: Clone the Repository
```bash
git clone <repository-url>
cd google-calendar-clone
```

### Step 2: Install Frontend Dependencies
```bash
cd frontend
npm install
```

### Step 3: Install Backend Dependencies
```bash
cd ../backend
npm install
```

### Step 4: Configure Environment Variables

#### Frontend (.env.local)
Create `frontend/.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_google_maps_api_key_here
```

#### Backend
The backend uses default port 5000. To change it, set the `PORT` environment variable:
```bash
export PORT=3000  # Linux/Mac
set PORT=3000     # Windows
```

### Step 5: Set Up Google Maps API (Optional)
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Enable "Places API" and "Maps JavaScript API"
4. Create an API key
5. Restrict the API key:
   - Application restrictions: Websites
   - Website restrictions: `http://localhost/*`
   - API restrictions: Select "Places API" and "Maps JavaScript API"
6. Add the API key to `frontend/.env.local`

## 🏃 Running the Application

### Development Mode

#### Terminal 1: Start Backend Server
```bash
cd backend
npm start
# or for auto-reload:
npm run dev
```
Backend runs on `http://localhost:5000`

#### Terminal 2: Start Frontend Server
```bash
cd frontend
npm run dev
```
Frontend runs on `http://localhost:3000`

### Production Mode

#### Build Frontend
```bash
cd frontend
npm run build
npm start
```

#### Start Backend
```bash
cd backend
npm start
```

### Access the Application
Open your browser and navigate to:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000/api

## 🧠 Business Logic and Edge Cases

### 1. Recurring Events

#### Implementation
Recurring events are generated dynamically on the frontend using the `generateRecurringInstances()` function in `lib/recurrence.js`. This approach:
- Reduces database storage (only base event stored)
- Allows flexible date range queries
- Generates instances on-demand

#### Recurrence Types
- **Daily**: Every day from start date
- **Weekly**: Same day of week (e.g., every Wednesday)
- **Monthly**: Same day of month (e.g., 15th of each month)
- **Yearly**: Same date each year (e.g., January 15)
- **Weekday**: Monday through Friday only
- **Custom**: Configurable pattern (defaults to weekly)

#### Edge Cases Handled

**Month-End Edge Cases**
```javascript
// Example: Event on Jan 31, recurring monthly
// February has only 28/29 days
// Solution: Use last day of month (Feb 28/29)
const daysInNextMonth = new Date(nextYear, nextMonth + 1, 0).getDate();
const dayToUse = Math.min(targetDay, daysInNextMonth);
```

**Leap Year Handling**
```javascript
// Example: Event on Feb 29, recurring yearly
// Non-leap years: Use Feb 28
if (baseDate.getMonth() === 1 && baseDate.getDate() === 29) {
  const isLeapYear = (year) => (year % 4 === 0 && year % 100 !== 0) || (year % 400 === 0);
  if (!isLeapYear(next.getFullYear())) {
    next.setDate(28);
  }
}
```

**Time Preservation**
- Original event time is preserved across all recurring instances
- Duration between start and end time is maintained

**Infinite Loop Prevention**
- Maximum 1000 instances per query
- Date range validation before generation

### 2. Event Overlap Conflicts

#### Current Implementation
- Events can overlap (no conflict detection)
- Visual distinction through colors and availability status
- All-day events appear separately from time-specific events

#### Future Enhancement
```javascript
// Planned conflict detection
function detectConflicts(events) {
  const conflicts = [];
  for (let i = 0; i < events.length; i++) {
    for (let j = i + 1; j < events.length; j++) {
      if (eventsOverlap(events[i], events[j])) {
        conflicts.push({ event1: events[i], event2: events[j] });
      }
    }
  }
  return conflicts;
}
```

### 3. Date Range Queries

#### Efficient Date Filtering
```javascript
// Backend query optimization
const query = `SELECT * FROM events 
  WHERE (start_time >= ? OR end_time >= ?) 
  AND (start_time <= ? OR end_time <= ?)`;
```

#### Frontend Date Normalization
```javascript
// Normalize dates for consistent comparison
const normalizedStartDate = new Date(startDate);
normalizedStartDate.setHours(0, 0, 0, 0);
```

### 4. All-Day Events

#### Handling
- `all_day` flag stored as INTEGER (0 or 1) in database
- Time fields set to `00:00:00` (start) and `23:59:59` (end)
- Displayed separately in views (top section in Week/Day views)

### 5. Time Zone Handling

#### Current Implementation
- Uses browser's local time zone
- ISO 8601 format for date-time strings
- No explicit time zone conversion

#### Future Enhancement
- Store time zone with events
- Convert to user's preferred time zone
- Handle daylight saving time transitions

### 6. Event Filtering Across Views

#### Consistent Filtering Logic
```javascript
// Month view: Filter by date
const getEventsForDate = (date) => {
  const dateStr = formatDate(new Date(year, month, date));
  return events.filter(event => {
    const eventDate = event.date || event.start_time.split('T')[0];
    return eventDate === dateStr;
  });
};

// Week/Day view: Filter by time range
const getEventsForTime = (hour) => {
  const dayStart = new Date(currentDate);
  dayStart.setHours(hour, 0, 0, 0);
  const dayEnd = new Date(currentDate);
  dayEnd.setHours(hour + 1, 0, 0, 0);
  
  return events.filter(event => {
    const eventStart = new Date(event.start_time);
    const eventEnd = new Date(event.end_time);
    return eventStart < dayEnd && eventEnd > dayStart;
  });
};
```

## 🎨 Animations and Interactions

### 1. CSS Animations

#### Fade In
```css
@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}
```
Used for: Event chips, day cells, modal appearance

#### Slide Down
```css
@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
```
Used for: Dropdown menus, error banners

#### Pulse
```css
@keyframes pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.05); }
}
```
Used for: Today indicator, active buttons

#### Modal Slide In
```css
@keyframes modalSlideIn {
  from {
    opacity: 0;
    transform: scale(0.9) translateY(-20px);
  }
  to {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}
```
Used for: Event modal appearance

### 2. Hover Effects

#### Event Chips
```css
.eventChip:hover {
  opacity: 0.95;
  transform: translateY(-1px);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}
```

#### Day Cells
```css
.dayCell:hover:not(.emptyDay) {
  background: linear-gradient(135deg, #f8f9fa 0%, #ffffff 100%);
  transform: scale(1.02);
  z-index: 1;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.12);
}
```

### 3. Transition Effects

#### Smooth Transitions
```css
transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
```
Used for: Buttons, inputs, interactive elements

#### View Switching
- Opacity transition for smooth view changes
- Loading state with spinner overlay

### 4. Interactive Features

#### Click Handlers
- Event propagation prevention: `e.stopPropagation()`
- Default behavior prevention: `e.preventDefault()`
- Prevents unintended navigation and multiple triggers

#### Keyboard Navigation
- Tab navigation through form fields
- Enter to submit forms
- Escape to close modals
- Arrow keys for date navigation (planned)

#### Drag and Drop (Planned)
- Drag events to reschedule
- Drag to extend event duration

## 📡 API Documentation

### Base URL
```
http://localhost:5000/api
```

### Endpoints

#### GET /events
Fetch events within a date range.

**Query Parameters:**
- `start_date` (optional): Start date (YYYY-MM-DD)
- `end_date` (optional): End date (YYYY-MM-DD)

**Response:**
```json
[
  {
    "id": 1,
    "title": "Meeting",
    "description": "Team meeting",
    "start_time": "2025-01-15T10:00:00",
    "end_time": "2025-01-15T11:00:00",
    "all_day": 0,
    "color": "#4285f4",
    "location": "Conference Room",
    "recurrence": "weekly",
    "availability": "busy",
    "visibility": "default",
    "calendar_name": "Muskan"
  }
]
```

#### GET /events/:id
Fetch a single event by ID.

**Response:**
```json
{
  "id": 1,
  "title": "Meeting",
  ...
}
```

#### POST /events
Create a new event.

**Request Body:**
```json
{
  "title": "New Event",
  "description": "Event description",
  "start_time": "2025-01-15T10:00:00",
  "end_time": "2025-01-15T11:00:00",
  "all_day": 0,
  "color": "#4285f4",
  "location": "Location",
  "notifications": "[{\"method\":\"popup\",\"minutes\":10}]",
  "recurrence": "none",
  "availability": "busy",
  "visibility": "default",
  "calendarName": "Muskan"
}
```

**Response:**
```json
{
  "id": 2,
  "title": "New Event",
  ...
}
```

#### PUT /events/:id
Update an existing event.

**Request Body:** Same as POST /events

**Response:**
```json
{
  "id": 2,
  "title": "Updated Event",
  ...
}
```

#### DELETE /events/:id
Delete an event.

**Response:**
```json
{
  "message": "Event deleted successfully"
}
```

## 🔮 Future Enhancements

### High Priority
1. **Event Search**
   - Full-text search across titles, descriptions, locations
   - Filter by date range, color, calendar
   - Search suggestions and autocomplete

2. **Conflict Detection**
   - Visual indicators for overlapping events
   - Conflict resolution suggestions
   - Automatic scheduling alternatives

3. **Quick Add**
   - Natural language event creation
   - Keyboard shortcut (e.g., "q" key)
   - Parse dates from text input

4. **Event Details Sidebar**
   - Expandable event details panel
   - Related events display
   - Attendee management (if multi-user)

### Medium Priority
5. **Time Zone Support**
   - User time zone preferences
   - Automatic time zone conversion
   - Display multiple time zones

6. **Calendar Sharing**
   - Share calendars with other users
   - Public calendar links
   - Permission levels (view/edit)

7. **Recurrence End Date/Count**
   - Set end date for recurring events
   - Limit number of occurrences
   - Exception dates (skip specific occurrences)

8. **Event Attachments**
   - File uploads
   - Link attachments
   - Image previews

9. **Export/Import**
   - Export to iCal format
   - Import from Google Calendar
   - CSV export for events

### Low Priority
10. **Themes**
    - Dark mode
    - Custom color schemes
    - Seasonal themes

11. **Keyboard Shortcuts**
    - Full keyboard navigation
    - Power user shortcuts
    - Customizable shortcuts

12. **Mobile App**
    - React Native version
    - Push notifications
    - Offline support

13. **Analytics**
    - Event statistics
    - Time tracking
    - Productivity insights

14. **Integration**
    - Google Calendar sync
    - Outlook integration
    - Calendar API for third-party apps

## 🐛 Troubleshooting

### Common Issues

#### 1. Backend Not Starting
**Problem:** `Error: listen EADDRINUSE: address already in use`

**Solution:**
```bash
# Find process using port 5000
lsof -i :5000  # Mac/Linux
netstat -ano | findstr :5000  # Windows

# Kill the process
kill -9 <PID>  # Mac/Linux
taskkill /PID <PID> /F  # Windows
```

#### 2. Google Maps API Not Working
**Problem:** `ApiTargetBlockedMapError`

**Solution:**
1. Check API key restrictions in Google Cloud Console
2. Ensure `http://localhost/*` is in website restrictions
3. Verify Places API is enabled
4. Check API key billing status

#### 3. Events Not Appearing
**Problem:** Events created but not visible

**Solution:**
- Check browser console for errors
- Verify backend is running
- Check date range in API call
- Clear browser cache

#### 4. Recurring Events Not Working
**Problem:** All events show as daily

**Solution:**
- Check browser console for recurrence logs
- Verify recurrence value in database
- Ensure `recurrence.js` is imported correctly
- Check for case sensitivity issues

#### 5. Database Migration Issues
**Problem:** Missing columns in database

**Solution:**
```bash
# Delete database to recreate schema
rm backend/calendar.db
# Restart backend server
```

## 📝 License

This project is open source and available under the MIT License.

## 👥 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📧 Contact

For questions or support, please open an issue on the repository.

---

**Built with ❤️ using Next.js, React, and Express.js**

