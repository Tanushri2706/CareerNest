import React, { useState, useEffect } from 'react';

const ChatPreview = () => {
  const messages = [
    "Finding jobs for React developers...",
    "Matching opportunities with your profile...",
    "Tracking applications in real time...",
    "Helping you build your future with confidence..."
  ];

  const [currentMessageIndex, setCurrentMessageIndex] = useState(0);
  const [displayedText, setDisplayedText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    let timer;
    const fullText = messages[currentMessageIndex];
    
    if (isDeleting) {
      timer = setTimeout(() => {
        setDisplayedText(prev => prev.slice(0, -1));
      }, 25);
    } else {
      timer = setTimeout(() => {
        setDisplayedText(fullText.slice(0, displayedText.length + 1));
      }, 60);
    }

    if (!isDeleting && displayedText === fullText) {
      timer = setTimeout(() => setIsDeleting(true), 2000);
    } else if (isDeleting && displayedText === "") {
      setIsDeleting(false);
      setCurrentMessageIndex(prev => (prev + 1) % messages.length);
    }

    return () => clearTimeout(timer);
  }, [displayedText, isDeleting, currentMessageIndex]);

  return (
    <div className="bg-light-landing py-5 py-md-6 border-bottom border-light">
      <div className="container px-4 px-md-5">
        <div className="row align-items-center gy-5">
          {/* Left Column: Heading and Animated typing */}
          <div className="col-lg-6">
            <div className="d-inline-flex align-items-center gap-2 mb-3 px-3 py-1 rounded-pill" style={{ background: '#f3e8ff', color: '#7c3aed' }}>
              <i className="bi bi-stars"></i>
              <span className="small fw-bold uppercase tracking-wider" style={{ fontSize: '0.8rem' }}>
                AI-Driven Career Insights
              </span>
            </div>
            <h2 className="display-5 fw-extrabold mb-3 text-dark-title" style={{ lineHeight: '1.25' }}>
              Discover Jobs Through <br />
              <span style={{ background: 'linear-gradient(135deg, #7c3aed 0%, #a855f7 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Conversational Intelligence</span>
            </h2>
            <p className="lead text-dark-body mb-4 fs-5" style={{ lineHeight: '1.7' }}>
              Say goodbye to traditional keyword search. Describe what you're looking for, share your skills, and let our AI matching engine pinpoint the exact role that fits your ambition.
            </p>
            
            {/* Streaming Text Box */}
            <div className="d-flex align-items-center gap-2">
              <div className="typing-box">
                <i className="bi bi-search text-purple me-1" style={{ color: '#7c3aed' }}></i>
                <span className="typing-cursor text-dark-title">{displayedText}</span>
              </div>
            </div>
          </div>

          {/* Right Column: Chatbot Conversation Card */}
          <div className="col-lg-6 d-flex justify-content-center">
            <div className="chat-preview-card">
              {/* Card Header */}
              <div className="chat-preview-header d-flex align-items-center justify-content-between">
                <div className="d-flex align-items-center gap-3">
                  <div className="position-relative">
                    <div className="d-flex align-items-center justify-content-center rounded-circle" style={{ width: '42px', height: '42px', background: 'rgba(255, 255, 255, 0.2)' }}>
                      <i className="bi bi-robot text-white fs-5"></i>
                    </div>
                    <span className="position-absolute bottom-0 end-0 bg-success border border-white rounded-circle animate-pulse" style={{ width: '10px', height: '10px' }}></span>
                  </div>
                  <div>
                    <h6 className="mb-0 fw-bold text-white">CareerNest AI</h6>
                    <span className="text-white-50" style={{ fontSize: '0.75rem' }}>Active Matching Assistant</span>
                  </div>
                </div>
                <div className="d-flex gap-2">
                  <span className="badge" style={{ background: 'rgba(255, 255, 255, 0.15)', fontSize: '0.7rem' }}>V2.4</span>
                </div>
              </div>

              {/* Card Body */}
              <div className="chat-preview-body">
                {/* Message 1: AI */}
                <div className="chat-bubble chat-bubble-ai">
                  Hello! Welcome to <strong>CareerNest</strong>. I can help you discover jobs that match your skills.
                </div>

                {/* Message 2: User */}
                <div className="chat-bubble chat-bubble-user">
                  Show me frontend developer jobs in Delhi.
                </div>

                {/* Message 3: AI */}
                <div className="chat-bubble chat-bubble-ai">
                  Searching opportunities... Found <strong>12</strong> matching frontend developer positions in Delhi.
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatPreview;
