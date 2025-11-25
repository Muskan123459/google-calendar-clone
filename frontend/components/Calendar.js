import { useState, useEffect, useCallback } from 'react';
import EventModal from './EventModal';
import ScheduleView from './ScheduleView';
import WeekView from './WeekView';
import DayView from './DayView';
import MonthGridView from './MonthGridView';
import styles from '../styles/Calendar.module.css';
import mobileStyles from '../styles/MobileHeader.module.css';
import { fetchEvents, createEvent, updateEvent, deleteEvent } from '../lib/api';
import { getHoliday, formatDateString } from '../lib/holidays';

export default function Calendar() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState([]);
  const [selectedDate, setSelectedDate] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [view, setView] = useState('schedule'); // 'month', 'week', 'day', 'schedule'
  const [showMonthGrid, setShowMonthGrid] = useState(false);

  // Get date range based on view
  const getDateRange = useCallback((date, viewType) => {
    if (viewType === 'day') {
      const dayStart = new Date(date);
      dayStart.setHours(0, 0, 0, 0);
      const dayEnd = new Date(date);
      dayEnd.setHours(23, 59, 59, 999);
      return {
        startDate: dayStart.toISOString().split('T')[0],
        endDate: dayEnd.toISOString().split('T')[0],
      };
    } else if (viewType === 'week') {
      const weekStart = new Date(date);
      const day = weekStart.getDay();
      weekStart.setDate(weekStart.getDate() - day);
      weekStart.setHours(0, 0, 0, 0);
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekEnd.getDate() + 6);
      weekEnd.setHours(23, 59, 59, 999);
      return {
        startDate: weekStart.toISOString().split('T')[0],
        endDate: weekEnd.toISOString().split('T')[0],
      };
    } else {
      // month or schedule - fetch full month to ensure all events are available
      const year = date.getFullYear();
      const month = date.getMonth();
      const firstDay = new Date(year, month, 1);
      const lastDay = new Date(year, month + 1, 0);
      return {
        startDate: firstDay.toISOString().split('T')[0],
        endDate: lastDay.toISOString().split('T')[0],
      };
    }
  }, []);

  // Load events from backend API
  const loadEvents = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const { startDate, endDate } = getDateRange(currentDate, view);
      const fetchedEvents = await fetchEvents(startDate, endDate);
      setEvents(fetchedEvents);
    } catch (err) {
      console.error('Error loading events:', err);
      setError('Failed to load events. Please make sure the backend server is running.');
      // Fallback to localStorage if API fails
      try {
        const savedEvents = localStorage.getItem('calendarEvents');
        if (savedEvents) {
          setEvents(JSON.parse(savedEvents));
        }
      } catch (e) {
        // Ignore localStorage errors
      }
    } finally {
      setLoading(false);
    }
  }, [currentDate, view, getDateRange]);

  // Load events when month changes
  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const getDaysInMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days = [];
    
    // Add empty cells for days before the first day of the month
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }
    
    // Add days of the month
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(i);
    }
    
    return days;
  };

  const getEventsForDate = (date) => {
    if (!date) return [];
    const dateStr = formatDate(new Date(currentDate.getFullYear(), currentDate.getMonth(), date));
    return events.filter(event => {
      // Check both date field and start_time field for compatibility
      // Also handle recurring instances which have date field set
      const eventDate = event.date || (event.start_time ? event.start_time.split('T')[0] : null);
      if (!eventDate) return false;
      
      // Normalize dates for comparison (ignore time)
      const eventDateNormalized = eventDate.split('T')[0];
      return eventDateNormalized === dateStr;
    });
  };

  const getHolidayForDate = (date) => {
    if (!date) return null;
    const dateStr = formatDate(new Date(currentDate.getFullYear(), currentDate.getMonth(), date));
    return getHoliday(dateStr);
  };

  const formatDate = (date) => {
    return date.toISOString().split('T')[0];
  };

  const handleDateClick = (day) => {
    if (day === null) return;
    const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
    setSelectedDate(date);
    setSelectedEvent(null);
    setShowModal(true);
  };

  const handleEventClick = (event, day, e) => {
    e.stopPropagation();
    setSelectedEvent(event);
    setSelectedDate(new Date(currentDate.getFullYear(), currentDate.getMonth(), day));
    setShowModal(true);
  };

  const handleSaveEvent = async (eventData) => {
    try {
      setError(null);
      let savedEvent;
      
      if (selectedEvent) {
        // Update existing event
        savedEvent = await updateEvent(selectedEvent.id, eventData);
      } else {
        // Create new event
        savedEvent = await createEvent(eventData);
      }
      
      // Reload events from backend to ensure we have the latest data with all fields
      // Force reload with current view's date range to ensure consistency
      await loadEvents();
      
      setShowModal(false);
      setSelectedEvent(null);
      setSelectedDate(null);
    } catch (err) {
      console.error('Error saving event:', err);
      setError('Failed to save event. Please try again.');
    }
  };

  const handleDeleteEvent = async (eventId) => {
    try {
      setError(null);
      await deleteEvent(eventId);
      setEvents(events.filter(e => e.id !== eventId));
      
      // Also remove from localStorage
      try {
        const updatedEvents = events.filter(e => e.id !== eventId);
        localStorage.setItem('calendarEvents', JSON.stringify(updatedEvents));
      } catch (e) {
        // Ignore localStorage errors
      }
      
      setShowModal(false);
      setSelectedEvent(null);
    } catch (err) {
      console.error('Error deleting event:', err);
      setError('Failed to delete event. Please try again.');
    }
  };

  const getWeekStart = (date) => {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day;
    return new Date(d.setDate(diff));
  };

  const goToPrevious = () => {
    const newDate = new Date(currentDate);
    if (view === 'day') {
      newDate.setDate(newDate.getDate() - 1);
    } else if (view === 'week') {
      newDate.setDate(newDate.getDate() - 7);
    } else {
      newDate.setMonth(newDate.getMonth() - 1);
    }
    setCurrentDate(newDate);
  };

  const goToNext = () => {
    const newDate = new Date(currentDate);
    if (view === 'day') {
      newDate.setDate(newDate.getDate() + 1);
    } else if (view === 'week') {
      newDate.setDate(newDate.getDate() + 7);
    } else {
      newDate.setMonth(newDate.getMonth() + 1);
    }
    setCurrentDate(newDate);
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  // Legacy functions for backward compatibility
  const goToPreviousMonth = goToPrevious;
  const goToNextMonth = goToNext;

  const days = getDaysInMonth(currentDate);
  const today = new Date();
  const isCurrentMonth = today.getMonth() === currentDate.getMonth() && 
                         today.getFullYear() === currentDate.getFullYear();

  const handleCreateEvent = async (eventData) => {
    try {
      setError(null);
      const savedEvent = await createEvent(eventData);
      setEvents([...events, savedEvent]);
      
      try {
        const allEvents = [...events, savedEvent];
        localStorage.setItem('calendarEvents', JSON.stringify(allEvents));
      } catch (e) {
        // Ignore localStorage errors
      }
    } catch (err) {
      console.error('Error creating event:', err);
      setError('Failed to create event. Please try again.');
    }
  };

  // Render schedule view with mobile header only if view is schedule
  if (view === 'schedule') {
    return (
      <div className={mobileStyles.appContainer}>
        {error && (
          <div className={styles.errorBanner}>
            {error}
            <button onClick={() => setError(null)} className={styles.errorClose}>×</button>
          </div>
        )}
        <div className={mobileStyles.mobileHeader}>
          <button className={mobileStyles.menuButton}>☰</button>
          <div className={mobileStyles.headerCenter}>
            <button 
              className={mobileStyles.navButton}
              onClick={goToPreviousMonth}
              aria-label="Previous month"
              title="Previous month"
            >
              ←
            </button>
            <div className={mobileStyles.headerTitle} onClick={() => setShowMonthGrid(true)}>
              {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
              <button className={mobileStyles.dropdownButton}>▼</button>
            </div>
            <button 
              className={mobileStyles.navButton}
              onClick={goToNextMonth}
              aria-label="Next month"
              title="Next month"
            >
              →
            </button>
          </div>
          <div className={mobileStyles.headerIcons}>
            <button className={mobileStyles.iconButton} onClick={goToToday} title="Today">📅</button>
            <select 
              className={mobileStyles.viewSelect}
              value={view}
              onChange={(e) => setView(e.target.value)}
              title="Switch view"
            >
              <option value="schedule">Schedule</option>
              <option value="month">Month</option>
              <option value="week">Week</option>
              <option value="day">Day</option>
            </select>
          </div>
        </div>
        
        {loading && (
          <div className={styles.loadingOverlay}>
            <div className={styles.spinner}></div>
          </div>
        )}
        
        <ScheduleView
          events={events}
          currentDate={currentDate}
          onEventClick={(event) => {
            setSelectedEvent(event);
            setShowModal(true);
          }}
          onDateClick={(date) => {
            setSelectedDate(date);
            setShowModal(true);
          }}
          onCreateEvent={handleCreateEvent}
          onDeleteEvent={handleDeleteEvent}
        />
        
        <button 
          className={mobileStyles.fab}
          onClick={() => {
            setSelectedDate(new Date());
            setSelectedEvent(null);
            setShowModal(true);
          }}
          aria-label="Create event"
        >
          <span className={mobileStyles.fabIcon}>+</span>
        </button>

        {showModal && (
          <EventModal
            selectedDate={selectedDate}
            selectedEvent={selectedEvent}
            onSave={handleSaveEvent}
            onDelete={handleDeleteEvent}
            onClose={() => {
              setShowModal(false);
              setSelectedEvent(null);
              setSelectedDate(null);
            }}
          />
        )}

        {showMonthGrid && (
          <MonthGridView
            currentDate={currentDate}
            onDateSelect={(date) => {
              setCurrentDate(date);
              setSelectedDate(date);
              setSelectedEvent(null);
              setShowMonthGrid(false);
              setShowModal(true);
            }}
            onClose={() => setShowMonthGrid(false)}
          />
        )}
      </div>
    );
  }

  return (
    <div className={styles.calendarContainer}>
      {error && (
        <div className={styles.errorBanner}>
          {error}
          <button onClick={() => setError(null)} className={styles.errorClose}>×</button>
        </div>
      )}
      <div className={styles.calendarHeader}>
        <div className={styles.headerLeft}>
          <h1 className={styles.title}>Calendar</h1>
          <button onClick={goToToday} className={styles.todayButton}>
            Today
          </button>
          <div className={styles.viewSwitcher}>
            <button 
              className={`${styles.viewButton} ${view === 'month' ? styles.active : ''}`}
              onClick={() => setView('month')}
            >
              Month
            </button>
            <button 
              className={`${styles.viewButton} ${view === 'week' ? styles.active : ''}`}
              onClick={() => setView('week')}
            >
              Week
            </button>
            <button 
              className={`${styles.viewButton} ${view === 'day' ? styles.active : ''}`}
              onClick={() => setView('day')}
            >
              Day
            </button>
            <button 
              className={`${styles.viewButton} ${view === 'schedule' ? styles.active : ''}`}
              onClick={() => setView('schedule')}
            >
              Schedule
            </button>
          </div>
        </div>
        <div className={styles.headerCenter}>
          <button onClick={goToPrevious} className={styles.navButton}>
            ←
          </button>
          <h2 className={styles.monthYear}>
            {view === 'day' 
              ? currentDate.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
              : view === 'week'
              ? `Week of ${getWeekStart(currentDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`
              : `${monthNames[currentDate.getMonth()]} ${currentDate.getFullYear()}`
            }
          </h2>
          <button onClick={goToNext} className={styles.navButton}>
            →
          </button>
        </div>
        <div className={styles.headerRight}>
          <button onClick={() => setShowModal(true)} className={styles.createButton}>
            + Create
          </button>
        </div>
      </div>

      {loading && (
        <div className={styles.loadingOverlay}>
          <div className={styles.spinner}></div>
        </div>
      )}
      
      {view === 'week' && (
        <WeekView
          events={events}
          currentDate={currentDate}
          onEventClick={(event) => {
            setSelectedEvent(event);
            setShowModal(true);
          }}
          onDateClick={(date) => {
            setSelectedDate(date);
            setShowModal(true);
          }}
          onTimeSlotClick={(date) => {
            setSelectedDate(date);
            setShowModal(true);
          }}
        />
      )}

      {view === 'day' && (
        <DayView
          events={events}
          currentDate={currentDate}
          onEventClick={(event) => {
            setSelectedEvent(event);
            setShowModal(true);
          }}
          onDateClick={(date) => {
            setSelectedDate(date);
            setShowModal(true);
          }}
          onTimeSlotClick={(date) => {
            setSelectedDate(date);
            setShowModal(true);
          }}
        />
      )}

      {view === 'month' && (
        <div className={styles.monthViewContainer}>
          <div className={`${styles.calendarGrid} ${loading ? styles.loading : ''}`}>
          {dayNames.map(day => (
            <div key={day} className={styles.dayHeader}>
              {day}
            </div>
          ))}

          {days.map((day, index) => {
          const dayEvents = getEventsForDate(day);
          const holiday = getHolidayForDate(day);
          const isToday = day !== null && isCurrentMonth && day === today.getDate();
          
          return (
            <div
              key={index}
              className={`${styles.dayCell} ${day === null ? styles.emptyDay : ''} ${isToday ? styles.today : ''} ${holiday ? styles.holidayDay : ''}`}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                handleDateClick(day, e);
              }}
            >
              {day !== null && (
                <>
                  <div className={styles.dayHeaderInner}>
                    <div className={styles.dayNumber}>{day}</div>
                    {holiday && (
                      <div className={styles.holidayIndicator} title={holiday.name}>
                        <span className={styles.holidayIcon}>{holiday.icon}</span>
                      </div>
                    )}
                  </div>
                  <div className={styles.eventsList}>
                    {holiday && (
                      <div
                        className={`${styles.eventChip} ${styles.holidayChip}`}
                        style={{ 
                          backgroundColor: holiday.color,
                          borderLeft: `3px solid ${holiday.color}`
                        }}
                        onClick={(e) => {
                          e.stopPropagation();
                          // Could open holiday info or create holiday event
                        }}
                      >
                        <span className={styles.holidayEmoji}>{holiday.icon}</span>
                        {holiday.name}
                      </div>
                    )}
                    {dayEvents.slice(0, holiday ? 2 : 3).map(event => {
                      const availability = event.availability || 'busy';
                      const availabilityClass = availability === 'outofoffice' 
                        ? styles.outOfOffice 
                        : availability === 'available' 
                        ? styles.available 
                        : styles.busy;
                      
                      return (
                        <div
                          key={event.id}
                          className={`${styles.eventChip} ${availabilityClass}`}
                          style={{ backgroundColor: event.color || '#4285f4' }}
                          onClick={(e) => handleEventClick(event, day, e)}
                        >
                          {event.title}
                          {availability === 'outofoffice' && <span className={styles.availabilityLabel}> • Out of office</span>}
                          {availability === 'available' && <span className={styles.availabilityLabel}> • Available</span>}
                        </div>
                      );
                    })}
                    {(dayEvents.length > (holiday ? 2 : 3)) && (
                      <div className={styles.moreEvents}>
                        +{dayEvents.length - (holiday ? 2 : 3)} more
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          );
        })}
          </div>
        </div>
      )}

      {showModal && (
        <EventModal
          selectedDate={selectedDate}
          selectedEvent={selectedEvent}
          onSave={handleSaveEvent}
          onDelete={handleDeleteEvent}
          onClose={() => {
            setShowModal(false);
            setSelectedEvent(null);
            setSelectedDate(null);
          }}
        />
      )}
    </div>
  );
}

