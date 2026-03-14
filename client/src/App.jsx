import React, { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';

const API_BASE = import.meta.env.VITE_API_URL || 'https://english-buddy-ygur.onrender.com/api';

const topics_list = ['Verbs', 'Nouns', 'Pronouns', 'Tenses', 'Adjectives', 'Adverbs', 'Prepositions', 'Articles'];

export default function App() {
  const [topic, setTopic] = useState('');
  const [customTopic, setCustomTopic] = useState('');
  const [allTopics, setAllTopics] = useState(topics_list);
  const [mode, setMode] = useState('select'); // select, learn, test, result
  const [loading, setLoading] = useState(false);
  const [learnContent, setLearnContent] = useState('');
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState(null); // { isCorrect, explanation }
  const [userAnswer, setUserAnswer] = useState('');
  const [answered, setAnswered] = useState(false);

  // Handle Learn
  const startLearning = async (selectedTopic) => {
    setLoading(true);
    setMode('learn');
    try {
      const res = await fetch(`${API_BASE}/learn`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: selectedTopic || topic })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.details || 'Failed to load content');
      setLearnContent(data.content);
    } catch (err) {
      setLearnContent(`⚠️ Error: ${err.message}\n\nPlease check your API key in the server/.env file.`);
    } finally {
      setLoading(false);
    }
  };

  // Handle Test
  const startTest = async (selectedTopic) => {
    setLoading(true);
    setMode('test');
    setScore(0);
    setCurrentIndex(0);
    setFeedback(null);
    setAnswered(false);
    try {
      const res = await fetch(`${API_BASE}/test`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: selectedTopic || topic })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.details || 'Failed to load test');
      setQuestions(data.questions);
    } catch (err) {
      alert(`Error: ${err.message}`);
      setMode('select');
    } finally {
      setLoading(false);
    }
  };

  const handleAnswer = (answer) => {
    if (answered) return;
    const current = questions[currentIndex];
    const isCorrect = answer.toLowerCase().trim() === current.correct_answer.toLowerCase().trim();
    
    if (isCorrect) setScore(s => s + 1);
    
    setFeedback({ isCorrect, explanation: current.explanation });
    setAnswered(true);
  };

  const nextQuestion = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(c => c + 1);
      setFeedback(null);
      setAnswered(false);
      setUserAnswer('');
    } else {
      setMode('result');
    }
  };

  const addCustomTopic = () => {
    if (customTopic.trim() && !allTopics.includes(customTopic)) {
      setAllTopics([...allTopics, customTopic]);
      setTopic(customTopic);
      setCustomTopic('');
    }
  };

  const getLevel = () => {
    const percentage = (score / questions.length) * 100;
    if (percentage < 50) return { name: 'Beginner', class: 'level-beginner' };
    if (percentage < 80) return { name: 'Intermediate', class: 'level-intermediate' };
    return { name: 'Advanced', class: 'level-advanced' };
  };

  const reset = () => {
    setMode('select');
    setTopic('');
    setLearnContent('');
    setQuestions([]);
  };

  return (
    <div className="container">
      <h1>English Buddy 🌟</h1>
      <p className="subtitle">Let's make learning fun and easy!</p>

      {mode === 'select' && (
        <div className="view-select">
          <div className="custom-topic-box">
            <input 
              type="text" 
              placeholder="Type a new topic..." 
              value={customTopic}
              onChange={(e) => setCustomTopic(e.target.value)}
            />
            <button className="add-btn" onClick={addCustomTopic}>Add Topic</button>
          </div>

          <div className="topics-grid">
            {allTopics.map(t => (
              <button 
                key={t} 
                className={`topic-btn ${topic === t ? 'active' : ''}`}
                onClick={() => setTopic(t)}
              >
                {t}
              </button>
            ))}
          </div>

          {topic && (
            <div className="action-buttons">
              <button className="btn-large btn-learn" onClick={() => startLearning()}>📖 Learn</button>
              <button className="btn-large btn-test" onClick={() => startTest()}>📝 Take Test</button>
            </div>
          )}
        </div>
      )}

      {loading && <div className="loading-spinner"></div>}

      {!loading && mode === 'learn' && (
        <div className="view-learn">
          <div className="learn-content">
             <ReactMarkdown>{learnContent}</ReactMarkdown>
          </div>
          <button className="back-btn" onClick={reset}>← Go Back</button>
        </div>
      )}

      {!loading && mode === 'test' && questions.length > 0 && (
        <div className="view-test">
          <div className="progress-bar">
            <div 
              className="progress-fill" 
              style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
            ></div>
          </div>

          <div className="question-card">
            <h3>Question {currentIndex + 1} of {questions.length}</h3>
            <p style={{ fontSize: '1.2rem', margin: '1rem 0' }}>{questions[currentIndex].question}</p>

            {questions[currentIndex].type === 'mcq' ? (
              <div className="options-list">
                {questions[currentIndex].options.map(opt => (
                  <button 
                    key={opt}
                    disabled={answered}
                    className={`option-btn ${
                      answered && opt === questions[currentIndex].correct_answer ? 'correct' : 
                      answered && opt === userAnswer && opt !== questions[currentIndex].correct_answer ? 'incorrect' : ''
                    }`}
                    onClick={() => {
                      setUserAnswer(opt);
                      handleAnswer(opt);
                    }}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            ) : (
              <div>
                <input 
                  type="text" 
                  className="fitb-input"
                  placeholder="Type your answer here..."
                  value={userAnswer}
                  onChange={(e) => setUserAnswer(e.target.value)}
                  disabled={answered}
                  onKeyPress={(e) => e.key === 'Enter' && handleAnswer(userAnswer)}
                />
                {!answered && (
                  <button 
                    className="next-btn" 
                    style={{ marginTop: '1rem' }}
                    onClick={() => handleAnswer(userAnswer)}
                  >
                    Check Answer
                  </button>
                )}
              </div>
            )}

            {feedback && (
              <div className={`feedback ${feedback.isCorrect ? 'correct' : 'incorrect'}`}>
                <strong>{feedback.isCorrect ? '✨ Correct!' : '❌ Oops!'}</strong>
                <p>{feedback.explanation}</p>
              </div>
            )}

            {answered && (
              <button className="next-btn" onClick={nextQuestion}>
                {currentIndex === questions.length - 1 ? 'Finish Test' : 'Next Question →'}
              </button>
            )}
          </div>
        </div>
      )}

      {mode === 'result' && (
        <div className="view-result">
          <h2>Test Completed!</h2>
          <div className="score-circle" style={{ borderColor: getLevel().name === 'Beginner' ? '#ef4444' : getLevel().name === 'Intermediate' ? '#f59e0b' : '#10b981' }}>
            <h2>{score}/{questions.length}</h2>
            <span>Score</span>
          </div>
          <div className={`level-badge ${getLevel().class}`}>
            Your Level: {getLevel().name}
          </div>
          <p style={{ marginTop: '1.5rem', color: 'var(--text-light)' }}>
            Keep practicing to become an English pro!
          </p>
          <button className="back-btn" style={{ background: 'var(--primary)', color: 'white', border: 'none' }} onClick={reset}>Try Another Topic</button>
        </div>
      )}
    </div>
  );
}
