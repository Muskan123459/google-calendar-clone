import { useState, useEffect, useRef } from 'react';
import styles from '../styles/EventModal.module.css';
import { loadGoogleMapsScript, getPlacePredictions, getPlaceDetails } from '../lib/googlePlaces';
import { getLocationSuggestions as getLocalLocationSuggestions } from '../lib/locations';
import { getRecurrenceDescription } from '../lib/recurrence';

const EVENT_COLORS = [
  { name: 'Blue', value: '#4285f4' },
  { name: 'Green', value: '#34a853' },
  { name: 'Yellow', value: '#fbbc04' },
  { name: 'Red', value: '#ea4335' },
  { name: 'Purple', value: '#9c27b0' },
  { name: 'Orange', value: '#ff9800' },
  { name: 'Pink', value: '#e91e63' },
  { name: 'Teal', value: '#009688' },
];

export default function EventModal({ selectedDate, selectedEvent, onSave, onDelete, onClose }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [location, setLocation] = useState('');
  const [color, setColor] = useState('#4285f4');
  const [allDay, setAllDay] = useState(false);
  const [locationSuggestions, setLocationSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedSuggestionIndex, setSelectedSuggestionIndex] = useState(-1);
  const locationInputRef = useRef(null);
  const suggestionsRef = useRef(null);
  const [isGoogleMapsReady, setIsGoogleMapsReady] = useState(false);
  const [useGoogleMaps, setUseGoogleMaps] = useState(true); // Fallback to local if Google Maps fails
  const searchTimeoutRef = useRef(null);
  
  // New state for additional features
  const [notifications, setNotifications] = useState([{ method: 'popup', minutes: 10 }]);
  const [recurrence, setRecurrence] = useState('none');
  const [availability, setAvailability] = useState('busy');
  const [visibility, setVisibility] = useState('default');
  const [calendarName, setCalendarName] = useState('Muskan');
  const [showRecurrenceDropdown, setShowRecurrenceDropdown] = useState(false);
  const [showAvailabilityDropdown, setShowAvailabilityDropdown] = useState(false);
  const [showVisibilityDropdown, setShowVisibilityDropdown] = useState(false);
  const [showNotificationDropdown, setShowNotificationDropdown] = useState({});
  const descriptionRef = useRef(null);
  const recurrenceDropdownRef = useRef(null);
  const availabilityDropdownRef = useRef(null);
  const visibilityDropdownRef = useRef(null);

  useEffect(() => {
    if (selectedEvent) {
      console.log('Loading event with recurrence:', selectedEvent.recurrence); // Debug log
      setTitle(selectedEvent.title || '');
      setDescription(selectedEvent.description || '');
      setDate(selectedEvent.date || '');
      setTime(selectedEvent.time || '');
      setEndTime(selectedEvent.endTime || '');
      setLocation(selectedEvent.location || '');
      setColor(selectedEvent.color || '#4285f4');
      setAllDay(selectedEvent.allDay || false);
      setNotifications(selectedEvent.notifications || [{ method: 'popup', minutes: 10 }]);
      // Make sure recurrence is properly loaded - check both camelCase and snake_case
      const loadedRecurrence = selectedEvent.recurrence || selectedEvent.recurrence_type || 'none';
      console.log('Setting recurrence state to:', loadedRecurrence); // Debug log
      setRecurrence(loadedRecurrence);
      setAvailability(selectedEvent.availability || 'busy');
      setVisibility(selectedEvent.visibility || 'default');
      setCalendarName(selectedEvent.calendarName || selectedEvent.calendar_name || 'Muskan');
    } else if (selectedDate) {
      const year = selectedDate.getFullYear();
      const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
      const day = String(selectedDate.getDate()).padStart(2, '0');
      setDate(`${year}-${month}-${day}`);
      
      // If clicking on a time slot, pre-fill the time
      if (selectedDate.getHours() > 0 || selectedDate.getMinutes() > 0) {
        const hours = String(selectedDate.getHours()).padStart(2, '0');
        const minutes = String(selectedDate.getMinutes()).padStart(2, '0');
        setTime(`${hours}:${minutes}`);
        const endHours = String(selectedDate.getHours() + 1).padStart(2, '0');
        setEndTime(`${endHours}:${minutes}`);
        setAllDay(false);
      } else {
        setTime('');
        setEndTime('');
        setAllDay(false);
      }
      
      setTitle('');
      setDescription('');
      setLocation('');
      setColor('#4285f4');
      // Reset all additional fields when creating new event
      setNotifications([{ method: 'popup', minutes: 10 }]);
      setRecurrence('none');
      setAvailability('busy');
      setVisibility('default');
      setCalendarName('Muskan');
    }
  }, [selectedEvent, selectedDate]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !date) return;

    onSave({
      title: title.trim(),
      description: description.trim(),
      date,
      time: allDay ? '' : time,
      endTime: allDay ? '' : endTime,
      location: location.trim(),
      color,
      allDay,
      notifications,
      recurrence,
      availability,
      visibility,
      calendarName,
    });
  };
  
  const addNotification = () => {
    setNotifications([...notifications, { method: 'popup', minutes: 10 }]);
  };
  
  const removeNotification = (index) => {
    setNotifications(notifications.filter((_, i) => i !== index));
  };
  
  const updateNotification = (index, field, value) => {
    const updated = [...notifications];
    updated[index] = { ...updated[index], [field]: value };
    setNotifications(updated);
  };
  
  const getRecurrenceText = () => {
    // Use the utility function for consistent formatting
    let baseDate;
    if (selectedDate) {
      baseDate = new Date(selectedDate);
    } else if (date) {
      baseDate = new Date(date);
    } else {
      baseDate = new Date();
    }
    
    return getRecurrenceDescription(recurrence, baseDate);
  };
  
  const formatRichText = (text) => {
    // Simple formatting - convert markdown-like syntax to HTML
    let formatted = text;
    formatted = formatted.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    formatted = formatted.replace(/\*(.*?)\*/g, '<em>$1</em>');
    formatted = formatted.replace(/_(.*?)_/g, '<u>$1</u>');
    return formatted;
  };
  
  const applyFormatting = (command) => {
    if (!descriptionRef.current) return;
    const textarea = descriptionRef.current;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = description.substring(start, end);
    let newText = description;
    
    switch (command) {
      case 'bold':
        newText = description.substring(0, start) + `**${selectedText || 'text'}**` + description.substring(end);
        break;
      case 'italic':
        newText = description.substring(0, start) + `*${selectedText || 'text'}*` + description.substring(end);
        break;
      case 'underline':
        newText = description.substring(0, start) + `_${selectedText || 'text'}_` + description.substring(end);
        break;
      case 'list':
        const lines = description.split('\n');
        const lineIndex = description.substring(0, start).split('\n').length - 1;
        lines[lineIndex] = lines[lineIndex] ? `• ${lines[lineIndex]}` : '• ';
        newText = lines.join('\n');
        break;
      case 'numberList':
        const numLines = description.split('\n');
        const numLineIndex = description.substring(0, start).split('\n').length - 1;
        numLines[numLineIndex] = numLines[numLineIndex] ? `${numLineIndex + 1}. ${numLines[numLineIndex]}` : `${numLineIndex + 1}. `;
        newText = numLines.join('\n');
        break;
    }
    
    setDescription(newText);
    setTimeout(() => {
      textarea.focus();
      const newStart = command === 'bold' || command === 'italic' || command === 'underline' 
        ? start + (selectedText ? 0 : command === 'bold' ? 2 : 1)
        : start;
      textarea.setSelectionRange(newStart, newStart + (selectedText ? selectedText.length : (command === 'bold' ? 4 : command === 'italic' || command === 'underline' ? 2 : 0)));
    }, 0);
  };

  const handleAllDayChange = (checked) => {
    setAllDay(checked);
    if (checked) {
      setTime('');
      setEndTime('');
    }
  };

  // Load Google Maps API on component mount (client-side only)
  useEffect(() => {
    // Only run on client side
    if (typeof window === 'undefined') {
      setIsGoogleMapsReady(true);
      return;
    }

    // You can set your Google Maps API key here or use an environment variable
    const GOOGLE_MAPS_API_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || 'YOUR_API_KEY_HERE';
    
    if (GOOGLE_MAPS_API_KEY !== 'YOUR_API_KEY_HERE') {
      console.log('Loading Google Maps script with API key:', GOOGLE_MAPS_API_KEY.substring(0, 20) + '...');
      loadGoogleMapsScript(GOOGLE_MAPS_API_KEY, () => {
        // Wait a bit for Google Maps to initialize
        setTimeout(() => {
          // Verify Google Maps actually loaded
          if (typeof window !== 'undefined' && window.google && window.google.maps && window.google.maps.places) {
            console.log('✅ Google Maps ready - Places API available');
            setIsGoogleMapsReady(true);
            setUseGoogleMaps(true);
          } else {
            console.warn('⚠️ Google Maps API blocked - using local city list as fallback');
            console.warn('To fix Google Maps:');
            console.warn('  1. Enable billing account: https://console.cloud.google.com/billing');
            console.warn('  2. Enable Places API: https://console.cloud.google.com/apis/library/places-backend.googleapis.com');
            console.warn('  3. Check API key restrictions allow localhost');
            setIsGoogleMapsReady(true); // Still set to true so input works
            setUseGoogleMaps(false); // Use local fallback
          }
        }, 500); // Wait 500ms for Google Maps to initialize
      });
    } else {
      // Fallback: Still enable location input even without API key
      setIsGoogleMapsReady(true);
      console.warn('Google Maps API key not configured. Using basic location input.');
    }
  }, []);

  const handleLocationChange = (e) => {
    const value = e.target.value;
    setLocation(value);
    setShowSuggestions(true);
    setSelectedSuggestionIndex(-1);
    
    // Only run on client side
    if (typeof window === 'undefined') {
      return;
    }
    
    // Clear previous timeout
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }
    
    // Debounce API calls
    if (value.trim().length > 0) {
      searchTimeoutRef.current = setTimeout(() => {
        console.log('Searching for:', value, 'isGoogleMapsReady:', isGoogleMapsReady, 'useGoogleMaps:', useGoogleMaps);
        
        if (isGoogleMapsReady && useGoogleMaps && typeof window !== 'undefined' && 
            process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY &&
            window.google && window.google.maps && window.google.maps.places) {
          // Use Google Places API
          try {
            console.log('Calling getPlacePredictions...');
            getPlacePredictions(value, (predictions) => {
              console.log('Received predictions:', predictions?.length || 0);
              if (predictions && predictions.length > 0) {
                setLocationSuggestions(predictions);
              } else {
                // Fallback to local if Google returns empty
                const localSuggestions = getLocalLocationSuggestions(value);
                setLocationSuggestions(localSuggestions);
              }
            });
          } catch (error) {
            console.error('Error fetching place predictions:', error);
            // Fallback to local suggestions
            const localSuggestions = getLocalLocationSuggestions(value);
            setLocationSuggestions(localSuggestions);
          }
        } else {
          // Use local city list as fallback
          console.log('Using local city list (Google Maps not available)');
          const localSuggestions = getLocalLocationSuggestions(value);
          setLocationSuggestions(localSuggestions);
        }
      }, 300); // Wait 300ms after user stops typing
    } else {
      setLocationSuggestions([]);
    }
  };

  const handleLocationSelect = (suggestion) => {
    const locationText = typeof suggestion === 'string' 
      ? suggestion 
      : suggestion.description || suggestion.structuredFormatting?.main_text || '';
    
    setLocation(locationText);
    setShowSuggestions(false);
    setSelectedSuggestionIndex(-1);
    
    // If it's a Google Places prediction, optionally get more details
    if (suggestion.placeId && process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY) {
      getPlaceDetails(suggestion.placeId, (place) => {
        if (place && place.formatted_address) {
          // Optionally update with full formatted address
          // setLocation(place.formatted_address);
        }
      });
    }
    
    locationInputRef.current?.focus();
  };

  const handleLocationKeyDown = (e) => {
    if (!showSuggestions || locationSuggestions.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedSuggestionIndex(prev => 
        prev < locationSuggestions.length - 1 ? prev + 1 : prev
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedSuggestionIndex(prev => prev > 0 ? prev - 1 : -1);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (selectedSuggestionIndex >= 0 && selectedSuggestionIndex < locationSuggestions.length) {
        handleLocationSelect(locationSuggestions[selectedSuggestionIndex]);
      } else if (locationSuggestions.length > 0) {
        // If no selection but suggestions exist, select first one
        handleLocationSelect(locationSuggestions[0]);
      }
    } else if (e.key === 'Escape') {
      setShowSuggestions(false);
      setSelectedSuggestionIndex(-1);
    }
  };

  // Load suggestions when location field is focused
  useEffect(() => {
    if (showSuggestions && location.trim().length > 0 && isGoogleMapsReady) {
      if (process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY) {
        getPlacePredictions(location, (predictions) => {
          setLocationSuggestions(predictions);
        });
      }
    }
  }, [showSuggestions, isGoogleMapsReady]);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, []);

  // Handle clicks outside suggestions dropdown and other dropdowns
  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    
    const handleClickOutside = (event) => {
      // Location suggestions
      if (
        suggestionsRef.current &&
        !suggestionsRef.current.contains(event.target) &&
        locationInputRef.current &&
        !locationInputRef.current.contains(event.target)
      ) {
        setShowSuggestions(false);
        setSelectedSuggestionIndex(-1);
      }
      
      // Recurrence dropdown
      if (
        recurrenceDropdownRef.current &&
        !recurrenceDropdownRef.current.contains(event.target)
      ) {
        setShowRecurrenceDropdown(false);
      }
      
      // Availability dropdown
      if (
        availabilityDropdownRef.current &&
        !availabilityDropdownRef.current.contains(event.target)
      ) {
        setShowAvailabilityDropdown(false);
      }
      
      // Visibility dropdown
      if (
        visibilityDropdownRef.current &&
        !visibilityDropdownRef.current.contains(event.target)
      ) {
        setShowVisibilityDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleDelete = () => {
    if (selectedEvent && window.confirm('Are you sure you want to delete this event?')) {
      onDelete(selectedEvent.id);
    }
  };

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
        <div className={styles.modalHeader}>
          <h2>{selectedEvent ? 'Edit Event' : 'Create Event'}</h2>
          <button className={styles.closeButton} onClick={onClose}>
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.formGroup}>
            <label>Title *</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Add title"
              required
              autoFocus
            />
          </div>

          <div className={styles.formRow}>
            <div className={styles.formGroup}>
              <label>Date *</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>
          </div>

          <div className={styles.formGroup}>
            <label className={styles.checkboxLabel}>
              <input
                type="checkbox"
                checked={allDay}
                onChange={(e) => handleAllDayChange(e.target.checked)}
              />
              <span>All day</span>
            </label>
          </div>

          {!allDay && (
            <>
              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label>Start Time</label>
                  <input
                    type="time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                  />
                </div>

                <div className={styles.formGroup}>
                  <label>End Time</label>
                  <input
                    type="time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    disabled={!time}
                  />
                </div>
              </div>
            </>
          )}

          <div className={styles.formGroup}>
            <label>Location</label>
            <div className={styles.locationAutocomplete}>
              <input
                ref={locationInputRef}
                type="text"
                value={location}
                onChange={handleLocationChange}
                onFocus={() => {
                  if (typeof window === 'undefined') return;
                  setShowSuggestions(true);
                  if (location.trim().length > 0 && isGoogleMapsReady) {
                    if (useGoogleMaps && typeof window !== 'undefined' && 
                        process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY &&
                        window.google && window.google.maps && window.google.maps.places) {
                      try {
                        getPlacePredictions(location, (predictions) => {
                          if (predictions && predictions.length > 0) {
                            setLocationSuggestions(predictions);
                          } else {
                            setLocationSuggestions(getLocalLocationSuggestions(location));
                          }
                        });
                      } catch (error) {
                        console.error('Error fetching predictions:', error);
                        setLocationSuggestions(getLocalLocationSuggestions(location));
                      }
                    } else {
                      // Use local fallback
                      setLocationSuggestions(getLocalLocationSuggestions(location));
                    }
                  } else {
                    // Show some suggestions when field is empty
                    setLocationSuggestions(getLocalLocationSuggestions(''));
                  }
                }}
                onKeyDown={handleLocationKeyDown}
                placeholder="Add location"
                autoComplete="off"
              />
              {showSuggestions && locationSuggestions.length > 0 && (
                <div 
                  ref={suggestionsRef}
                  className={styles.locationSuggestions}
                >
                  {locationSuggestions.map((suggestion, index) => {
                    const suggestionText = typeof suggestion === 'string' 
                      ? suggestion 
                      : suggestion.description || suggestion.structuredFormatting?.main_text || '';
                    const secondaryText = suggestion.structuredFormatting?.secondary_text || '';
                    
                    return (
                      <div
                        key={index}
                        className={`${styles.suggestionItem} ${
                          index === selectedSuggestionIndex ? styles.selected : ''
                        }`}
                        onClick={() => handleLocationSelect(suggestion)}
                        onMouseEnter={() => setSelectedSuggestionIndex(index)}
                      >
                        <div className={styles.suggestionMain}>{suggestionText}</div>
                        {secondaryText && (
                          <div className={styles.suggestionSecondary}>{secondaryText}</div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Recurrence */}
          <div className={styles.formGroup}>
            <label>Repeat</label>
            <div className={styles.dropdownContainer} ref={recurrenceDropdownRef}>
              <button
                type="button"
                className={styles.dropdownButton}
                onClick={() => {
                  console.log('Current recurrence state:', recurrence); // Debug log
                  setShowRecurrenceDropdown(!showRecurrenceDropdown);
                }}
              >
                {getRecurrenceText()}
                <span className={styles.dropdownArrow}>▼</span>
              </button>
              {showRecurrenceDropdown && (
                <div className={styles.dropdownMenu}>
                  <div
                    className={`${styles.dropdownItem} ${recurrence === 'none' ? styles.selected : ''}`}
                    onClick={() => { 
                      console.log('Setting recurrence to: none');
                      setRecurrence('none'); 
                      setShowRecurrenceDropdown(false); 
                    }}
                  >
                    Does not repeat
                  </div>
                  <div
                    className={`${styles.dropdownItem} ${recurrence === 'daily' ? styles.selected : ''}`}
                    onClick={() => { 
                      console.log('Setting recurrence to: daily');
                      setRecurrence('daily'); 
                      setShowRecurrenceDropdown(false); 
                    }}
                  >
                    Daily
                  </div>
                  <div
                    className={`${styles.dropdownItem} ${recurrence === 'weekly' ? styles.selected : ''}`}
                    onClick={() => { 
                      console.log('Setting recurrence to: weekly');
                      setRecurrence('weekly'); 
                      setShowRecurrenceDropdown(false); 
                    }}
                  >
                    Weekly on {selectedDate ? ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][selectedDate.getDay()] : date ? ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][new Date(date).getDay()] : 'Wednesday'}
                  </div>
                  <div
                    className={`${styles.dropdownItem} ${recurrence === 'monthly' ? styles.selected : ''}`}
                    onClick={() => { 
                      console.log('Setting recurrence to: monthly');
                      setRecurrence('monthly'); 
                      setShowRecurrenceDropdown(false); 
                    }}
                  >
                    Monthly on the {(() => {
                      let dateNum = 26;
                      if (selectedDate) dateNum = selectedDate.getDate();
                      else if (date) dateNum = new Date(date).getDate();
                      const weekNum = Math.ceil(dateNum / 7);
                      const weekNames = ['first', 'second', 'third', 'fourth', 'last'];
                      return weekNum <= 4 ? weekNames[weekNum - 1] : 'last';
                    })()} {selectedDate ? ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][selectedDate.getDay()] : date ? ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][new Date(date).getDay()] : 'Wednesday'}
                  </div>
                  <div
                    className={`${styles.dropdownItem} ${recurrence === 'yearly' ? styles.selected : ''}`}
                    onClick={() => { 
                      console.log('Setting recurrence to: yearly');
                      setRecurrence('yearly'); 
                      setShowRecurrenceDropdown(false); 
                    }}
                  >
                    Annually on {(() => {
                      const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
                      let month = 'November';
                      let dateNum = 26;
                      if (selectedDate) {
                        month = monthNames[selectedDate.getMonth()];
                        dateNum = selectedDate.getDate();
                      } else if (date) {
                        const d = new Date(date);
                        month = monthNames[d.getMonth()];
                        dateNum = d.getDate();
                      }
                      return `${month} ${dateNum}`;
                    })()}
                  </div>
                  <div
                    className={`${styles.dropdownItem} ${recurrence === 'weekday' ? styles.selected : ''}`}
                    onClick={() => { 
                      console.log('Setting recurrence to: weekday');
                      setRecurrence('weekday'); 
                      setShowRecurrenceDropdown(false); 
                    }}
                  >
                    Every weekday (Monday to Friday)
                  </div>
                  <div
                    className={`${styles.dropdownItem} ${recurrence === 'custom' ? styles.selected : ''}`}
                    onClick={() => { 
                      console.log('Setting recurrence to: custom');
                      setRecurrence('custom'); 
                      setShowRecurrenceDropdown(false); 
                    }}
                  >
                    Custom...
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Calendar Selection */}
          <div className={styles.formGroup}>
            <label>Calendar</label>
            <div className={styles.calendarSelector}>
              <span className={styles.calendarIcon}>📅</span>
              <span className={styles.calendarName}>{calendarName}</span>
              <button
                type="button"
                className={styles.colorPickerButton}
                style={{ backgroundColor: color }}
                onClick={() => {
                  // Cycle through colors
                  const currentIndex = EVENT_COLORS.findIndex(c => c.value === color);
                  const nextIndex = (currentIndex + 1) % EVENT_COLORS.length;
                  setColor(EVENT_COLORS[nextIndex].value);
                }}
                title="Change color"
              />
              <span className={styles.dropdownArrow}>▼</span>
            </div>
          </div>

          {/* Availability */}
          <div className={styles.formGroup}>
            <label>Availability</label>
            <div className={styles.dropdownContainer} ref={availabilityDropdownRef}>
              <button
                type="button"
                className={styles.dropdownButton}
                onClick={() => setShowAvailabilityDropdown(!showAvailabilityDropdown)}
              >
                <span className={styles.briefcaseIcon}>💼</span>
                <span style={{ marginLeft: '8px' }}>
                  {availability === 'busy' ? 'Busy' : availability === 'available' ? 'Available' : 'Out of office'}
                </span>
                <span className={styles.dropdownArrow}>▼</span>
              </button>
              {showAvailabilityDropdown && (
                <div className={styles.dropdownMenu}>
                  <div
                    className={`${styles.dropdownItem} ${availability === 'busy' ? styles.selected : ''}`}
                    onClick={() => { setAvailability('busy'); setShowAvailabilityDropdown(false); }}
                  >
                    Busy
                  </div>
                  <div
                    className={`${styles.dropdownItem} ${availability === 'available' ? styles.selected : ''}`}
                    onClick={() => { setAvailability('available'); setShowAvailabilityDropdown(false); }}
                  >
                    Available
                  </div>
                  <div
                    className={`${styles.dropdownItem} ${availability === 'outofoffice' ? styles.selected : ''}`}
                    onClick={() => { setAvailability('outofoffice'); setShowAvailabilityDropdown(false); }}
                  >
                    Out of office
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Visibility */}
          <div className={styles.formGroup}>
            <label>Visibility</label>
            <div className={styles.visibilityRow}>
              <div className={styles.dropdownContainer} ref={visibilityDropdownRef}>
                <button
                  type="button"
                  className={styles.dropdownButton}
                  onClick={() => setShowVisibilityDropdown(!showVisibilityDropdown)}
                >
                  {visibility === 'default' ? 'Default visibility' : visibility === 'public' ? 'Public' : 'Private'}
                  <span className={styles.dropdownArrow}>▼</span>
                </button>
                {showVisibilityDropdown && (
                  <div className={styles.dropdownMenu}>
                    <div
                      className={`${styles.dropdownItem} ${visibility === 'default' ? styles.selected : ''}`}
                      onClick={() => { setVisibility('default'); setShowVisibilityDropdown(false); }}
                    >
                      Default visibility
                    </div>
                    <div
                      className={`${styles.dropdownItem} ${visibility === 'public' ? styles.selected : ''}`}
                      onClick={() => { setVisibility('public'); setShowVisibilityDropdown(false); }}
                    >
                      Public
                    </div>
                    <div
                      className={`${styles.dropdownItem} ${visibility === 'private' ? styles.selected : ''}`}
                      onClick={() => { setVisibility('private'); setShowVisibilityDropdown(false); }}
                    >
                      Private
                    </div>
                  </div>
                )}
              </div>
              <span className={styles.helpIcon} title="Help">?</span>
            </div>
          </div>

          {/* Notifications */}
          <div className={styles.formGroup}>
            <label>Notification</label>
            {notifications.map((notification, index) => (
              <div key={index} className={styles.notificationRow}>
                <span className={styles.bellIcon}>🔔</span>
                <select
                  className={styles.notificationSelect}
                  value={notification.method}
                  onChange={(e) => updateNotification(index, 'method', e.target.value)}
                >
                  <option value="popup">Notification</option>
                  <option value="email">Email</option>
                </select>
                <input
                  type="number"
                  className={styles.notificationInput}
                  value={notification.minutes}
                  onChange={(e) => updateNotification(index, 'minutes', parseInt(e.target.value) || 0)}
                  min="0"
                />
                <select
                  className={styles.notificationSelect}
                  value="minutes"
                  onChange={() => {}}
                >
                  <option value="minutes">minutes</option>
                  <option value="hours">hours</option>
                  <option value="days">days</option>
                </select>
                <button
                  type="button"
                  className={styles.removeButton}
                  onClick={() => removeNotification(index)}
                >
                  ×
                </button>
              </div>
            ))}
            <button
              type="button"
              className={styles.addNotificationButton}
              onClick={addNotification}
            >
              Add notification
            </button>
          </div>

          {/* Description with Rich Text Editor */}
          <div className={styles.formGroup}>
            <label>Description</label>
            <div className={styles.richTextEditor}>
              <div className={styles.toolbar}>
                <button type="button" className={styles.toolbarButton} onClick={() => applyFormatting('bold')} title="Bold">
                  <strong>B</strong>
                </button>
                <button type="button" className={styles.toolbarButton} onClick={() => applyFormatting('italic')} title="Italic">
                  <em>I</em>
                </button>
                <button type="button" className={styles.toolbarButton} onClick={() => applyFormatting('underline')} title="Underline">
                  <u>U</u>
                </button>
                <button type="button" className={styles.toolbarButton} onClick={() => applyFormatting('numberList')} title="Numbered list">
                  1.
                </button>
                <button type="button" className={styles.toolbarButton} onClick={() => applyFormatting('list')} title="Bullet list">
                  •
                </button>
                <button type="button" className={styles.toolbarButton} title="Link">
                  🔗
                </button>
                <button type="button" className={styles.toolbarButton} title="Clear formatting">
                  ⊗
                </button>
              </div>
              <textarea
                ref={descriptionRef}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Add description"
                rows="3"
                className={styles.descriptionTextarea}
              />
            </div>
            <button
              type="button"
              className={styles.meetingNotesButton}
              onClick={() => {
                // Create meeting notes - could open a new modal or add notes
                setDescription(description + '\n\n--- Meeting Notes ---\n');
                descriptionRef.current?.focus();
              }}
            >
              📄 Create meeting notes
            </button>
          </div>

          <div className={styles.formGroup}>
            <label>Color</label>
            <div className={styles.colorPicker}>
              {EVENT_COLORS.map((colorOption) => (
                <button
                  key={colorOption.value}
                  type="button"
                  className={styles.colorOption}
                  style={{
                    backgroundColor: colorOption.value,
                    border: color === colorOption.value ? '3px solid #333' : '2px solid #ddd',
                  }}
                  onClick={() => setColor(colorOption.value)}
                  title={colorOption.name}
                />
              ))}
            </div>
          </div>

          <div className={styles.formActions}>
            {selectedEvent && (
              <button
                type="button"
                onClick={handleDelete}
                className={styles.deleteButton}
              >
                Delete
              </button>
            )}
            <div className={styles.rightActions}>
              <button
                type="button"
                onClick={onClose}
                className={styles.cancelButton}
              >
                Cancel
              </button>
              <button type="submit" className={styles.saveButton}>
                {selectedEvent ? 'Save' : 'Create'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

