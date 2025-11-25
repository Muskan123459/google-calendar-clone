// Major cities and towns for autocomplete
export const COMMON_LOCATIONS = [
  // India - Major Cities
  'Mumbai, Maharashtra',
  'Delhi, Delhi',
  'Bangalore, Karnataka',
  'Hyderabad, Telangana',
  'Ahmedabad, Gujarat',
  'Chennai, Tamil Nadu',
  'Kolkata, West Bengal',
  'Surat, Gujarat',
  'Pune, Maharashtra',
  'Jaipur, Rajasthan',
  'Lucknow, Uttar Pradesh',
  'Kanpur, Uttar Pradesh',
  'Nagpur, Maharashtra',
  'Indore, Madhya Pradesh',
  'Thane, Maharashtra',
  'Bhopal, Madhya Pradesh',
  'Visakhapatnam, Andhra Pradesh',
  'Patna, Bihar',
  'Vadodara, Gujarat',
  'Ghaziabad, Uttar Pradesh',
  'Ludhiana, Punjab',
  'Agra, Uttar Pradesh',
  'Nashik, Maharashtra',
  'Faridabad, Haryana',
  'Meerut, Uttar Pradesh',
  'Rajkot, Gujarat',
  'Varanasi, Uttar Pradesh',
  'Srinagar, Jammu and Kashmir',
  'Amritsar, Punjab',
  'Chandigarh, Chandigarh',
  'Coimbatore, Tamil Nadu',
  'Madurai, Tamil Nadu',
  'Guwahati, Assam',
  'Vijayawada, Andhra Pradesh',
  'Kochi, Kerala',
  'Jodhpur, Rajasthan',
  'Dehradun, Uttarakhand',
  'Mysore, Karnataka',
  
  // USA - Major Cities
  'New York, NY, USA',
  'Los Angeles, CA, USA',
  'Chicago, IL, USA',
  'Houston, TX, USA',
  'Phoenix, AZ, USA',
  'Philadelphia, PA, USA',
  'San Antonio, TX, USA',
  'San Diego, CA, USA',
  'Dallas, TX, USA',
  'San Jose, CA, USA',
  'Austin, TX, USA',
  'Jacksonville, FL, USA',
  'Fort Worth, TX, USA',
  'Columbus, OH, USA',
  'Charlotte, NC, USA',
  'San Francisco, CA, USA',
  'Indianapolis, IN, USA',
  'Seattle, WA, USA',
  'Denver, CO, USA',
  'Boston, MA, USA',
  'Washington, DC, USA',
  
  // UK - Major Cities
  'London, England, UK',
  'Manchester, England, UK',
  'Birmingham, England, UK',
  'Liverpool, England, UK',
  'Leeds, England, UK',
  'Glasgow, Scotland, UK',
  'Edinburgh, Scotland, UK',
  'Bristol, England, UK',
  'Sheffield, England, UK',
  'Cardiff, Wales, UK',
  
  // Canada - Major Cities
  'Toronto, Ontario, Canada',
  'Montreal, Quebec, Canada',
  'Vancouver, British Columbia, Canada',
  'Calgary, Alberta, Canada',
  'Ottawa, Ontario, Canada',
  'Edmonton, Alberta, Canada',
  
  // Australia - Major Cities
  'Sydney, New South Wales, Australia',
  'Melbourne, Victoria, Australia',
  'Brisbane, Queensland, Australia',
  'Perth, Western Australia, Australia',
  'Adelaide, South Australia, Australia',
  
  // European Cities
  'Paris, France',
  'Berlin, Germany',
  'Madrid, Spain',
  'Rome, Italy',
  'Amsterdam, Netherlands',
  'Brussels, Belgium',
  'Vienna, Austria',
  'Prague, Czech Republic',
  'Warsaw, Poland',
  'Stockholm, Sweden',
  'Copenhagen, Denmark',
  'Oslo, Norway',
  'Helsinki, Finland',
  'Dublin, Ireland',
  'Lisbon, Portugal',
  'Athens, Greece',
  'Barcelona, Spain',
  'Milan, Italy',
  'Zurich, Switzerland',
  
  // Asian Cities
  'Tokyo, Japan',
  'Seoul, South Korea',
  'Singapore, Singapore',
  'Hong Kong, China',
  'Shanghai, China',
  'Beijing, China',
  'Taipei, Taiwan',
  'Bangkok, Thailand',
  'Kuala Lumpur, Malaysia',
  'Jakarta, Indonesia',
  'Manila, Philippines',
  'Hanoi, Vietnam',
  'Ho Chi Minh City, Vietnam',
  'Dhaka, Bangladesh',
  'Karachi, Pakistan',
  'Lahore, Pakistan',
  'Islamabad, Pakistan',
  'Colombo, Sri Lanka',
  'Kathmandu, Nepal',
  'Thimphu, Bhutan',
  
  // Middle East
  'Dubai, UAE',
  'Abu Dhabi, UAE',
  'Riyadh, Saudi Arabia',
  'Jeddah, Saudi Arabia',
  'Doha, Qatar',
  'Kuwait City, Kuwait',
  'Tel Aviv, Israel',
  'Jerusalem, Israel',
  'Beirut, Lebanon',
  'Amman, Jordan',
  
  // Africa
  'Cairo, Egypt',
  'Johannesburg, South Africa',
  'Cape Town, South Africa',
  'Lagos, Nigeria',
  'Nairobi, Kenya',
  'Casablanca, Morocco',
  'Accra, Ghana',
  
  // South America
  'São Paulo, Brazil',
  'Rio de Janeiro, Brazil',
  'Buenos Aires, Argentina',
  'Lima, Peru',
  'Bogotá, Colombia',
  'Santiago, Chile',
  'Caracas, Venezuela',
  
  // Virtual/Online
  'Online',
  'Virtual Meeting',
  'Video Call',
  'Zoom Meeting',
  'Google Meet',
  'Microsoft Teams',
];

