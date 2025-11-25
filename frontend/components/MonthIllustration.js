import styles from '../styles/MonthIllustration.module.css';

export default function MonthIllustration({ month, year }) {
  const monthNum = month.getMonth();
  
  // Determine season and month for image selection
  let season = 'winter';
  let monthName = '';
  
  if (monthNum === 11 || monthNum === 0 || monthNum === 1) {
    season = 'winter';
    if (monthNum === 11) monthName = 'december';
    else if (monthNum === 0) monthName = 'january';
    else monthName = 'february';
  } else if (monthNum >= 2 && monthNum <= 4) {
    season = 'spring';
    if (monthNum === 2) monthName = 'march';
    else if (monthNum === 3) monthName = 'april';
    else monthName = 'may';
  } else if (monthNum >= 5 && monthNum <= 7) {
    season = 'summer';
    if (monthNum === 5) monthName = 'june';
    else if (monthNum === 6) monthName = 'july';
    else monthName = 'august';
  } else {
    season = 'autumn';
    if (monthNum === 8) monthName = 'september';
    else if (monthNum === 9) monthName = 'october';
    else monthName = 'november';
  }
  
  // Use high-quality images from Unsplash or your own images
  // You can replace these URLs with paths to your own images in /public/images/
  const imageUrls = {
    // Winter
    december: 'https://images.unsplash.com/photo-1482517967863-00e15c9b44be?w=800&q=80',
    january: 'https://images.unsplash.com/photo-1543722530-d2c3201371e7?w=800&q=80',
    february: 'https://images.unsplash.com/photo-1518829579054-df4bf5d22da7?w=800&q=80',
    
    // Spring
    march: 'https://images.unsplash.com/photo-1497436072909-60f360e1d4b1?w=800&q=80',
    april: 'https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?w=800&q=80',
    may: 'https://images.unsplash.com/photo-1466692476868-aef1dfb1e735?w=800&q=80',
    
    // Summer
    june: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80',
    july: 'https://images.unsplash.com/photo-1495954484750-af469f2f9be5?w=800&q=80',
    august: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80',
    
    // Autumn
    september: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80',
    october: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=800&q=80',
    november: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80',
  };
  
  // Use image from Unsplash (or your local images in /public/images/)
  // To use your own images:
  // 1. Add image files to /public/images/ folder (e.g., january.jpg, february.jpg, etc.)
  // 2. Change imageUrls below to use `/images/${monthName}.jpg` instead of Unsplash URLs
  const imageUrl = imageUrls[monthName];
  
  return (
    <div 
      className={styles.illustrationContainer}
      style={{
        backgroundImage: `url(${imageUrl})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat'
      }}
    >
      {/* Overlay for text readability */}
      <div className={styles.imageOverlay} />
    </div>
  );
}

