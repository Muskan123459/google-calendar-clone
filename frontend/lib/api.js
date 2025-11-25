import { generateRecurringInstances } from './recurrence';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export async function fetchEvents(startDate, endDate) {
  try {
    const params = new URLSearchParams();
    if (startDate) params.append('start_date', startDate);
    if (endDate) params.append('end_date', endDate);
    
    const response = await fetch(`${API_BASE_URL}/events?${params.toString()}`);
    if (!response.ok) throw new Error('Failed to fetch events');
    
    const events = await response.json();
    // Transform backend format to frontend format
    const transformedEvents = events.map(event => {
      const recurrence = event.recurrence || 'none';
      return {
        id: event.id,
        title: event.title,
        description: event.description,
        date: event.start_time.split('T')[0],
        time: event.start_time.includes('T') ? event.start_time.split('T')[1].substring(0, 5) : '',
        endTime: event.end_time && event.end_time.includes('T') ? event.end_time.split('T')[1].substring(0, 5) : '',
        color: event.color || '#4285f4',
        location: event.location,
        allDay: event.all_day === 1,
        start_time: event.start_time,
        end_time: event.end_time,
        notifications: event.notifications ? (typeof event.notifications === 'string' ? JSON.parse(event.notifications) : event.notifications) : [{ method: 'popup', minutes: 10 }],
        recurrence: recurrence, // Ensure it's always set
        availability: event.availability || 'busy',
        visibility: event.visibility || 'default',
        calendarName: event.calendar_name || 'Muskan',
      };
    });
    
    // Generate recurring instances for events with recurrence
    const allInstances = [];
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    transformedEvents.forEach(event => {
      console.log('📋 Processing event:', event.title, 'recurrence:', event.recurrence, 'type:', typeof event.recurrence);
      if (event.recurrence && event.recurrence !== 'none') {
        // Generate recurring instances
        const instances = generateRecurringInstances(event, start, end);
        console.log(`✅ Generated ${instances.length} instances for event: ${event.title}`);
        allInstances.push(...instances);
      } else {
        // Add non-recurring event as-is
        console.log(`📌 Non-recurring event: ${event.title}`);
        allInstances.push(event);
      }
    });
    
    return allInstances;
  } catch (error) {
    console.error('Error fetching events:', error);
    throw error;
  }
}

export async function createEvent(eventData) {
  try {
    // Transform frontend format to backend format
    const startDateTime = eventData.time 
      ? `${eventData.date}T${eventData.time}:00`
      : `${eventData.date}T00:00:00`;
    
    const endDateTime = eventData.endTime
      ? `${eventData.date}T${eventData.endTime}:00`
      : eventData.time
      ? `${eventData.date}T${parseInt(eventData.time.split(':')[0]) + 1}:${eventData.time.split(':')[1]}:00`
      : `${eventData.date}T23:59:59`;

    const backendEvent = {
      title: eventData.title,
      description: eventData.description || '',
      start_time: startDateTime,
      end_time: endDateTime,
      all_day: eventData.allDay || !eventData.time,
      color: eventData.color || '#4285f4',
      location: eventData.location || '',
      notifications: eventData.notifications || [{ method: 'popup', minutes: 10 }],
      recurrence: eventData.recurrence || 'none',
      availability: eventData.availability || 'busy',
      visibility: eventData.visibility || 'default',
      calendarName: eventData.calendarName || 'Muskan',
    };
    
    console.log('Creating event with recurrence:', backendEvent.recurrence); // Debug log

    const response = await fetch(`${API_BASE_URL}/events`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(backendEvent),
    });

    if (!response.ok) throw new Error('Failed to create event');
    
    const event = await response.json();
    console.log('Frontend: Event received from backend, recurrence:', event.recurrence); // Debug log
    console.log('Frontend: Full event object:', JSON.stringify(event, null, 2)); // Debug log
    // Transform back to frontend format
    const transformedEvent = {
      id: event.id,
      title: event.title,
      description: event.description,
      date: event.start_time.split('T')[0],
      time: event.start_time.includes('T') ? event.start_time.split('T')[1].substring(0, 5) : '',
      endTime: event.end_time && event.end_time.includes('T') ? event.end_time.split('T')[1].substring(0, 5) : '',
      color: event.color || '#4285f4',
      location: event.location,
      allDay: event.all_day === 1,
      notifications: event.notifications ? (typeof event.notifications === 'string' ? JSON.parse(event.notifications) : event.notifications) : [{ method: 'popup', minutes: 10 }],
      recurrence: event.recurrence || 'none', // Make sure we use the value from backend
      availability: event.availability || 'busy',
      visibility: event.visibility || 'default',
      calendarName: event.calendar_name || 'Muskan',
      start_time: event.start_time, // Keep for compatibility
      end_time: event.end_time, // Keep for compatibility
    };
    console.log('Frontend: Transformed event recurrence:', transformedEvent.recurrence); // Debug log
    return transformedEvent;
  } catch (error) {
    console.error('Error creating event:', error);
    throw error;
  }
}

export async function updateEvent(eventId, eventData) {
  try {
    const startDateTime = eventData.time 
      ? `${eventData.date}T${eventData.time}:00`
      : `${eventData.date}T00:00:00`;
    
    const endDateTime = eventData.endTime
      ? `${eventData.date}T${eventData.endTime}:00`
      : eventData.time
      ? `${eventData.date}T${parseInt(eventData.time.split(':')[0]) + 1}:${eventData.time.split(':')[1]}:00`
      : `${eventData.date}T23:59:59`;

    const backendEvent = {
      title: eventData.title,
      description: eventData.description || '',
      start_time: startDateTime,
      end_time: endDateTime,
      all_day: eventData.allDay || !eventData.time,
      color: eventData.color || '#4285f4',
      location: eventData.location || '',
      notifications: eventData.notifications || [{ method: 'popup', minutes: 10 }],
      recurrence: eventData.recurrence || 'none', // Ensure recurrence is passed
      availability: eventData.availability || 'busy',
      visibility: eventData.visibility || 'default',
      calendarName: eventData.calendarName || 'Muskan',
    };
    
    console.log('Updating event with recurrence:', backendEvent.recurrence); // Debug log

    const response = await fetch(`${API_BASE_URL}/events/${eventId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(backendEvent),
    });

    if (!response.ok) throw new Error('Failed to update event');
    
    const event = await response.json();
    return {
      id: event.id,
      title: event.title,
      description: event.description,
      date: event.start_time.split('T')[0],
      time: event.start_time.includes('T') ? event.start_time.split('T')[1].substring(0, 5) : '',
      endTime: event.end_time && event.end_time.includes('T') ? event.end_time.split('T')[1].substring(0, 5) : '',
      color: event.color || '#4285f4',
      location: event.location,
      allDay: event.all_day === 1,
      notifications: event.notifications ? (typeof event.notifications === 'string' ? JSON.parse(event.notifications) : event.notifications) : [{ method: 'popup', minutes: 10 }],
      recurrence: event.recurrence || 'none',
      availability: event.availability || 'busy',
      visibility: event.visibility || 'default',
      calendarName: event.calendar_name || 'Muskan',
    };
  } catch (error) {
    console.error('Error updating event:', error);
    throw error;
  }
}

export async function deleteEvent(eventId) {
  try {
    const response = await fetch(`${API_BASE_URL}/events/${eventId}`, {
      method: 'DELETE',
    });

    if (!response.ok) throw new Error('Failed to delete event');
    
    return await response.json();
  } catch (error) {
    console.error('Error deleting event:', error);
    throw error;
  }
}

