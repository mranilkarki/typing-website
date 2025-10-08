import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';

// --- Configuration with Difficulty Levels ---
const WORD_LISTS = {
  EASY: ['sun', 'cat', 'run', 'go', 'us', 'the', 'is', 'for', 'you', 'it', 'was', 'day', 'and', 'but', 'can'],
  MEDIUM: ['writing', 'pace', 'drafting', 'respond', 'read', 'play', 'actor', 'notebook', 'task', 'condition', 'settings'],
ADVANCED: ['composition', 'author', 'pattern', 'element', 'purpose', 'language', 'dialogue', 'unfolding', 'revising', 'structure', 'meaning'],
};

const LEVEL_SETTINGS = {
  EASY: { speed: 2, spawnInterval: 3500 },
  MEDIUM: { speed: 3, spawnInterval: 2500 },
  ADVANCED: { speed: 4, spawnInterval: 1800 },
};

const GAME_SPEED_MS = 50; 
const METRIC_AREA_WIDTH_PERCENT = 15; // 30% of the screen width for metrics
const METRIC_AREA_HEIGHT_PX = 170;    // 150px from the top for metrics

// --- Utilities ---
const getRandomWord = (level) => {
  const words = WORD_LISTS[level];
  return words[Math.floor(Math.random() * words.length)];
};

// Function to format seconds into MM:SS
const formatTime = (totalSeconds) => {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
};

// --- FallingWord Component (with Highlighting) ---
const FallingWord = React.memo(({ text, yPos, xPos, typedText }) => {
  const style = {
    position: 'absolute',
    top: `${yPos}px`,
    left: `${xPos}px`,
    fontSize: '32px',
    fontWeight: 'bold',
    zIndex: 10,
    transition: `top ${GAME_SPEED_MS / 1000}s linear`,
    whiteSpace: 'nowrap',
    textShadow: '1px 1px 2px #fff',
  };

  const letters = text.split('').map((char, index) => {
    let color = '#777'; 

    if (index < typedText.length) {
      if (char === typedText[index]) {
        color = '#28a745'; // Green for correct
      } else {
        color = '#dc3545'; // Red for incorrect
      }
    }

    return (
      <span key={index} style={{ color }}>
        {char}
      </span>
    );
  });

  return (
    <div style={style}>
      {letters}
    </div>
  );
});