// Get filtered locations based on search query
export function getLocationSuggestions(query) {
  // Get custom locations first
  let allLocations = getAllLocations();
  
  if (!query || query.trim().length === 0) {
    return allLocations.slice(0, 5); // Show top 5 when empty
  }
  
  const lowerQuery = query.toLowerCase().trim();
  
  // First, try exact matches or matches at the start (prioritize these)
  const exactMatches = allLocations.filter(location => {
    const lower = location.toLowerCase();
    return lower.startsWith(lowerQuery) || lower === lowerQuery;
  });
  
  // Then, try partial matches (word boundaries)
  const wordMatches = allLocations.filter(location => {
    const lower = location.toLowerCase();
    // Match if any word in the location starts with the query
    const words = lower.split(/[,\s]+/);
    return words.some(word => word.startsWith(lowerQuery)) && !lower.startsWith(lowerQuery);
  });
  
  // Finally, try any partial matches
  const partialMatches = allLocations.filter(location => {
    const lower = location.toLowerCase();
    return lower.includes(lowerQuery) && 
           !lower.startsWith(lowerQuery) &&
           !wordMatches.includes(location);
  });
  
  // Combine: exact matches first, then word matches, then partial matches
  const allMatches = [...exactMatches, ...wordMatches, ...partialMatches];
  
  // Remove duplicates and limit results
  const unique = Array.from(new Set(allMatches)).slice(0, 10);
  
  return unique;
}

// Save custom location to localStorage
export function saveCustomLocation(location) {
  try {
    const saved = localStorage.getItem('customLocations');
    const customLocations = saved ? JSON.parse(saved) : [];
    
    // Check if location already exists (case-insensitive)
    const exists = [...customLocations, ...COMMON_LOCATIONS].some(
      loc => loc.toLowerCase() === location.toLowerCase()
    );
    
    if (!exists && location.trim().length > 0) {
      customLocations.unshift(location.trim());
      // Keep only last 50 custom locations
      const limited = customLocations.slice(0, 50);
      localStorage.setItem('customLocations', JSON.stringify(limited));
      return [...limited, ...COMMON_LOCATIONS];
    }
    return [...customLocations, ...COMMON_LOCATIONS];
  } catch (e) {
    console.error('Error saving custom location:', e);
    return COMMON_LOCATIONS;
  }
}

// Get all locations (common + custom)
export function getAllLocations() {
  try {
    const saved = localStorage.getItem('customLocations');
    const customLocations = saved ? JSON.parse(saved) : [];
    // Prioritize custom locations first
    return [...customLocations, ...COMMON_LOCATIONS];
  } catch (e) {
    return COMMON_LOCATIONS;
  }
}
