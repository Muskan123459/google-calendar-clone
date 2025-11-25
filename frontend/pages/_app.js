import '../styles/globals.css';

export default function App({ Component, pageProps }) {
  try {
    return <Component {...pageProps} />;
  } catch (error) {
    console.error('App error:', error);
    return (
      <div style={{ padding: '50px', textAlign: 'center' }}>
        <h1>An error occurred</h1>
        <p>Please refresh the page or check the console for details.</p>
        <button onClick={() => window.location.reload()}>Reload Page</button>
      </div>
    );
  }
}

