import { useState } from 'react';
import EventModal from './EventModal';
import { formatDateString, getHoliday } from '../lib/holidays';
import styles from '../styles/DayView.module.css';

const HOURS = Array.from({ length: 24 }, (_, i) => i);

export default function DayView({ events, currentDate, onEventClick, onDateClick, onTimeSlotClick }) {
  const [selectedTimeSlot, setSelectedTimeSlot] = useState(null);
  
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const formatDate = (date) => {
    return date.toISOString().split('T')[0];
  };

  const formatTime = (hour) => {
    if (hour === 0) return '12 AM';
    if (hour < 12) return `${hour} AM`;
    if (hour === 12) return '12 PM';
    return `${hour - 12} PM`;
  };

  const getEventsForTime = (hour) => {
    const dayStart = new Date(currentDate);
    dayStart.setHours(hour, 0, 0, 0);
    const dayEnd = new Date(currentDate);
    dayEnd.setHours(hour + 1, 0, 0, 0);

    return events.filter(event => {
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
      
      return eventStart < dayEnd && eventEnd > dayStart;
    });
  };

  const getAllDayEvents = () => {
    const dateStr = formatDate(currentDate);
    return events.filter(event => {
      if (!(event.allDay || event.all_day)) return false;
      // Check both date field and start_time field
      const eventDate = event.date || (event.start_time ? formatDate(new Date(event.start_time)) : null);
      return eventDate === dateStr;
    });
  };

  const handleTimeSlotClick = (e, hour) => {
    e.preventDefault();
    e.stopPropagation();
    const slotDate = new Date(currentDate);
    slotDate.setHours(hour, 0, 0, 0);
    setSelectedTimeSlot(slotDate);
    if (onTimeSlotClick) {
      onTimeSlotClick(slotDate);
    } else if (onDateClick) {
      onDateClick(slotDate);
    }
  };

  const isToday = formatDate(currentDate) === formatDate(today);
  const holiday = getHoliday(formatDate(currentDate));

  const formatDayLabel = (date) => {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    return date.toLocaleDateString('en-US', options);
  };

  return (
    <div className={styles.dayView}>
      {/* Header */}
      <div className={styles.dayHeader}>
        <div className={styles.dateInfo}>
          <div className={`${styles.dayNumber} ${isToday ? styles.today : ''}`}>
            {currentDate.getDate()}
          </div>
          <div className={styles.dayDetails}>
            <div className={styles.dayName}>{formatDayLabel(currentDate)}</div>
            {holiday && (
              <div className={styles.holidayBadge}>
                {holiday.icon} {holiday.name}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* All-day events */}
      {getAllDayEvents().length > 0 && (
        <div className={styles.allDaySection}>
          <div className={styles.allDayLabel}>All day</div>
          <div className={styles.allDayEvents}>
            {getAllDayEvents().map(event => {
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
                  onClick={() => onEventClick && onEventClick(event)}
                >
                  {event.title}
                  {event.location && ` • ${event.location}`}
                  {availability === 'outofoffice' && <span className={styles.availabilityLabel}> • Out of office</span>}
                  {availability === 'available' && <span className={styles.availabilityLabel}> • Available</span>}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Time grid */}
      <div className={styles.timeGrid}>
        <div className={styles.timeLabels}>
          {HOURS.map(hour => (
            <div key={hour} className={styles.timeLabel}>
              {formatTime(hour)}
            </div>
          ))}
        </div>

        <div className={styles.dayColumn}>
          {HOURS.map(hour => {
            const slotEvents = getEventsForTime(hour);
            const slotDate = new Date(currentDate);
            slotDate.setHours(hour, 0, 0, 0);
            
            return (
              <div
                key={hour}
                className={styles.timeSlot}
                onClick={(e) => handleTimeSlotClick(e, hour)}
              >
                {slotEvents.map((event) => {
                  const eventStart = new Date(event.start_time);
                  const eventEnd = new Date(event.end_time || event.start_time);
                  const startHour = eventStart.getHours();
                  const startMinutes = eventStart.getMinutes();
                  const duration = (eventEnd - eventStart) / (1000 * 60);
                  const topOffset = (startMinutes / 60) * 100;
                  const height = Math.max((duration / 60) * 100, 25);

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
                          {event.end_time && (
                            <> - {new Date(event.end_time).toLocaleTimeString('en-US', { 
                              hour: 'numeric', 
                              minute: '2-digit',
                              hour12: true 
                            })}</>
                          )}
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
                        {event.description && (
                          <div className={styles.eventDescription}>{event.description}</div>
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
      </div>
    </div>
  );
}

