import { useState } from 'react';
import { getHoliday, formatDateString } from '../lib/holidays';
import styles from '../styles/MonthGridView.module.css';

export default function MonthGridView({ currentDate, onDateSelect, onClose }) {
  const [selectedMonth, setSelectedMonth] = useState(currentDate);

  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
                      'July', 'August', 'September', 'October', 'November', 'December'];
  
  const dayNames = ['Su', 'M', 'Tu', 'W', 'Th', 'F', 'Sa'];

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

  const days = getDaysInMonth(selectedMonth);
  const today = new Date();
  const isCurrentMonth = today.getMonth() === selectedMonth.getMonth() && 
                         today.getFullYear() === selectedMonth.getFullYear();

  const formatDate = (day) => {
    const year = selectedMonth.getFullYear();
    const month = selectedMonth.getMonth();
    return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  };

  const handleDateClick = (day) => {
    if (day === null) return;
    const date = new Date(selectedMonth.getFullYear(), selectedMonth.getMonth(), day);
    onDateSelect(date);
    onClose();
  };

  const goToPreviousMonth = () => {
    setSelectedMonth(new Date(selectedMonth.getFullYear(), selectedMonth.getMonth() - 1, 1));
  };

  const goToNextMonth = () => {
    setSelectedMonth(new Date(selectedMonth.getFullYear(), selectedMonth.getMonth() + 1, 1));
  };

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <button className={styles.navButton} onClick={goToPreviousMonth}>
            ←
          </button>
          <div className={styles.monthYear}>
            {monthNames[selectedMonth.getMonth()]} {selectedMonth.getFullYear()}
          </div>
          <button className={styles.navButton} onClick={goToNextMonth}>
            →
          </button>
        </div>

        <div className={styles.calendarGrid}>
          {dayNames.map(day => (
            <div key={day} className={styles.dayHeader}>
              {day}
            </div>
          ))}

          {days.map((day, index) => {
            const isToday = day !== null && isCurrentMonth && day === today.getDate();
            const dateStr = day ? formatDate(day) : null;
            const holiday = day ? getHoliday(dateStr) : null;
            
            return (
              <div
                key={index}
                className={`${styles.dayCell} ${day === null ? styles.emptyDay : ''} ${isToday ? styles.today : ''} ${holiday ? styles.hasHoliday : ''}`}
                onClick={() => handleDateClick(day)}
              >
                {day !== null && (
                  <>
                    <div className={styles.dayNumber}>{day}</div>
                    {holiday && (
                      <div className={styles.holidayDot} style={{ backgroundColor: holiday.color }}></div>
                    )}
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

