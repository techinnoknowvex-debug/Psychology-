import { useState } from 'react';
import {
  DOMAINS,
  YEARS_OF_STUDY,
  COMMON_DEPARTMENTS,
  PREFERRED_SPEAKING_LANGUAGES
} from './constants/domains';
import './App.css';

const GOOGLE_SHEETS_WEBHOOK_URL = import.meta.env.VITE_GOOGLE_SHEETS_WEBHOOK_URL;

const PARTNERS = [
  { name: 'Accenture', id: 'accenture', logo: '/partners/accenture.png' },
  { name: 'boAt', id: 'boat', logo: '/partners/boat.png' },
  { name: 'IBM', id: 'ibm', logo: '/partners/ibm.png' },
  { name: 'PhonePe', id: 'phonepe', logo: '/partners/phonepe.png' },
  { name: 'Capgemini', id: 'capgemini', logo: '/partners/capgemini.png' },
  { name: 'Razorpay', id: 'razorpay', logo: '/partners/razorpay.png' }
];

function getInitialDomain() {
  const params = new URLSearchParams(window.location.search);
  const domainParam = params.get('domain');
  if (domainParam) {
    const match = DOMAINS.find(d => d.value.toLowerCase() === domainParam.toLowerCase());
    if (match) return match.value;
  }
  return 'psychology';
}

