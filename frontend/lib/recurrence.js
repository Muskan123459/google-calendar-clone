// Recurrence utility functions to generate recurring event instances

/**
 * Generate recurring event instances based on recurrence type
 * @param {Object} event - The base event object
 * @param {Date} startDate - Start date for generating instances
 * @param {Date} endDate - End date for generating instances
 * @returns {Array} Array of event instances
 */
export function generateRecurringInstances(event, startDate, endDate) {
  // Normalize recurrence value first
  const recurrenceValue = String(event.recurrence || '').toLowerCase().trim();
  
  if (!recurrenceValue || recurrenceValue === 'none') {
    return [event]; // Return single event if no recurrence
  }

  // Debug: Log the recurrence type
  console.log('🔁 Generating recurring instances for event:', event.title, 'with recurrence:', event.recurrence, '(normalized:', recurrenceValue, ')');

  const instances = [];
  const baseStart = new Date(event.start_time);
  const baseEnd = new Date(event.end_time || event.start_time);
  
  // Calculate duration in milliseconds
  const duration = baseEnd - baseStart;
  
  let currentDate = new Date(baseStart);
  const maxDate = new Date(endDate);
  maxDate.setHours(23, 59, 59, 999);
  
  // Normalize startDate to beginning of day for comparison
  const normalizedStartDate = new Date(startDate);
  normalizedStartDate.setHours(0, 0, 0, 0);
  
  // Limit to prevent infinite loops (max 1000 instances)
  let count = 0;
  const maxInstances = 1000;
  
  // Generate all occurrences within the date range
  while (count < maxInstances) {
    // Normalize current date for comparison (ignore time for date range check)
    const currentDateNormalized = new Date(currentDate);
    currentDateNormalized.setHours(0, 0, 0, 0);
    
    // Check if current date is within range
    if (currentDateNormalized > maxDate) {
      break; // Beyond the requested range
    }
    
    if (currentDateNormalized >= normalizedStartDate) {
      // Create instance preserving the original time from base event
      const instanceStart = new Date(currentDate);
      // Preserve hours, minutes, seconds from baseStart
      instanceStart.setHours(baseStart.getHours(), baseStart.getMinutes(), baseStart.getSeconds(), baseStart.getMilliseconds());
      const instanceEnd = new Date(instanceStart.getTime() + duration);
      
      instances.push({
        ...event,
        id: `${event.id}_${count}`,
        start_time: instanceStart.toISOString(),
        end_time: instanceEnd.toISOString(),
        date: instanceStart.toISOString().split('T')[0],
        time: event.allDay ? '' : instanceStart.toISOString().split('T')[1].substring(0, 5),
        endTime: event.allDay ? '' : instanceEnd.toISOString().split('T')[1].substring(0, 5),
        isRecurringInstance: true,
        parentEventId: event.id,
      });
    }
    
    // Calculate next occurrence (this will move to next day/week/month/year)
    // IMPORTANT: Pass the normalized recurrence type from the event
    const recurrenceType = recurrenceValue; // Use the normalized value
    console.log(`📅 Current date: ${currentDate.toISOString()}, Recurrence type: ${recurrenceType}, Base date: ${baseStart.toISOString()}`);
    const nextDate = getNextOccurrence(currentDate, recurrenceType, baseStart);
    if (!nextDate || nextDate <= currentDate) {
      console.log('⚠️ No more occurrences or invalid next date');
      break; // No more occurrences or invalid
    }
    
    console.log(`➡️ Next date: ${nextDate.toISOString()}`);
    currentDate = nextDate;
    count++;
  }
  
  console.log(`✅ Generated ${instances.length} instances for recurrence type: ${recurrenceValue}`);
  return instances;
}

/**
 * Get the next occurrence date based on recurrence type
 * @param {Date} currentDate - Current date
 * @param {string} recurrenceType - Type of recurrence
 * @param {Date} baseDate - Original event date
 * @returns {Date} Next occurrence date
 */
