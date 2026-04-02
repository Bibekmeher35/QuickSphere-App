import React from 'react';
import './App.css';

const DownloadIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="7 10 12 15 17 10" />
    <line x1="12" y1="15" x2="12" y2="3" />
  </svg>
);

const UserIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
);

const BriefcaseIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
    <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
  </svg>
);

/* Feature Icons */
const ShieldIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#FFB347" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    <path d="m9 12 2 2 4-4" />
  </svg>
);

const BoltIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#00B4DB" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
  </svg>
);

const DiamondIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#A855F7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M6 3h12l4 6-10 13L2 9z" />
    <path d="M11 3l1 6h-8" />
    <path d="M13 3l-1 6h8" />
  </svg>
);

const TrendingUpIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#00C853" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
    <polyline points="16 7 22 7 22 13" />
  </svg>
);

export default function App() {
  const handleDownload = (type) => {
    if (type === 'client') {
      window.open('https://expo.dev/accounts/bibek35/projects/quicksphere/builds/429b5930-1c7e-4b5e-8679-514c3fd8eca4', '_blank');
    } else {
      window.open('/downloads/quicksphere-provider.apk', '_blank');
    }
  };

  return (
    <div className="landing-container">
      {/* Navbar */}
      <nav className="navbar" id="top">
        <div className="logo">QuickSphere</div>
        <div className="nav-links">
          <a href="#about" className="nav-link">About</a>
          <a href="#features" className="nav-link">Features</a>
          <a href="#how-it-works" className="nav-link">How It Works</a>
          <a href="#download" className="nav-cta">Download</a>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="hero" id="about">
        {/* Animated gradient orbs */}
        <div className="hero-orb hero-orb-1" />
        <div className="hero-orb hero-orb-2" />
        <div className="hero-orb hero-orb-3" />

        <div className="hero-content">
          <div className="hero-badge">
            <span className="dot" />
            Now Available on Android
          </div>

          <h1>
            Connect.<br />
            <span className="gradient-teal">Serve.</span>{' '}
            <span className="gradient-amber">Thrive.</span>
          </h1>

          <p className="hero-subtitle">
            The premier platform bridging the gap between exceptional service providers and clients seeking excellence. Secure, fast, and remarkably easy to use.
          </p>

          {/* Download Action Cards */}
          <div className="download-section" id="download">
            <div className="download-card client">
              <div className="card-icon-wrapper">
                <UserIcon />
              </div>
              <h3>For Clients</h3>
              <p>Find trusted local experts, book services instantly, and manage everything from one beautifully designed app.</p>
              <button className="download-btn client-btn" onClick={() => handleDownload('client')}>
                <DownloadIcon />
                Download Client APK
              </button>
            </div>

            <div className="download-card provider">
              <div className="card-icon-wrapper">
                <BriefcaseIcon />
              </div>
              <h3>For Providers</h3>
              <p>Grow your business, manage your bookings, and get paid securely. Your professional toolkit in your pocket.</p>
              <button className="download-btn provider-btn" onClick={() => handleDownload('provider')}>
                <DownloadIcon />
                Download Provider APK
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="stats-bar">
        <div className="stat-item">
          <div className="stat-number">500+</div>
          <div className="stat-label">Active Users</div>
        </div>
        <div className="stat-item">
          <div className="stat-number">200+</div>
          <div className="stat-label">Verified Providers</div>
        </div>
        <div className="stat-item">
          <div className="stat-number">1K+</div>
          <div className="stat-label">Services Completed</div>
        </div>
        <div className="stat-item">
          <div className="stat-number">4.8</div>
          <div className="stat-label">User Rating</div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-container" id="features">
        <div className="section-header">
          <span className="section-tag">Features</span>
          <h2 className="section-title">Why Choose QuickSphere?</h2>
          <p className="section-subtitle">
            Built with cutting-edge technology and a passion for great design.
          </p>
        </div>

        <div className="features-grid">
          <div className="feature-box">
            <div className="feature-icon amber"><ShieldIcon /></div>
            <h4>Secure & Verified</h4>
            <p>All our providers undergo a strict verification process. Enjoy peace of mind knowing your services are handled by trusted professionals.</p>
          </div>

          <div className="feature-box">
            <div className="feature-icon teal"><BoltIcon /></div>
            <h4>Lightning Fast</h4>
            <p>Book a service in seconds. Our real-time infrastructure ensures immediate connections between clients and providers.</p>
          </div>

          <div className="feature-box">
            <div className="feature-icon purple"><DiamondIcon /></div>
            <h4>Premium Experience</h4>
            <p>From beautiful dark mode interfaces to seamless animations, the app feels incredibly smooth and responsive.</p>
          </div>

          <div className="feature-box">
            <div className="feature-icon green"><TrendingUpIcon /></div>
            <h4>Grow Your Business</h4>
            <p>Build your reputation, gather 5-star reviews, and manage your income with our built-in analytics dashboard.</p>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="how-it-works" id="how-it-works">
        <div className="section-header">
          <span className="section-tag">Getting Started</span>
          <h2 className="section-title">How It Works</h2>
          <p className="section-subtitle">
            Get started in three simple steps.
          </p>
        </div>

        <div className="steps-grid">
          <div className="step-card">
            <div className="step-number">01</div>
            <h4>Download the App</h4>
            <p>Choose the Client or Provider app and install it on your Android device.</p>
          </div>
          <div className="step-card">
            <div className="step-number">02</div>
            <h4>Create Your Account</h4>
            <p>Sign up in seconds with your name, email, and phone number. It's completely free.</p>
          </div>
          <div className="step-card">
            <div className="step-number">03</div>
            <h4>Start Connecting</h4>
            <p>Browse services, book providers, or list your skills and start getting bookings today.</p>
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="cta-banner">
        <h2>Ready to Get Started?</h2>
        <p>Download QuickSphere today and experience the future of local services.</p>
        <div className="cta-buttons">
          <button className="download-btn client-btn" onClick={() => handleDownload('client')}>
            <DownloadIcon />
            Client App
          </button>
          <button className="download-btn provider-btn" onClick={() => handleDownload('provider')}>
            <DownloadIcon />
            Provider App
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="footer-content">
          <div className="footer-logo">QuickSphere</div>
          <p className="footer-text">&copy; {new Date().getFullYear()} QuickSphere. All rights reserved.</p>
          <div className="footer-links">
            <a href="#about" className="footer-link">About</a>
            <a href="#features" className="footer-link">Features</a>
            <a href="#download" className="footer-link">Download</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
