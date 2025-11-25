// Google Places Autocomplete integration

let autocompleteService = null;
let placesService = null;
let isGoogleMapsLoaded = false;

// Load Google Maps script
export function loadGoogleMapsScript(apiKey, callback) {
  // Only run on client side
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    if (callback) callback();
    return;
  }

  if (isGoogleMapsLoaded) {
    if (callback) callback();
    return;
  }

  if (window.google && window.google.maps && window.google.maps.places) {
    isGoogleMapsLoaded = true;
    if (callback) callback();
    return;
  }

  const script = document.createElement('script');
  script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places`;
  script.async = true;
  script.defer = true;
  
  script.onload = () => {
    // Check if Google Maps actually loaded
    if (window.google && window.google.maps && window.google.maps.places) {
      isGoogleMapsLoaded = true;
      console.log('✅ Google Maps script loaded successfully');
      if (callback) callback();
    } else {
      // Script loaded but API blocked - this is the ApiTargetBlockedMapError case
      isGoogleMapsLoaded = false;
      console.error('❌ Google Maps script loaded but API blocked (ApiTargetBlockedMapError)');
      console.error('Common causes:');
      console.error('  1. Billing account not enabled (REQUIRED even for free tier)');
      console.error('  2. API key restrictions blocking localhost');
      console.error('  3. Places API not enabled in the project');
      console.error('  4. API key in wrong project');
      console.error('Using local city list as fallback...');
      if (callback) callback();
    }
  };
  
  script.onerror = (error) => {
    isGoogleMapsLoaded = false;
    console.error('❌ Failed to load Google Maps script:', error);
    console.error('Check: 1) API key restrictions, 2) Places API enabled, 3) Referrer restrictions, 4) Billing enabled');
    console.error('Using local city list as fallback...');
    if (callback) callback(); // Still call callback to prevent hanging
  };
  
  document.head.appendChild(script);
}

// Initialize Google Places services
function initGooglePlaces() {
  // Only run on client side
  if (typeof window === 'undefined') {
    return false;
  }

  if (!window.google || !window.google.maps || !window.google.maps.places) {
    return false;
  }

  if (!autocompleteService) {
    autocompleteService = new window.google.maps.places.AutocompleteService();
  }

  return true;
}

// Get place predictions from Google Places API
export function getPlacePredictions(input, callback) {
  if (!initGooglePlaces()) {
    callback([]);
    return;
  }

  if (!input || input.trim().length === 0) {
    callback([]);
    return;
  }

  autocompleteService.getPlacePredictions(
    {
      input: input,
      types: ['geocode'], // Changed to geocode to get all location types (cities, addresses, etc.)
    },
    (predictions, status) => {
      console.log('Places API response:', { status, predictionsCount: predictions?.length || 0 });
      
      if (status === window.google.maps.places.PlacesServiceStatus.OK && predictions) {
        const results = predictions.map(prediction => ({
          description: prediction.description,
          placeId: prediction.place_id,
          structuredFormatting: prediction.structured_formatting,
        }));
        console.log('Processed predictions:', results.length);
        callback(results);
      } else {
        console.warn('Places API error status:', status);
        if (status === window.google.maps.places.PlacesServiceStatus.REQUEST_DENIED) {
          console.error('❌ API key may be invalid, Places API not enabled, or API key is restricted');
          console.error('💡 Fix: 1) Enable Places API, 2) Check API key restrictions, 3) Add localhost:3001 to referrers');
        } else if (status === window.google.maps.places.PlacesServiceStatus.OVER_QUERY_LIMIT) {
          console.error('❌ API quota exceeded');
        } else if (status === window.google.maps.places.PlacesServiceStatus.ZERO_RESULTS) {
          console.log('No results found for:', input);
        } else {
          console.error('Places API error:', status);
        }
        callback([]);
      }
    }
  );
}

// Get place details
export function getPlaceDetails(placeId, callback) {
  // Only run on client side
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    callback(null);
    return;
  }

  if (!window.google || !window.google.maps || !window.google.maps.places) {
    callback(null);
    return;
  }

  const service = new window.google.maps.places.PlacesService(
    document.createElement('div')
  );

  service.getDetails(
    {
      placeId: placeId,
      fields: ['formatted_address', 'geometry', 'name', 'address_components'],
    },
    (place, status) => {
      if (status === window.google.maps.places.PlacesServiceStatus.OK && place) {
        callback(place);
      } else {
        callback(null);
      }
    }
  );
}