function getNextOccurrence(currentDate, recurrenceType, baseDate) {
  // Normalize recurrence type to lowercase string
  const normalizedType = String(recurrenceType || '').toLowerCase().trim();
  
  console.log(`🔍 getNextOccurrence called with: recurrenceType="${recurrenceType}" (normalized: "${normalizedType}"), currentDate=${currentDate.toISOString()}`);
  
  if (!normalizedType || normalizedType === 'none') {
    console.log('❌ No recurrence type, returning null');
    return null;
  }
  
  const next = new Date(currentDate);
  
  switch (normalizedType) {
    case 'daily':
      next.setDate(next.getDate() + 1);
      // Preserve the time from baseDate
      next.setHours(baseDate.getHours(), baseDate.getMinutes(), baseDate.getSeconds(), baseDate.getMilliseconds());
      break;
      
    case 'weekly':
      // Always add 7 days to maintain same day of week
      next.setDate(next.getDate() + 7);
      // Preserve the time from baseDate
      next.setHours(baseDate.getHours(), baseDate.getMinutes(), baseDate.getSeconds(), baseDate.getMilliseconds());
      break;
      
    case 'monthly':
      // Move to same day next month
      const currentMonth = next.getMonth();
      const currentYear = next.getFullYear();
      const targetDay = baseDate.getDate();
      
      // Try next month
      let nextMonth = currentMonth + 1;
      let nextYear = currentYear;
      if (nextMonth > 11) {
        nextMonth = 0;
        nextYear++;
      }
      
      // Check if target day exists in next month
      const daysInNextMonth = new Date(nextYear, nextMonth + 1, 0).getDate();
      const dayToUse = Math.min(targetDay, daysInNextMonth);
      
      next.setFullYear(nextYear);
      next.setMonth(nextMonth);
      next.setDate(dayToUse);
      // Preserve the time from baseDate
      next.setHours(baseDate.getHours(), baseDate.getMinutes(), baseDate.getSeconds(), baseDate.getMilliseconds());
      break;
      
    case 'yearly':
      // Move to same date next year
      next.setFullYear(next.getFullYear() + 1);
      // Handle leap year edge case (Feb 29)
      if (baseDate.getMonth() === 1 && baseDate.getDate() === 29) {
        const isLeapYear = (year) => (year % 4 === 0 && year % 100 !== 0) || (year % 400 === 0);
        if (!isLeapYear(next.getFullYear())) {
          next.setDate(28); // Use Feb 28 if not leap year
        }
      }
      // Preserve the time from baseDate
      next.setHours(baseDate.getHours(), baseDate.getMinutes(), baseDate.getSeconds(), baseDate.getMilliseconds());
      break;
      
    case 'weekday':
      // Move to next weekday (Monday-Friday)
      do {
        next.setDate(next.getDate() + 1);
      } while (next.getDay() === 0 || next.getDay() === 6); // Skip weekends
      // Preserve the time from baseDate
      next.setHours(baseDate.getHours(), baseDate.getMinutes(), baseDate.getSeconds(), baseDate.getMilliseconds());
      break;
      
    case 'custom':
      // For custom, default to weekly for now
      next.setDate(next.getDate() + 7);
      // Preserve the time from baseDate
      next.setHours(baseDate.getHours(), baseDate.getMinutes(), baseDate.getSeconds(), baseDate.getMilliseconds());
      break;
      
    default:
      // No recurrence
      return null;
  }
  
  return next;
}

/**
 * Check if a date matches the recurrence pattern
 * @param {Date} date - Date to check
 * @param {Object} event - Event with recurrence
 * @returns {boolean} True if date matches pattern
 */
export function isRecurringDate(date, event) {
  if (!event.recurrence || event.recurrence === 'none') {
    return false;
  }
  
  const baseDate = new Date(event.start_time);
  baseDate.setHours(0, 0, 0, 0);
  const checkDate = new Date(date);
  checkDate.setHours(0, 0, 0, 0);
  
  if (checkDate < baseDate) {
    return false;
  }
  
  switch (event.recurrence) {
    case 'daily':
      return true; // Every day after start date
      
    case 'weekly':
      // Same day of week
      return checkDate.getDay() === baseDate.getDay();
      
    case 'monthly':
      // Same day of month
      return checkDate.getDate() === baseDate.getDate();
      
    case 'yearly':
      // Same month and day
      return checkDate.getMonth() === baseDate.getMonth() && 
             checkDate.getDate() === baseDate.getDate();
      
    case 'weekday':
      // Monday through Friday
      const day = checkDate.getDay();
      return day >= 1 && day <= 5;
      
    case 'custom':
      // Default to weekly for custom
      return checkDate.getDay() === baseDate.getDay();
      
    default:
      return false;
  }
}

/**
 * Get recurrence description text
 * @param {string} recurrenceType - Type of recurrence
 * @param {Date} baseDate - Base date for the event
 * @returns {string} Human-readable description
 */
export function getRecurrenceDescription(recurrenceType, baseDate) {
  if (!recurrenceType || recurrenceType === 'none') {
    return 'Does not repeat';
  }
  
  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 
                     'July', 'August', 'September', 'October', 'November', 'December'];
  
  switch (recurrenceType) {
    case 'daily':
      return 'Daily';
      
    case 'weekly':
      return `Weekly on ${dayNames[baseDate.getDay()]}`;
      
    case 'monthly':
      const dateNum = baseDate.getDate();
      const weekNum = Math.ceil(dateNum / 7);
      const weekNames = ['first', 'second', 'third', 'fourth', 'last'];
      const weekName = weekNum <= 4 ? weekNames[weekNum - 1] : 'last';
      return `Monthly on the ${weekName} ${dayNames[baseDate.getDay()]}`;
      
    case 'yearly':
      return `Annually on ${monthNames[baseDate.getMonth()]} ${baseDate.getDate()}`;
      
    case 'weekday':
      return 'Every weekday (Monday to Friday)';
      
    case 'custom':
      return 'Custom...';
      
    default:
      return 'Does not repeat';
  }
}

