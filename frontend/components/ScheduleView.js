import { useState } from 'react';
import EventModal from './EventModal';
import MonthIllustration from './MonthIllustration';
import { getHoliday, formatDateString } from '../lib/holidays';
import styles from '../styles/ScheduleView.module.css';

export default function ScheduleView({ events, currentDate, setCurrentDate, onEventClick, onDateClick, onCreateEvent, onDeleteEvent }) {
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [selectedDate, setSelectedDate] = useState(null);

  const getDaysInMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const lastDay = new Date(year, month + 1, 0);
    const days = [];
    for (let i = 1; i <= lastDay.getDate(); i++) {
      days.push(new Date(year, month, i));
    }
    return days;
  };

  const formatDate = (date) => {
    return date.toISOString().split('T')[0];
  };

  const formatDateLabel = (date) => {
    const days = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
    const dayName = days[date.getDay()];
    const dayNum = date.getDate();
    return `${dayName} ${dayNum}`;
  };

  const formatMonthLabel = (date) => {
    const months = ['JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE',
                    'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'];
    const year = date.getFullYear();
    const monthName = months[date.getMonth()];
    return monthName;
  };

  const getWeekRanges = (days) => {
    const ranges = [];
    let currentRange = { start: days[0], end: days[0] };
    
    days.forEach((day, index) => {
      if (index === 0) return;
      
      const daysDiff = (day - currentRange.end) / (1000 * 60 * 60 * 24);
      if (daysDiff <= 7) {
        currentRange.end = day;
      } else {
        ranges.push(currentRange);
        currentRange = { start: day, end: day };
      }
    });
    ranges.push(currentRange);
    
    return ranges;
  };

  const getEventsForDate = (date) => {
    const dateStr = formatDate(date);
    return events.filter(event => event.date === dateStr);
  };

  const days = getDaysInMonth(currentDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const groupedDays = [];
  let currentMonth = null;
  
  days.forEach(day => {
    const month = formatMonthLabel(day);
    if (month !== currentMonth) {
      currentMonth = month;
      groupedDays.push({ type: 'month', label: month, date: day });
    }
    groupedDays.push({ type: 'day', date: day });
  });

  const handleDayClick = (date) => {
    if (onDateClick) {
      onDateClick(date);
    } else {
      setSelectedDate(date);
      setSelectedEvent(null);
      setShowModal(true);
    }
  };

  const handleEventBarClick = (event, date, e) => {
    e.stopPropagation();
    setSelectedEvent(event);
    setSelectedDate(date);
    setShowModal(true);
  };

  const getMonthIllustration = (month) => {
    const monthNum = month.getMonth();
    // Return seasonal class for CSS illustrations
    if (monthNum === 11 || monthNum === 0 || monthNum === 1) {
      return 'winter'; // Winter (Dec, Jan, Feb)
    } else if (monthNum >= 2 && monthNum <= 4) {
      return 'spring'; // Spring (Mar, Apr, May)
    } else if (monthNum >= 5 && monthNum <= 7) {
      return 'summer'; // Summer (Jun, Jul, Aug)
    } else {
      return 'autumn'; // Fall (Sep, Oct, Nov)
    }
  };

  return (
    <div className={styles.scheduleContainer}>
      {groupedDays.map((item, index) => {
        if (item.type === 'month') {
          const monthEvents = days.filter(d => 
            d.getMonth() === item.date.getMonth() && 
            d.getFullYear() === item.date.getFullYear()
          );
          
          return (
            <div key={`month-${index}`} className={styles.monthSection}>
              <div className={`${styles.monthBanner} ${styles[getMonthIllustration(item.date)]}`}>
                <MonthIllustration month={item.date} year={item.date.getFullYear()} />
                <div className={styles.monthBannerContent}>
                  <div className={styles.monthText}>{item.label} {item.date.getFullYear()}</div>
                </div>
              </div>
              
              {(() => {
                // Only show dates that have events, holidays, or are today
                const datesToShow = monthEvents.filter((day) => {
                  const dayEvents = getEventsForDate(day);
                  const holiday = getHoliday(formatDateString(day));
                  const isToday = day.getTime() === today.getTime();
                  return dayEvents.length > 0 || holiday || isToday;
                });

                if (datesToShow.length === 0) {
                  return (
                    <div className={styles.noEventsMessage}>
                      <p>No events this month. Click the month selector to add events!</p>
                    </div>
                  );
                }

                return datesToShow.map((day, dayIndex) => {
                  const dayEvents = getEventsForDate(day);
                  const holiday = getHoliday(formatDateString(day));
                  const isToday = day.getTime() === today.getTime();
                  const hasEvents = dayEvents.length > 0 || holiday;
                  
                  // Check if there's a gap before this date
                  const prevDate = dayIndex > 0 ? datesToShow[dayIndex - 1] : null;
                  const daysDiff = prevDate 
                    ? Math.floor((day - prevDate) / (1000 * 60 * 60 * 24))
                    : 999;
                  
                  const showWeekRange = daysDiff > 7 && day.getDay() === 0;
                  
                  return (
                    <div key={`day-${dayIndex}`}>
                      {showWeekRange && (
                        <div className={styles.weekRangeContainer}>
                          <div className={styles.weekRange}>
                            {formatWeekRange(day)}
                          </div>
                        </div>
                      )}
                      
                      <div className={styles.daySection}>
                        {isToday ? (
                          <div className={styles.dayLabel} onClick={() => handleDayClick(day)}>
                            <span className={styles.todayCircle}>{day.getDate()}</span>
                            <span className={styles.todayText}>
                              {hasEvents ? 'Tap to add more events' : 'Nothing planned. Tap to create.'}
                            </span>
                          </div>
                        ) : (
                          <div 
                            className={`${styles.dayLabel} ${styles.clickableDay}`}
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              handleDayClick(day);
                            }}
                          >
                            {formatDateLabel(day)}
                          </div>
                        )}
                        
                        {holiday && (
                          <div 
                            className={styles.eventBar}
                            style={{ backgroundColor: holiday.color || '#00897b' }}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEventBarClick({ 
                                title: holiday.name, 
                                date: formatDateString(day),
                                color: holiday.color,
                                isHoliday: true 
                              }, day, e);
                            }}
                          >
                            <span className={styles.eventIcon}>{holiday.icon}</span>
                            {holiday.name}
                          </div>
                        )}
                        
                        {dayEvents.map((event, eventIndex) => {
                          const availability = event.availability || 'busy';
                          const availabilityClass = availability === 'outofoffice' 
                            ? styles.outOfOffice 
                            : availability === 'available' 
                            ? styles.available 
                            : styles.busy;
                          return (
                            <div
                              key={eventIndex}
                              className={`${styles.eventBar} ${availabilityClass}`}
                              style={{ backgroundColor: event.color || '#00897b' }}
                              onClick={(e) => handleEventBarClick(event, day, e)}
                            >
                              {event.title}
                              {event.time && (
                                <span className={styles.eventTime}>{event.time}</span>
                              )}
                              {availability === 'outofoffice' && <span className={styles.availabilityLabel}> • Out of office</span>}
                              {availability === 'available' && <span className={styles.availabilityLabel}> • Available</span>}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                });
              })()}
            </div>
          );
        }
        return null;
      })}

      {showModal && (
        <EventModal
          selectedDate={selectedDate}
          selectedEvent={selectedEvent}
          onSave={(eventData) => {
            if (onCreateEvent) onCreateEvent(eventData);
            setShowModal(false);
            setSelectedEvent(null);
            setSelectedDate(null);
          }}
          onDelete={(eventId) => {
            if (onDeleteEvent && selectedEvent && selectedEvent.id) {
              onDeleteEvent(selectedEvent.id);
            }
            setShowModal(false);
            setSelectedEvent(null);
          }}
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

function formatWeekRange(date) {
  const start = new Date(date);
  const end = new Date(date);
  
  // Find start of week (Sunday)
  const day = start.getDay();
  start.setDate(start.getDate() - day);
  
  // Find end of week (Saturday)
  end.setDate(start.getDate() + 6);
  
  const months = ['JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE',
                  'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'];
  
  const startMonth = months[start.getMonth()];
  const endMonth = months[end.getMonth()];
  
  if (startMonth === endMonth) {
    return `${startMonth} ${start.getDate()} - ${end.getDate()}`;
  }
  return `${startMonth} ${start.getDate()} - ${endMonth} ${end.getDate()}`;
}