// --- Main Game Component ---
const EducationalTypingGame = () => {
  // State
  const [level, setLevel] = useState('EASY');
  const [fallingWords, setFallingWords] = useState([]);
  const [typedText, setTypedText] = useState('');
  const [score, setScore] = useState(0);
  const [missedCount, setMissedCount] = useState(0);
  const [seconds, setSeconds] = useState(0); // ⭐️ New state for the timer
  const [isGameActive, setIsGameActive] = useState(false);
  
  // Refs
  const gameContainerRef = useRef(null);
  const inputRef = useRef(null);
  const containerHeightRef = useRef(0);

  // Focus and Height Effect
  useEffect(() => {
    if (gameContainerRef.current) {
        containerHeightRef.current = gameContainerRef.current.clientHeight;
    }
    if (isGameActive && inputRef.current) {
        inputRef.current.focus();
    }
  }, [isGameActive]); 

  // --- Game Loop: Moving Words Down and Tracking Missed ---
  useEffect(() => {
    if (!isGameActive) return; 

    const WORD_FALL_SPEED = LEVEL_SETTINGS[level].speed;

    const moveInterval = setInterval(() => {
      setFallingWords(prevWords => {
        const containerHeight = containerHeightRef.current || window.innerHeight;

        const newWords = prevWords
          .map(word => ({
            ...word,
            yPos: word.yPos + WORD_FALL_SPEED, 
          }));
        
        const wordsThatMissed = newWords.filter(word => word.yPos >= (containerHeight - 50));
        
        if (wordsThatMissed.length > 0) {
            setMissedCount(prevMissed => prevMissed + wordsThatMissed.length);
        }

        return newWords.filter(word => word.yPos < (containerHeight - 50)); 
      });
    }, GAME_SPEED_MS);

    return () => clearInterval(moveInterval);
  }, [isGameActive, level]); 

  // --- Timer Effect (Runs every second) ---
  useEffect(() => {
    if (!isGameActive) return;

    const timerInterval = setInterval(() => {
        setSeconds(prevSeconds => prevSeconds + 1);
    }, 1000);

    return () => clearInterval(timerInterval);
  }, [isGameActive]);


  // --- Spawning Words ---
  useEffect(() => {
    if (!isGameActive) return; 

    const SPAWN_INTERVAL = LEVEL_SETTINGS[level].spawnInterval;

    const spawnInterval = setInterval(() => {
      const screenWidth = window.innerWidth;
      const exclusionZoneStart = screenWidth * (1 - METRIC_AREA_WIDTH_PERCENT / 100);
      
      // Calculate a random X position that avoids the metric display area
      let randomX = Math.random() * (screenWidth * 0.8) + (screenWidth * 0.1); 
      
      // If the word spawns too close to the top-right metric area, push it left
      if (randomX > exclusionZoneStart - 100) { // -100px buffer
         randomX = Math.random() * exclusionZoneStart * 0.7 + (screenWidth * 0.05);
      }
      
      const newWord = {
        id: Date.now() + Math.random(), 
        text: getRandomWord(level),
        yPos: -30, 
        xPos: randomX, 
      };

      setFallingWords(prevWords => [...prevWords, newWord]);
    }, SPAWN_INTERVAL);

    return () => clearInterval(spawnInterval);
  }, [isGameActive, level]); 

  // --- Input and Scoring Logic ---
  const handleInputChange = (event) => {
    const text = event.target.value.toLowerCase(); 

    const matchedWord = fallingWords.find(word => word.text === text);

    if (matchedWord) {
      setScore(prevScore => prevScore + 1);
      setFallingWords(prevWords => 
        prevWords.filter(word => word.id !== matchedWord.id)
      );
      setTypedText(''); 
    } else {
      setTypedText(text);
    }
  };

  // --- Level Selection Handler ---
  const handleLevelSelect = (newLevel) => {
    setLevel(newLevel);
    setScore(0); 
    setMissedCount(0);
    setSeconds(0); // Reset timer
    setFallingWords([]); 
    setTypedText(''); 
    setIsGameActive(true); 
  };


  // --- Render ---
  
  if (!isGameActive) {
    return (
        // Level Selection Screen
        <div style={{
            height: '100vh', 
            display: 'flex', 
            flexDirection: 'column', 
            justifyContent: 'center', 
            alignItems: 'center', 
            backgroundColor: '#f8f9fa',
            fontFamily: 'Roboto, sans-serif'
        }}>
            <h1 style={{color: '#007bff', fontSize: '3em', marginBottom: '40px'}}>
                Choose Your Typing Level to Begin With! 
            </h1>
            <div style={{display: 'flex', gap: '25px'}}>
                {Object.keys(WORD_LISTS).map(key => (
                    <button
                        key={key}
                        onClick={() => handleLevelSelect(key)}
                        style={{
                            padding: '20px 40px',
                            fontSize: '24px',
                            fontWeight: 'bold',
                            cursor: 'pointer',
                            borderRadius: '10px',
                            border: `3px solid ${key === 'EASY' ? '#28a745' : key === 'MEDIUM' ? '#ffc107' : '#dc3545'}`,
                            backgroundColor: '#fff',
                            color: '#333',
                            boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
                            transition: 'all 0.3s'
                        }}
                    >
                        {key.charAt(0) + key.slice(1).toLowerCase()}
                    </button>
                ))}
            </div>
        </div>
    );
  }

  // Game Active Screen
  return (
    <div 
      ref={gameContainerRef}
      style={{
        position: 'relative', 
        height: '100vh', 
        width: '100vw',
        overflow: 'hidden',
        backgroundColor: '#f8f9fa', 
        color: '#333',
        fontFamily: 'Roboto, sans-serif',
      }}
    >
      

      <div 
          style={{ 
              position: 'absolute', 
              top: '20px', 
              right: '20px',
              width: `${METRIC_AREA_WIDTH_PERCENT}%`,
              fontSize: '18px', 
              fontWeight: '600', 
              zIndex: 30, 
              textAlign: 'right',
              lineHeight: '1.6',
              padding: '20px',
              backgroundColor: 'rgba(255, 255, 255, 0.95)',
              borderRadius: '12px',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
              border: '1px solid rgba(0, 0, 0, 0.06)',
          }}
      >
        <div style={{ color: '#1a1a1a', fontSize: '32px', marginBottom: '12px', fontWeight: '700' }}>
            {formatTime(seconds)} ⏱️
        </div>
        <div style={{ color: '#4a4a4a', marginBottom: '6px' }}>
            Level: <span style={{ fontWeight: '700' }}>{level}</span>
        </div>
        <div style={{ color: '#4a4a4a', marginBottom: '6px' }}>
            Score: <span style={{ fontWeight: '700', color: '#2d7a4f' }}>{score}</span>
        </div>
        <div style={{ color: '#4a4a4a', marginBottom: '18px' }}>
            Missed: <span style={{ fontWeight: '700', color: '#c74545' }}>{missedCount}</span>
        </div>
        
        {/* Navigation Menu */}
        <div style={{ 
            borderTop: '1px solid rgba(0, 0, 0, 0.1)', 
            paddingTop: '18px',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px'
        }}>
          <Link to="/" style={{ textDecoration: 'none' }}>
          <button
            onClick={() => setIsGameActive(false)}
            style={{
              padding: '10px 16px',
              width: '100%',
              fontSize: '15px',
              fontWeight: '600',
              cursor: 'pointer',
              borderRadius: '8px',
              border: '1px solid rgba(0, 0, 0, 0.12)',
              backgroundColor: '#fff',
              color: '#1a1a1a',
              transition: 'all 0.2s',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
            }}
            onMouseOver={(e) => {
              e.target.style.backgroundColor = '#f5f5f5';
              e.target.style.transform = 'translateY(-1px)';
            }}
            onMouseOut={(e) => {
              e.target.style.backgroundColor = '#fff';
              e.target.style.transform = 'translateY(0)';
            }}
          >
            Back to Home
          </button>
        </Link>
          {/* <button
            onClick={() => window.open('/blogs', '_blank')}
            style={{
              padding: '10px 16px',
              fontSize: '15px',
              fontWeight: '600',
              cursor: 'pointer',
              borderRadius: '8px',
              border: '1px solid rgba(0, 0, 0, 0.12)',
              backgroundColor: '#fff',
              color: '#1a1a1a',
              transition: 'all 0.2s',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
            }}
            onMouseOver={(e) => {
              e.target.style.backgroundColor = '#f5f5f5';
              e.target.style.transform = 'translateY(-1px)';
            }}
            onMouseOut={(e) => {
              e.target.style.backgroundColor = '#fff';
              e.target.style.transform = 'translateY(0)';
            }}
          >
            📝 Blogs
          </button> */}
        </div>
      </div>

      {/* Render all falling words */}
      {fallingWords.map(word => (
        <FallingWord 
          key={word.id} 
          text={word.text} 
          yPos={word.yPos} 
          xPos={word.xPos} 
          typedText={typedText} 
        />
      ))}
      
      {/* Input Area */}
      <div style={{
          position: 'fixed',
          bottom: 0,
          width: '100%',
          padding: '25px',
          textAlign: 'center',
          backgroundColor: '#fff',
          borderTop: '5px solid #007bff', 
          boxShadow: '0 -5px 15px rgba(0, 0, 0, 0.1)',
          zIndex: 20,
      }}>
        <input
          ref={inputRef}
          type="text"
          value={typedText}
          onChange={handleInputChange}
          placeholder={`Typing on ${level} level...`}
          autoFocus
          style={{
            padding: '18px',
            fontSize: '28px',
            width: '60%',
            borderRadius: '10px',
            border: '3px solid #ced4da',
            textAlign: 'center',
            outline: 'none',
            backgroundColor: '#fff',
            color: '#333',
            boxShadow: '0 2px 5px rgba(0, 0, 0, 0.1)',
          }}
        />
      </div>
    </div>
  );
};

export default EducationalTypingGame;