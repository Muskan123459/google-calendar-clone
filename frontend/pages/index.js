import dynamic from 'next/dynamic';

// Dynamically import Calendar to avoid SSR issues
const Calendar = dynamic(() => import('../components/Calendar'), {
  ssr: false,
  loading: () => (
    <div style={{ 
      padding: '50px', 
      textAlign: 'center',
      fontFamily: 'Arial, sans-serif'
    }}>
      <p>Loading calendar...</p>
    </div>
  )
});

export default function Home() {
  return <Calendar />;
}