export default function App() {
  const [formData, setFormData] = useState(() => ({
    studentName: '',
    email: '',
    contactNumber: '',
    collegeName: '',
    yearOfStudy: '',
    department: '',
    otherDepartment: '',
    domainInterested: getInitialDomain(),
    otherDomain: '',
    preferredLanguage: 'English / Telugu',
    otherLanguage: ''
  }));

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedData, setSubmittedData] = useState(null);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));

    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.studentName.trim()) {
      newErrors.studentName = 'Student name is required';
    } else if (formData.studentName.trim().length < 2) {
      newErrors.studentName = 'Please enter a valid full name';
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim()) {
      newErrors.email = 'Email address is required';
    } else if (!emailRegex.test(formData.email.trim())) {
      newErrors.email = 'Please enter a valid email address';
    }

    const cleanContact = formData.contactNumber.replace(/[^0-9]/g, '');
    if (!formData.contactNumber.trim()) {
      newErrors.contactNumber = 'Contact number is required';
    } else if (cleanContact.length < 10) {
      newErrors.contactNumber = 'Please enter a valid 10-digit mobile number';
    }

    if (!formData.collegeName.trim()) {
      newErrors.collegeName = 'College / University name is required';
    }

    if (!formData.department) {
      newErrors.department = 'Please select your department';
    } else if (formData.department === 'Other' && !formData.otherDepartment.trim()) {
      newErrors.otherDepartment = 'Please specify your department';
    }

    if (!formData.yearOfStudy) {
      newErrors.yearOfStudy = 'Please select year of study';
    }

    if (!formData.domainInterested) {
      newErrors.domainInterested = 'Please choose your domain of interest';
    } else if (formData.domainInterested === 'other' && !formData.otherDomain.trim()) {
      newErrors.otherDomain = 'Please specify your interested domain';
    }

    if (formData.preferredLanguage === 'Other' && !formData.otherLanguage.trim()) {
      newErrors.otherLanguage = 'Please specify your preferred speaking language';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) {
      const firstErrorKey = Object.keys(errors)[0];
      const element = document.getElementsByName(firstErrorKey)[0];
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    setIsSubmitting(true);

    const selectedDomainObj = DOMAINS.find(d => d.value === formData.domainInterested);
    const effectiveDomain = formData.domainInterested === 'other'
      ? `Other: ${formData.otherDomain.trim()}`
      : (selectedDomainObj ? selectedDomainObj.label : formData.domainInterested);

    const effectiveDepartment = formData.department === 'Other'
      ? `Other: ${formData.otherDepartment.trim()}`
      : formData.department;

    const effectiveLanguage = formData.preferredLanguage === 'Other'
      ? `Other: ${formData.otherLanguage.trim()}`
      : formData.preferredLanguage;

    const payload = {
      studentName: formData.studentName.trim(),
      email: formData.email.trim().toLowerCase(),
      contactNumber: formData.contactNumber.trim(),
      collegeName: formData.collegeName.trim(),
      yearOfStudy: formData.yearOfStudy,
      department: effectiveDepartment,
      domainInterested: effectiveDomain,
      domainCode: formData.domainInterested,
      knownLanguages: effectiveLanguage,
      submittedAt: new Date().toISOString()
    };

    // Direct submission to deployed Google Apps Script
    if (GOOGLE_SHEETS_WEBHOOK_URL && GOOGLE_SHEETS_WEBHOOK_URL.startsWith('https://')) {
      try {
        await fetch(GOOGLE_SHEETS_WEBHOOK_URL, {
          method: 'POST',
          mode: 'no-cors',
          headers: {
            'Content-Type': 'text/plain;charset=utf-8'
          },
          body: JSON.stringify(payload)
        });
      } catch (err) {
        console.warn('Submission notice:', err);
      }
    } else {
      console.warn('Google Sheets Webhook URL is not configured yet (set VITE_GOOGLE_SHEETS_WEBHOOK_URL in .env.local)');
    }

    setTimeout(() => {
      setIsSubmitting(false);
      setSubmittedData({
        studentName: payload.studentName
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 700);
  };

  const handleReset = () => {
    setSubmittedData(null);
    setFormData({
      studentName: '',
      email: '',
      contactNumber: '',
      collegeName: '',
      yearOfStudy: '',
      department: '',
      otherDepartment: '',
      domainInterested: 'psychology',
      otherDomain: '',
      preferredLanguage: 'English / Telugu',
      otherLanguage: ''
    });
    setErrors({});
  };

  return (
    <div className="page-wrapper">
      {/* Top Navbar */}
      <header className="navbar">
        <div className="nav-container">
          <div className="brand-group">
            <div className="logo-container">
              <img src="/logo.png" alt="INNOKNOWVEX Logo" className="brand-logo" />
            </div>
            <div className="brand-titles">
              <h1 className="brand-name">INNOKNOWVEX</h1>
              <span className="brand-tagline">AI &bull; LEARN &bull; BUILD &bull; GROW</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="main-content">
        {/* Hero Section */}
        <div className="hero-banner">
          <div className="hero-badge">
            <span className="badge-pulse"></span>
            <span>Psychology Training &amp; Internships &bull; AI-Integrated Learning</span>
          </div>
          <h2 className="hero-heading">
            Master <span className="gradient-text">Job-Ready Psychology</span> with{' '}
            <span className="gradient-text-ai">AI-Integrated Learning</span>
          </h2>
          <p className="hero-description">
            At <strong>INNOKNOWVEX</strong>, <strong>AI assists you throughout your training and internships</strong>—helping you master practical psychology concepts, work on real-world case projects, and develop <strong>job-ready skills</strong>.
          </p>

          {/* Program Highlights */}
          <div className="value-pills-grid">
            <div className="value-pill value-pill-ai">
              <span className="pill-icon-box pill-icon-ai">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 3l1.912 5.813a2 2 0 0 0 1.275 1.275L21 12l-5.813 1.912a2 2 0 0 0-1.275 1.275L12 21l-1.912-5.813a2 2 0 0 0-1.275-1.275L3 12l5.813-1.912a2 2 0 0 0 1.275-1.275L12 3z" />
                </svg>
              </span>
              <div>
                <strong>AI-Integrated Learning</strong>
                <span>AI assistance in training &amp; internships</span>
              </div>
            </div>
            <div className="value-pill value-pill-job">
              <span className="pill-icon-box pill-icon-job">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect width="20" height="14" x="2" y="7" rx="2" ry="2"></rect>
                  <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path>
                </svg>
              </span>
              <div>
                <strong>Job-Ready Programs</strong>
                <span>Skills built for real industry roles</span>
              </div>
            </div>
            <div className="value-pill value-pill-projects">
              <span className="pill-icon-box pill-icon-projects">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="16 18 22 12 16 6"></polyline>
                  <polyline points="8 6 2 12 8 18"></polyline>
                </svg>
              </span>
              <div>
                <strong>Live Capstone Projects</strong>
                <span>8–12 weeks of hands-on building</span>
              </div>
            </div>
            <div className="value-pill value-pill-career">
              <span className="pill-icon-box pill-icon-career">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                  <polyline points="22 4 12 14.01 9 11.01"></polyline>
                </svg>
              </span>
              <div>
                <strong>Career &amp; Placements</strong>
                <span>Certificates &amp; mock interviews</span>
              </div>
            </div>
          </div>
        </div>

        {/* Success View */}
        {submittedData ? (
          <div className="success-card fade-in">
            <div className="success-icon-wrapper">
              <div className="success-circle">
                <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
              </div>
            </div>

            <div className="success-header">
              <span className="success-tag">Submission Received</span>
              <h3>Thank You, {submittedData.studentName} for Submitting!</h3>
              <p>Your details and domain preference have been successfully submitted.</p>
            </div>

            <div className="success-actions" style={{ marginTop: '28px' }}>
              <button type="button" className="btn-primary" onClick={handleReset}>
                Submit Another Response
              </button>
            </div>
          </div>
        ) : (
          /* Form Card */
          <div className="form-card">
            <div className="form-card-header">
              <div className="form-heading-group">
                <h3>Psychology Training &amp; Internship Form</h3>
                <p>Join our AI-assisted, job-ready psychology training &amp; internship programs — enter your details below.</p>
              </div>
              <div className="ai-program-tag">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 3l1.912 5.813a2 2 0 0 0 1.275 1.275L21 12l-5.813 1.912a2 2 0 0 0-1.275 1.275L12 21l-1.912-5.813a2 2 0 0 0-1.275-1.275L3 12l5.813-1.912a2 2 0 0 0 1.275-1.275L12 3z" />
                </svg>
                <span>AI-Assisted Training &amp; Internships</span>
              </div>
            </div>

            <form onSubmit={handleSubmit} noValidate>
              {/* Section 1: Contact Details */}
              <div className="form-section">
                <div className="section-title-wrap">
                  <span className="section-number">1</span>
                  <div>
                    <h4>Personal &amp; Contact Details</h4>
                    <p>Enter your direct contact details so our admissions team can reach you.</p>
                  </div>
                </div>

                <div className="form-grid">
                  {/* Name */}
                  <div className={`form-field ${errors.studentName ? 'has-error' : ''}`}>
                    <label htmlFor="studentName">
                      Full Name <span className="req">*</span>
                    </label>
                    <div className="input-wrapper">
                      <span className="field-icon">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                          <circle cx="12" cy="7" r="4"></circle>
                        </svg>
                      </span>
                      <input
                        type="text"
                        id="studentName"
                        name="studentName"
                        placeholder="e.g. Rahul Sharma"
                        value={formData.studentName}
                        onChange={handleInputChange}
                        autoComplete="name"
                      />
                    </div>
                    {errors.studentName && <span className="error-text">{errors.studentName}</span>}
                  </div>

                  {/* Email ID */}
                  <div className={`form-field ${errors.email ? 'has-error' : ''}`}>
                    <label htmlFor="email">
                      Email ID <span className="req">*</span>
                    </label>
                    <div className="input-wrapper">
                      <span className="field-icon">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <rect width="20" height="16" x="2" y="4" rx="2"></rect>
                          <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"></path>
                        </svg>
                      </span>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        placeholder="e.g. rahul.sharma@gmail.com"
                        value={formData.email}
                        onChange={handleInputChange}
                        autoComplete="email"
                      />
                    </div>
                    {errors.email && <span className="error-text">{errors.email}</span>}
                  </div>

                  {/* Single Contact Number */}
                  <div className={`form-field ${errors.contactNumber ? 'has-error' : ''}`}>
                    <label htmlFor="contactNumber">
                      Contact / WhatsApp Number <span className="req">*</span>
                    </label>
                    <div className="input-wrapper phone-wrapper">
                      <span className="country-prefix">+91</span>
                      <input
                        type="tel"
                        id="contactNumber"
                        name="contactNumber"
                        placeholder="10-digit mobile number"
                        value={formData.contactNumber}
                        onChange={handleInputChange}
                        maxLength={13}
                        autoComplete="tel"
                      />
                    </div>
                    {errors.contactNumber && <span className="error-text">{errors.contactNumber}</span>}
                  </div>
                </div>
              </div>

              {/* Section 2: Academic Details */}
              <div className="form-section">
                <div className="section-title-wrap">
                  <span className="section-number">2</span>
                  <div>
                    <h4>Academic Background</h4>
                    <p>Details about your current college, branch, and degree.</p>
                  </div>
                </div>

                <div className="form-grid">
                  {/* College Name */}
                  <div className={`form-field span-full ${errors.collegeName ? 'has-error' : ''}`}>
                    <label htmlFor="collegeName">
                      College Name <span className="req">*</span>
                    </label>
                    <div className="input-wrapper">
                      <span className="field-icon">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M22 10v6M2 10l10-5 10 5-10 5z"></path>
                          <path d="M6 12v5c3 3 9 3 12 0v-5"></path>
                        </svg>
                      </span>
                      <input
                        type="text"
                        id="collegeName"
                        name="collegeName"
                        placeholder="e.g. Dayananda Sagar College of Engineering / Osmania University"
                        value={formData.collegeName}
                        onChange={handleInputChange}
                      />
                    </div>
                    {errors.collegeName && <span className="error-text">{errors.collegeName}</span>}
                  </div>

                  {/* Department / Branch */}
                  <div className={`form-field ${errors.department ? 'has-error' : ''}`}>
                    <label htmlFor="department">
                      Department / Branch <span className="req">*</span>
                    </label>
                    <div className="input-wrapper select-wrapper">
                      <select
                        id="department"
                        name="department"
                        value={formData.department}
                        onChange={handleInputChange}
                      >
                        <option value="">-- Select Department --</option>
                        {COMMON_DEPARTMENTS.map((dept, idx) => (
                          <option key={idx} value={dept}>{dept}</option>
                        ))}
                      </select>
                    </div>
                    {errors.department && <span className="error-text">{errors.department}</span>}
                  </div>

                  {/* Year of Study */}
                  <div className={`form-field ${errors.yearOfStudy ? 'has-error' : ''}`}>
                    <label htmlFor="yearOfStudy">
                      Year of Study <span className="req">*</span>
                    </label>
                    <div className="input-wrapper select-wrapper">
                      <select
                        id="yearOfStudy"
                        name="yearOfStudy"
                        value={formData.yearOfStudy}
                        onChange={handleInputChange}
                      >
                        <option value="">-- Select Year of Study --</option>
                        {YEARS_OF_STUDY.map((year, idx) => (
                          <option key={idx} value={year}>{year}</option>
                        ))}
                      </select>
                    </div>
                    {errors.yearOfStudy && <span className="error-text">{errors.yearOfStudy}</span>}
                  </div>

                  {/* If Department is Other */}
                  {formData.department === 'Other' && (
                    <div className={`form-field span-full ${errors.otherDepartment ? 'has-error' : ''} slide-down`}>
                      <label htmlFor="otherDepartment">
                        Specify Your Department / Degree <span className="req">*</span>
                      </label>
                      <div className="input-wrapper">
                        <input
                          type="text"
                          id="otherDepartment"
                          name="otherDepartment"
                          placeholder="e.g. Forensics, Neuropsychology, Child Psychology, etc."
                          value={formData.otherDepartment}
                          onChange={handleInputChange}
                        />
                      </div>
                      {errors.otherDepartment && <span className="error-text">{errors.otherDepartment}</span>}
                    </div>
                  )}
                </div>
              </div>

              {/* Section 3: Domain & Speaking Language */}
              <div className="form-section">
                <div className="section-title-wrap">
                  <span className="section-number">3</span>
                  <div>
                    <h4>Domain of Interest &amp; Speaking Language</h4>
                    <p>Select your specialized track and your preferred language to communicate.</p>
                  </div>
                </div>

                <div className="form-grid">
                  {/* Domain Interested */}
                  <div className={`form-field span-full ${errors.domainInterested ? 'has-error' : ''}`}>
                    <label htmlFor="domainInterested">
                      Interested Domain <span className="req">*</span>
                    </label>
                    <div className="input-wrapper select-wrapper domain-select">
                      <select
                        id="domainInterested"
                        name="domainInterested"
                        value={formData.domainInterested}
                        onChange={handleInputChange}
                      >
                        <option value="">-- Choose Your Track / Domain --</option>
                        {DOMAINS.map((domain) => (
                          <option key={domain.value} value={domain.value}>
                            {domain.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    {errors.domainInterested && <span className="error-text">{errors.domainInterested}</span>}
                  </div>

                  {/* If Other Domain is selected */}
                  {formData.domainInterested === 'other' && (
                    <div className={`form-field span-full ${errors.otherDomain ? 'has-error' : ''} slide-down`}>
                      <div className="other-domain-box">
                        <label htmlFor="otherDomain">
                          Please Specify Your Domain / Specialized Technology <span className="req">*</span>
                        </label>
                        <div className="input-wrapper">
                          <input
                            type="text"
                            id="otherDomain"
                            name="otherDomain"
                            placeholder="e.g. Clinical Psychology, Child Psychology, Industrial Psychology..."
                            value={formData.otherDomain}
                            onChange={handleInputChange}
                            autoFocus
                          />
                        </div>
                        {errors.otherDomain && <span className="error-text">{errors.otherDomain}</span>}
                      </div>
                    </div>
                  )}

                  {/* Preferred Language to Speak */}
                  <div className={`form-field span-full ${errors.preferredLanguage ? 'has-error' : ''}`}>
                    <label htmlFor="preferredLanguage">
                      Preferred Language to Speak <span className="req">*</span>
                    </label>
                    <div className="speaking-lang-pills">
                      {PREFERRED_SPEAKING_LANGUAGES.map((lang, idx) => (
                        <label
                          key={idx}
                          className={`lang-radio-pill ${formData.preferredLanguage === lang ? 'active' : ''}`}
                        >
                          <input
                            type="radio"
                            name="preferredLanguage"
                            value={lang}
                            checked={formData.preferredLanguage === lang}
                            onChange={handleInputChange}
                          />
                          <span>{lang}</span>
                        </label>
                      ))}
                    </div>

                    {formData.preferredLanguage === 'Other' && (
                      <div className="input-wrapper slide-down" style={{ marginTop: '10px' }}>
                        <input
                          type="text"
                          name="otherLanguage"
                          placeholder="e.g. English / Marathi, English / Gujarati..."
                          value={formData.otherLanguage}
                          onChange={handleInputChange}
                          autoFocus
                        />
                      </div>
                    )}
                    {errors.otherLanguage && <span className="error-text">{errors.otherLanguage}</span>}
                  </div>
                </div>
              </div>

              {/* Submit Area */}
              <div className="form-submit-area">
                <div className="privacy-badge">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect width="18" height="11" x="3" y="11" rx="2" ry="2"></rect>
                    <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                  </svg>
                  <span>100% Privacy Guaranteed &bull; Data securely logged to official database</span>
                </div>

                <button
                  type="submit"
                  className={`btn-submit ${isSubmitting ? 'btn-loading' : ''}`}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <span className="spinner"></span>
                      Submitting Your Details...
                    </>
                  ) : (
                    <>
                      <span>Submit Details</span>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="5" y1="12" x2="19" y2="12"></line>
                        <polyline points="12 5 19 12 12 19"></polyline>
                      </svg>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Our Partners Section */}
        <section className="partners-section">
          <div className="partners-header">
            <span className="partners-badge">Placement &amp; Industry Network</span>
            <h3 className="partners-title">Our Partners</h3>
            <p className="partners-subtitle">
              Our students get trained and connected with opportunities across top technology and business leaders.
            </p>
          </div>

          <div className="partners-grid">
            {PARTNERS.map((partner, idx) => (
              <div key={idx} className={`partner-card partner-${partner.id}`} title={partner.name}>
                <img
                  src={partner.logo}
                  alt={`${partner.name} logo`}
                  className={`partner-logo logo-${partner.id}`}
                  loading="lazy"
                />
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="footer">
        <div className="footer-container">
          <div className="footer-brand">
            <img src="/logo.png" alt="INNOKNOWVEX" className="footer-logo" />
            <div>
              <h5>INNOKNOWVEX</h5>
              <p>Learn Today. Lead Tomorrow. &bull; Learn &bull; Build &bull; Innovate &bull; Grow</p>
            </div>
          </div>
          <div className="footer-links">
            <span>📍 Bangalore, India</span>
            <span>&bull;</span>
            <a href="https://www.innoknowvex.in" target="_blank" rel="noopener noreferrer" className="footer-url">
              🌐 www.innoknowvex.in
            </a>
          </div>
          <div className="footer-copy">
            &copy; {new Date().getFullYear()} INNOKNOWVEX. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
