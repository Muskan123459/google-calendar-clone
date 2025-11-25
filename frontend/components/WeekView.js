import { useState } from 'react';
import EventModal from './EventModal';
import { formatDateString, getHoliday } from '../lib/holidays';
import styles from '../styles/WeekView.module.css';

const HOURS = Array.from({ length: 24 }, (_, i) => i);
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function WeekView({ events, currentDate, onEventClick, onDateClick, onTimeSlotClick }) {
  const [selectedTimeSlot, setSelectedTimeSlot] = useState(null);
  
  // Get the start of the week (Sunday)
  const getWeekStart = (date) => {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day;
    return new Date(d.setDate(diff));
  };

  const weekStart = getWeekStart(currentDate);
  const weekDays = [];
  for (let i = 0; i < 7; i++) {
    const day = new Date(weekStart);
    day.setDate(weekStart.getDate() + i);
    weekDays.push(day);
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const formatDate = (date) => {
    return date.toISOString().split('T')[0];
  };

  const getEventsForDayAndTime = (day, hour) => {
    const dateStr = formatDate(day);
    const dayStart = new Date(day);
    dayStart.setHours(hour, 0, 0, 0);
    const dayEnd = new Date(day);
    dayEnd.setHours(hour + 1, 0, 0, 0);

    return events.filter(event => {
      // All-day events appear at top
      if (event.allDay || event.all_day) return hour === 0;
      
      // Handle both date string and ISO string formats
      let eventStart, eventEnd;
      if (event.start_time) {
        eventStart = new Date(event.start_time);
        eventEnd = new Date(event.end_time || event.start_time);
      } else if (event.date && event.time) {
        eventStart = new Date(`${event.date}T${event.time}:00`);
        eventEnd = event.endTime ? new Date(`${event.date}T${event.endTime}:00`) : eventStart;
      } else {
        return false;
      }
      
      // Check if event overlaps with this time slot
      return eventStart < dayEnd && eventEnd > dayStart;
    });
  };

  const getAllDayEvents = (day) => {
    const dateStr = formatDate(day);
    return events.filter(event => {
      if (!(event.allDay || event.all_day)) return false;
      // Check both date field and start_time field
      const eventDate = event.date || (event.start_time ? formatDate(new Date(event.start_time)) : null);
      return eventDate === dateStr;
    });
  };

  const formatTime = (hour) => {
    if (hour === 0) return '12 AM';
    if (hour < 12) return `${hour} AM`;
    if (hour === 12) return '12 PM';
    return `${hour - 12} PM`;
  };

  const handleTimeSlotClick = (e, day, hour) => {
    e.preventDefault();
    e.stopPropagation();
    const slotDate = new Date(day);
    slotDate.setHours(hour, 0, 0, 0);
    setSelectedTimeSlot(slotDate);
    if (onTimeSlotClick) {
      onTimeSlotClick(slotDate);
    } else if (onDateClick) {
      onDateClick(slotDate);
    }
  };

  const isToday = (day) => {
    return formatDate(day) === formatDate(today);
  };

  const getDayNumber = (day) => {
    return day.getDate();
  };

  return (
    <div className={styles.weekView}>
      {/* Header with days */}
      <div className={styles.weekHeader}>
        <div className={styles.timeColumn}></div>
        {weekDays.map((day, index) => {
          const holiday = getHoliday(formatDate(day));
          return (
            <div 
              key={index} 
              className={`${styles.dayHeader} ${isToday(day) ? styles.today : ''}`}
            >
              <div className={styles.dayName}>{DAYS[day.getDay()]}</div>
              <div className={`${styles.dayNumber} ${isToday(day) ? styles.todayNumber : ''}`}>
                {getDayNumber(day)}
              </div>
              {holiday && (
                <div className={styles.holidayBadge} title={holiday.name}>
                  {holiday.icon}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* All-day events bar */}
      <div className={styles.allDaySection}>
        <div className={styles.allDayLabel}>All day</div>
        <div className={styles.allDayEvents}>
          {weekDays.map((day, dayIndex) => {
            const allDayEvents = getAllDayEvents(day);
            return (
              <div 
                key={dayIndex} 
                className={styles.allDayColumn}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onDateClick && onDateClick(day);
                }}
              >
                {allDayEvents.map((event, eventIndex) => {
                  const availability = event.availability || 'busy';
                  const availabilityClass = availability === 'outofoffice' 
                    ? styles.outOfOffice 
                    : availability === 'available' 
                    ? styles.available 
                    : styles.busy;
                  return (
                    <div
                      key={event.id}
                      className={`${styles.allDayEvent} ${availabilityClass}`}
                      style={{ 
                        backgroundColor: event.color || '#4285f4',
                        borderLeftColor: event.color || '#4285f4'
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        onEventClick && onEventClick(event);
                      }}
                    >
                      {event.title}
                      {availability === 'outofoffice' && <span className={styles.availabilityLabel}> • Out of office</span>}
                      {availability === 'available' && <span className={styles.availabilityLabel}> • Available</span>}
                    </div>
                  );
                })}
                {allDayEvents.length === 0 && (
                  <div className={styles.emptySlot}></div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Scrollable time grid */}
      <div className={styles.timeGrid}>
        {/* Time labels */}
        <div className={styles.timeLabels}>
          {HOURS.map(hour => (
            <div key={hour} className={styles.timeLabel}>
              {formatTime(hour)}
            </div>
          ))}
        </div>

        {/* Day columns */}
        <div className={styles.dayColumns}>
          {weekDays.map((day, dayIndex) => (
            <div key={dayIndex} className={styles.dayColumn}>
              {HOURS.map(hour => {
                const slotEvents = getEventsForDayAndTime(day, hour);
                const slotDate = new Date(day);
                slotDate.setHours(hour, 0, 0, 0);
                
                return (
                  <div
                    key={hour}
                    className={styles.timeSlot}
                    onClick={(e) => handleTimeSlotClick(e, day, hour)}
                  >
                    {slotEvents.map((event, eventIndex) => {
                      const eventStart = new Date(event.start_time);
                      const eventEnd = new Date(event.end_time || event.start_time);
                      const startHour = eventStart.getHours();
                      const startMinutes = eventStart.getMinutes();
                      const duration = (eventEnd - eventStart) / (1000 * 60); // minutes
                      const topOffset = (startMinutes / 60) * 100;
                      const height = Math.max((duration / 60) * 100, 25);

                      // Only show if this is the hour the event starts
                      if (hour === startHour) {
                        const availability = event.availability || 'busy';
                        const availabilityClass = availability === 'outofoffice' 
                          ? styles.outOfOffice 
                          : availability === 'available' 
                          ? styles.available 
                          : styles.busy;
                        return (
                          <div
                            key={event.id}
                            className={`${styles.eventBlock} ${availabilityClass}`}
                            style={{
                              top: `${topOffset}%`,
                              height: `${height}%`,
                              backgroundColor: event.color || '#4285f4',
                              borderLeftColor: event.color || '#4285f4'
                            }}
                            onClick={(e) => {
                              e.stopPropagation();
                              onEventClick && onEventClick(event);
                            }}
                          >
                            <div className={styles.eventTime}>
                              {eventStart.toLocaleTimeString('en-US', { 
                                hour: 'numeric', 
                                minute: '2-digit',
                                hour12: true 
                              })}
                            </div>
                            <div className={styles.eventTitle}>{event.title}</div>
                            {event.location && (
                              <div className={styles.eventLocation}>📍 {event.location}</div>
                            )}
                            {availability === 'outofoffice' && (
                              <div className={styles.availabilityBadge}>Out of office</div>
                            )}
                            {availability === 'available' && (
                              <div className={styles.availabilityBadge}>Available</div>
                            )}
                          </div>
                        );
                      }
                      return null;
                    })}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

