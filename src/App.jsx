import { useRef, useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';

// --- Structured Lesson Data ---
const LESSONS_DATA = [
    // English Lessons
    { 
        title: "Lesson 1: Home Row (ASDF JKL;)", 
        lang: 'en', 
        type: 'char', 
        texts: [
            "a s d f j k l ; a s d f j k l ; f d s a ; l k j j k l ; f d s a",
            "f f j j d d k k s s l l a a ; ; f d s a j k l ;",
            "a s d f a s d f j k l ; j k l ; f j d k s l a ;",
            "d s a f k l ; j s d f a j k l ; d f a s l k j ;",
            "f a s d ; l k j a d f j k l s ; a f d s j ; l k"
        ]
    },
    { 
        title: "Lesson 2: Home Row Words", 
        lang: 'en', 
        type: 'word', 
        texts: [
            "as fad ask lad fall flask has lass dad salad jazz lash ads half dash",
            "sad fall lass asks flask sal dad lads half lass fad jazz",
            "add lash dash salad flask jazz half fall sad lad dad asks",
            "ask dad half jazz lass lad salad fad flask fall lash dash",
            "flask salad jazz half lash fall dad sad asks fad lass lad"
        ]
    },
    { 
        title: "Lesson 3: E and I Keys", 
        lang: 'en', 
        type: 'char', 
        texts: [
            "e i e i f e d i k l j i s a d e i d a s l k j i f d s a e i",
            "i e i e d e f i l k j i a s d e i d s a k l j i f d a s e i",
            "e d i f e i d k l j i a s f e i d s a l k j i d f s a e i",
            "i f e d i e k j l i s a d f e i a d s l k j i f d s a e i",
            "e i f d e i l k j i a s d e i d s a k l j i f d s a e i"
        ]
    },
    { 
        title: "Lesson 4: T and R Keys", 
        lang: 'en', 
        type: 'char', 
        texts: [
            "t r t r t f r j e t i r a s d f j k l ; t r e i a s d f j k l ;",
            "r t r t f r j t e i t r s a d f k j l ; r t i e a s d f j k l ;",
            "t f r j t r e t i r a s d f j k l ; t r e i s a d f j k l ;",
            "r j t f r t i e t r s a d f k j l ; r t e i a s d f j k l ;",
            "t r f j t r e t i r a s d f j k l ; t r i e s a d f j k l ;"
        ]
    },
    { 
        title: "Lesson 5: Full Paragraph", 
        lang: 'en', 
        type: 'paragraph', 
        texts: [
            "The quick brown fox jumps over the lazy dog. A true test of speed and accuracy comes from typing full sentences.",
            "Practice makes perfect when you type every day. Focus on accuracy first and speed will follow naturally.",
            "Good typing skills help you work faster and more efficiently. Keep your fingers on the home row keys.",
            "Touch typing is a valuable skill in the modern world. Learn to type without looking at the keyboard.",
            "The best way to improve is through consistent practice. Set aside time each day to work on your skills."
        ]
    },
    
    // Nepali Lessons
    { 
        title: "अभ्यास १: आधार रेखा (अ क र ि)", 
        lang: 'ne', 
        type: 'char', 
        texts: [
            "क म ल र त न अ ि े ो क म ल र त न अ ि े ो म क अ ि र त ल न",
            "र त न म क ल अ ि े ो र त न म क ल अ ि े ो",
            "क र म त न ल अ ि े ो म क र त ल न अ ि े ो",
            "त न म र क ल अ ि े ो र म क त न ल अ ि े ो",
            "न म क ल र त अ ि े ो क म ल र न त अ ि े ो"
        ]
    },
    { 
        title: "अभ्यास २: स्वर र व्यञ्जन", 
        lang: 'ne', 
        type: 'char', 
        texts: [
            "न म क ल अ र त इ न म क ल अ र त इ ल अ क इ म र त न",
            "म न र त क ल इ अ म न र त क ल इ अ क र म त न ल",
            "र त म न क ल अ इ त न म र क ल अ इ ल क म त न र",
            "क म न र त ल इ अ न म क र त ल इ अ म क र त ल न",
            "त न क म ल र अ इ म न र त क ल अ इ क म त न ल र"
        ]
    },
    { 
        title: "अभ्यास ३: सरल शब्द", 
        lang: 'ne', 
        type: 'word', 
        texts: [
            "कमल मन तल तर रमाईलो नाम सरल समय",
            "नाम मन कमल रमाईलो तर सरल समय तल",
            "समय तल मन कमल नाम सरल तर रमाईलो",
            "रमाईलो सरल समय मन तल कमल नाम तर",
            "तर नाम रमाईलो कमल मन समय सरल तल"
        ]
    },
    { 
        title: "अभ्यास ४: अनुच्छेद", 
        lang: 'ne', 
        type: 'paragraph', 
        texts: [
            "नेपाल एक सुन्दर हिमालयन देश हो। यो संसारकै सबैभन्दा अग्लो हिमाल सगरमाथाको घर हो। शिक्षा मानव जीवनको सबैभन्दा महत्वपूर्ण भाग हो।",
            "नेपाल प्राकृतिक सुन्दरताले भरिपूर्ण छ। यहाँका पहाड र नदीहरू अत्यन्त रमणीय छन्।",
            "शिक्षाले मानिसलाई ज्ञान र सीप प्रदान गर्छ। यसले जीवनमा सफलता प्राप्त गर्न मद्दत गर्छ।",
            "मेहनत र लगनशीलताले नै सफलता प्राप्त गर्न सकिन्छ। निरन्तर अभ्यास गर्नु आवश्यक छ।",
            "नेपालको संस्कृति र परम्परा धेरै समृद्ध छ। यसलाई जोगाउनु हाम्रो कर्तव्य हो।"
        ]
    },
];

// --- Keyboard Layout ---
const KEYBOARD_LAYOUT = [
    ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p', '[', ']', '\\',],
    ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';', "'", 'Enter'],
    ['z', 'x', 'c', 'v', 'b', 'n', 'm', ',', '.', '/', 'Shift'],
    ['Space']
];

const FINGER_MAP = { 
    'q': 'pinky-l', 'a': 'pinky-l', 'z': 'pinky-l', 
    'w': 'ring-l', 's': 'ring-l', 'x': 'ring-l',
    'e': 'middle-l', 'd': 'middle-l', 'c': 'middle-l',
    'r': 'index-l', 't': 'index-l', 'f': 'index-l', 'g': 'index-l', 'v': 'index-l', 'b': 'index-l',
    'y': 'index-r', 'u': 'index-r', 'h': 'index-r', 'j': 'index-r', 'n': 'index-r', 'm': 'index-r',
    'i': 'middle-r', 'k': 'middle-r', ',': 'middle-r',
    'o': 'ring-r', 'l': 'ring-r', '.': 'ring-r',
    'p': 'pinky-r', ';': 'pinky-r', '/': 'pinky-r', "'": 'pinky-r', 
    ' ': 'space',
};

const FINGER_COLOR_CLASSES = {
    'index-l': 'bg-green-400', 'middle-l': 'bg-yellow-400', 'ring-l': 'bg-blue-400', 'pinky-l': 'bg-orange-400',
    'index-r': 'bg-red-400', 'middle-r': 'bg-orange-400', 'ring-r': 'bg-pink-400', 'pinky-r': 'bg-purple-400',
    'space': 'bg-gray-400', 'default': 'bg-gray-200',
};

function getFingerColor(key) {
    const char = key?.toLowerCase();
    const finger = FINGER_MAP[char] || 'default';
    return FINGER_COLOR_CLASSES[finger];
}

// --- Keyboard Component (Functional and complete) ---
const KeyboardVisual = ({ nextKey, language }) => {
    // Return a message for non-English lessons since the finger map only supports QWERTY
    if (language !== 'en') return (
        <div className="mt-4 p-4 text-center bg-gradient-to-r from-green-50 to-blue-50 rounded-lg border-2 border-green-200 shadow-md">
            <h3 className="text-lg font-bold text-green-800 mb-2">🇳🇵 Nepali Typing</h3>
            <p className="text-gray-700 leading-relaxed">
                Devanagari keyboard layouts vary by system. Focus on the characters displayed above and use your installed Nepali keyboard layout for practice.
            </p>
        </div>
    );

    const highlightKey = nextKey === ' ' ? 'Space' : nextKey;

    return (
        <div className="p-4 bg-gray-100 rounded-xl shadow-inner mt-1">
            <h3 className="text-md font-semibold mb-1 text-gray-700">⌨️ Finger Guide</h3>
            <div className="space-y-1">
                {KEYBOARD_LAYOUT.map((row, rowIndex) => (
                    <div key={rowIndex} className="flex justify-center space-x-1">
                        {row.map((key) => {
                            const char = key.length === 1 ? key : key.split(' ')[0];
                            const isNextKey = highlightKey?.toLowerCase() === char.toLowerCase();
                            const fingerClass = getFingerColor(char);
                            
                            let sizeClass = 'w-10 h-10 text-sm'; // Adjusted size for better visibility
                            if (key === 'Space') sizeClass = 'flex-grow h-10 text-sm';
                            else if (key.includes('Shift')) sizeClass = 'w-20 h-10 text-sm';
                            else if (key.includes('Enter')) sizeClass = 'w-16 h-10 text-sm';
                            
                            const highlightClass = isNextKey ? 'ring-4 ring-offset-2 ring-yellow-500 transform scale-105 shadow-xl' : '';

                            return (
                                <div
                                    key={key}
                                    className={`${sizeClass} ${fingerClass} ${highlightClass} flex items-center justify-center rounded-md font-bold text-white transition-all duration-100 ease-out shadow-md`}
                                >
                                    {key === 'Space' ? 'SPACE' : char.toUpperCase()}
                                </div>
                            );
                        })}
                    </div>
                ))}
            </div>
        </div>
    );
};

// --- Main App Component ---
function App() {
    const inputRef = useRef(null);
    const [userInput, setuserInput] = useState('');
    const [language, setLanguage] = useState('en');
    const [currentLesson, setCurrentLesson] = useState(null);
    const [currentText, setcurrentText] = useState('');
    const [currentIndex, setCurrentIndex] = useState(0);
    const [errors, setErrors] = useState(0);
    const [startTime, setStartTime] = useState(null);
    const [timer, setTimer] = useState(0); 
    const [grossWPM, setGrossWPM] = useState(0);
    const [netWPM, setNetWPM] = useState(0);
    const [accuracy, setAccuracy] = useState(100);
    const [completed, setCompleted] = useState(false);
    const [activeSection, setActiveSection] = useState('practice');

    // Utility function to get the next lesson in the current language cycle
    const getNextLesson = useCallback((lesson) => {
        const currentLang = lesson.lang;
        const sameLangLessons = LESSONS_DATA.filter(l => l.lang === currentLang);
        const currentIdx = sameLangLessons.findIndex(l => l.title === lesson.title);
        // Cycle back to the first lesson if it's the last one
        return sameLangLessons[(currentIdx + 1) % sameLangLessons.length];
    }, []);

    const resetTest = useCallback((lesson) => {
        if (!lesson || !lesson.texts || lesson.texts.length === 0) {
            console.error('Invalid lesson data:', lesson);
            return;
        }
        
        const randomText = lesson.texts[Math.floor(Math.random() * lesson.texts.length)];
        setcurrentText(randomText);
        setCurrentLesson(lesson);
        setuserInput('');
        setCurrentIndex(0);
        setErrors(0);
        setGrossWPM(0);
        setNetWPM(0);
        setAccuracy(100);
        setStartTime(null);
        setTimer(0);
        setCompleted(false);
        setLanguage(lesson.lang);
        setTimeout(() => inputRef.current?.focus(), 0);
    }, []);

    // Load initial lesson on mount
    useEffect(() => {
        const defaultLesson = LESSONS_DATA[0];
        if (defaultLesson) {
            resetTest(defaultLesson);
        }
    }, [resetTest]);

    // Timer and WPM calculation logic
    useEffect(() => {
        let interval = null;
        if (startTime && !completed) {
            interval = setInterval(() => {
                const elapsedSeconds = Math.floor((Date.now() - startTime) / 1000);
                setTimer(elapsedSeconds);

                const minutes = elapsedSeconds / 60;
                if (minutes > 0) {
                    const totalChars = currentIndex;
                    const correctChars = totalChars - errors;
                    
                    // WPM = (Total Characters / 5) / Time in Minutes
                    setGrossWPM(Math.round((totalChars / 5) / minutes));
                    // Net WPM = ((Total Characters - Errors) / 5) / Time in Minutes
                    setNetWPM(Math.round((correctChars / 5) / minutes));
                }
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [startTime, currentIndex, errors, completed]);

    const handleInputChange = (e) => {
        if (completed) return;

        const value = e.target.value;
        const newIndex = value.length;
        
        // Prevent backspacing past an error to enforce accuracy focus (Optional, but common in tutors)
        // If the new input is one character shorter than the current index, it's a backspace
        if (newIndex < currentIndex) {
            // Allow backspace ONLY if the previous character was correctly typed
            const isCorrectBeforeBackspace = userInput[newIndex] === currentText[newIndex];
            if (isCorrectBeforeBackspace) {
                // If correct, allow the backspace and update state
                setuserInput(value);
                setCurrentIndex(newIndex);
            } else {
                // If incorrect, ignore the backspace, forcing correction
                e.preventDefault(); 
                return;
            }
        } else {
            // Typing a new character
            setuserInput(value);
            setCurrentIndex(newIndex);
        }

        if (!startTime && newIndex > 0) {
            setStartTime(Date.now());
        }

        // Error and Accuracy calculation (re-run on every change)
        let errorCount = 0;
        for (let i = 0; i < value.length; i++) {
            // Note: If the text is longer than the reference text (not possible with `maxlength` but good practice)
            if (value[i] !== currentText[i]) {
                errorCount++;
            }
        }
        setErrors(errorCount);

        const totalTyped = value.length;
        const correctChars = totalTyped - errorCount;
        const newAccuracy = totalTyped > 0 ? (correctChars / totalTyped) * 100 : 100;
        setAccuracy(Math.round(newAccuracy));

        // Check for completion
        if (newIndex === currentText.length) {
            setCompleted(true);
            
            // Final WPM calculation
            const finalMinutes = timer / 60 || 1; 
            setGrossWPM(Math.round((currentText.length / 5) / finalMinutes));
            setNetWPM(Math.round((correctChars / 5) / finalMinutes));
            
            // ************ KEY CHANGE FOR AUTO-ADVANCE ************
            // Automatically reset the test with the *next* lesson text after a short delay
            setTimeout(() => {
                if (currentLesson) {
                    const nextLesson = getNextLesson(currentLesson);
                    // Pass the next lesson object to resetTest
                    resetTest(nextLesson);
                }
            }, 1500); // 1.5 second delay to show the results before moving on
        }
    };

    const handleLessonSelect = (lesson) => {
        // This ensures a full lesson change, not just a text change
        resetTest(lesson);
    };

    const renderText = () => {
        return currentText.split('').map((char, index) => {
            let className = 'text-gray-600';

            if (index < currentIndex) {
                if (userInput[index] === char) {
                    className = "text-green-600 font-semibold";
                } else {
                    // Added a distinct error style: red text on a light red background
                    className = "text-white bg-red-500 rounded-sm font-bold"; 
                }
            } else if (index === currentIndex) {
                // Current character cursor: dark text on a prominent yellow background
                className = "text-gray-900 bg-yellow-400 border-b-4 border-yellow-600 rounded-sm animate-pulse";
            } else if (index > currentIndex) {
                className = "text-gray-400";
            }

            // Apply different spacing based on the character type for visual clarity
            return (
                <span 
                    key={index} 
                    className={`${className} inline-block transition-all duration-100 ease-out 
                                ${char === ' ' ? 'w-4' : ''}`} // Set width for space to make cursor visible
                    style={{ minWidth: char === ' ' ? '1rem' : 'auto' }}
                >
                    {char === ' ' ? ' ' : char}
                </span>
            );
        });
    };

    if (!currentLesson) {
        return <div className="min-h-screen bg-gradient-to-br from-orange-50 to-purple-100 flex items-center justify-center">
            <div className="text-xl">Loading...</div>
        </div>;
    }

    const nextKeyChar = currentText[currentIndex];
    const englishLessons = LESSONS_DATA.filter(l => l.lang === 'en');
    const nepaliLessons = LESSONS_DATA.filter(l => l.lang === 'ne');

    return (
        <div className="min-h-screen bg-gradient-to-br from-orange-50 to-purple-100">
            {/* Navigation Menu */}
            <nav className="bg-white shadow-md border-b border-gray-200">
                <div className="max-w-7xl mx-auto px-4">
                    <div className="flex items-center justify-between h-16">
                        <div className="flex items-center space-x-2">
                           
                            <h1 className="text-xl font-bold text-gray-800">Shikshya Guru</h1>
                        </div>
                        <div className="flex space-x-1">
                            <button
                                onClick={() => setActiveSection('practice')}
                                className={`px-4 py-2 rounded-lg font-medium transition-all ${
                                    activeSection === 'practice' 
                                    ? 'bg-orange-500 text-white shadow-md' 
                                    : 'text-gray-600 hover:bg-gray-100'
                                }`}
                            >
                                 Practice
                            </button>
                            <button
                                onClick={() => setActiveSection('games')}
                                className={`px-4 py-2 bg-cyan-100 rounded-lg font-medium transition-all ${
                                    activeSection === 'games' 
                                    ? 'bg-orange-500 text-white shadow-md' 
                                    : 'text-gray-600 hover:bg-gray-100'
                                }`}
                            >
                                 Games
                            </button>
                            {/* <button

                                className={`px-4 py-2 rounded-lg font-medium transition-all ${
                                    activeSection === 'blogs' 
                                    ? 'bg-orange-500 text-white shadow-md' 
                                    : 'text-gray-600 hover:bg-gray-100'
                                }`}
                            >
                                📝 Blog
                            </button> */}
                        </div>
                    </div>
                </div>
            </nav>

            {/* Main Content */}
            <div className="p-2 sm:p-4">
                {activeSection === 'practice' && (
                    <div className="max-w-6xl mx-auto flex flex-col md:flex-row gap-4">
                        {/* Left Column: Lessons Sidebar */}
                        <div className="w-full md:w-1/4 p-4 bg-white rounded-xl shadow-lg border border-gray-200 h-full">
                            <h2 className='text-xl font-bold text-gray-800 mb-3'>Lessons</h2>
                            <div className='space-y-2 max-h-[80vh] overflow-y-auto pr-2'>
                                <h3 className='text-md font-semibold text-orange-600 border-b pb-1'>🇺🇸 English</h3>
                                {englishLessons.map((lesson, index) => (
                                    <button 
                                        key={index}
                                        onClick={() => handleLessonSelect(lesson)}
                                        className={`w-full text-left p-2 rounded-lg transition-colors text-sm ${currentLesson.title === lesson.title ? 'bg-orange-100 text-orange-800 font-bold border-l-4 border-orange-500' : 'bg-gray-50 hover:bg-gray-100 text-gray-700'}`}
                                    >
                                        {lesson.title}
                                    </button>
                                ))}
                                <h3 className='text-md font-semibold text-green-600 border-b pb-1 pt-3'>🇳🇵 Nepali</h3>
                                {nepaliLessons.map((lesson, index) => (
                                    <button 
                                        key={index}
                                        onClick={() => handleLessonSelect(lesson)}
                                        className={`w-full text-left p-2 rounded-lg transition-colors text-sm ${currentLesson.title === lesson.title ? 'bg-green-100 text-green-800 font-bold border-l-4 border-green-500' : 'bg-gray-50 hover:bg-gray-100 text-gray-700'}`}
                                    >
                                        {lesson.title}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Right Column: Typing Interface */}
                        <div className="w-full md:w-3/4">
                            {/* Header */}
                            <div className="bg-white rounded-xl shadow-md p-3 mb-1">
                                <div className="flex justify-between items-center">
                                    <div>
                                        <p className="text-xs text-gray-500 uppercase font-medium">Current Lesson</p>
                                        <h2 className='text-md font-bold text-gray-800'>{currentLesson.title}</h2>
                                    </div>
                                </div>
                            </div>

                            {/* Stats Dashboard */}
                            <div className="grid grid-cols-5 gap-2 mb-2 text-center">
                                <div className="p-2 bg-white rounded-lg shadow-sm border-b-2 border-orange-400">
                                    <h3 className='text-xs uppercase font-medium text-gray-500'>Time</h3>
                                    <span className='text-xl font-bold text-gray-800'>{timer}s</span>
                                </div>
                                <div className="p-2 bg-white rounded-lg shadow-sm border-b-2 border-green-400">
                                    <h3 className='text-xs uppercase font-medium text-gray-500'>Gross WPM</h3>
                                    <span className='text-xl font-bold text-gray-800'>{grossWPM}</span>
                                </div>
                                <div className="p-2 bg-white rounded-lg shadow-sm border-b-2 border-blue-400">
                                    <h3 className='text-xs uppercase font-medium text-gray-500'>Net WPM</h3>
                                    <span className='text-xl font-bold text-blue-600'>{netWPM}</span>
                                </div>
                                <div className="p-2 bg-white rounded-lg shadow-sm border-b-2 border-red-400">
                                    <h3 className='text-xs uppercase font-medium text-gray-500'>Errors</h3>
                                    <span className='text-xl font-bold text-red-600'>{errors}</span>
                                </div>
                                <div className="p-2 bg-white rounded-lg shadow-sm border-b-2 border-pink-400">
                                    <h3 className='text-xs uppercase font-medium text-gray-500'>Accuracy</h3>
                                    <span className='text-xl font-bold text-pink-600'>{accuracy}%</span>
                                </div>
                            </div>

                            {/* Text Display Area */}
                            <div className='bg-white rounded-lg p-3 shadow-md border border-gray-200 mb-3'>
                                <div className={`text-2xl leading-relaxed h-20 overflow-hidden ${language === 'ne' ? 'font-nepali' : 'font-mono'}`}>
                                    {renderText()}
                                </div>
                            </div>
                            
                            {/* Typing Area */}
                            <div className='mb-1'>
                                <textarea
                                    className={`w-full p-2 text-2xl border-2 ${completed ? 'border-green-500' : 'border-gray-300'} rounded-lg focus:border-orange-500 focus:outline-none resize-none shadow-inner ${language === 'ne' ? 'font-nepali' : 'font-mono'}`}
                                    ref={inputRef}
                                    value={userInput}
                                    rows={2} 
                                    autoFocus
                                    onChange={handleInputChange}
                                    placeholder={completed ? "Loading next lesson..." : "Start typing here..."}
                                    disabled={completed}
                                    // Add max length to prevent errors if user keeps typing after text ends
                                    maxLength={currentText.length} 
                                ></textarea>
                            </div>

                            {/* Controls */}
                            <div className="flex gap-2 justify-end mb-1">
                                <button
                                    onClick={() => resetTest(currentLesson)}
                                    className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors text-sm font-semibold shadow-md"
                                >
                                    <span>🔁 Reset Lesson</span>
                                </button>
                                <button
                                    onClick={() => {
                                        if (currentLesson) {
                                            const nextLesson = getNextLesson(currentLesson);
                                            handleLessonSelect(nextLesson);
                                        }
                                    }}
                                    className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-700 transition-colors text-sm font-semibold shadow-md"
                                >
                                    <span>➡️ Next Lesson</span>
                                </button>
                            </div>

                            {/* Keyboard Visual */}
                            <KeyboardVisual nextKey={nextKeyChar} language={language} />

                            {completed && (
                                <div className="mt-4 p-4 bg-gradient-to-r from-green-50 to-blue-50 text-gray-800 rounded-lg text-center font-semibold border-2 border-green-300 shadow-xl">
                                    <span className="text-3xl font-extrabold text-green-800">✅ Lesson Complete!</span>
                                    <div className="mt-3 text-lg space-x-4">
                                        <span className="text-green-700">Gross WPM: <strong className='text-2xl'>{grossWPM}</strong></span> | 
                                        <span className="text-blue-700"> Net WPM: <strong className='text-2xl'>{netWPM}</strong></span> | 
                                        <span className="text-pink-700"> Accuracy: <strong className='text-2xl'>{accuracy}%</strong></span>
                                    </div>
                                    <p className="text-sm text-gray-600 mt-3">New lesson loading automatically...</p>
                                </div>
                            )}
                        </div>
                    </div>
                )}
                
                
                {/* Placeholder sections for Games and Blogs */}
                {activeSection === 'games' && (
                    <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-lg p-8 text-center">
                        <h2 className="text-3xl font-bold text-gray-800 mb-4">Typing Games</h2>
                        <p className="text-gray-600 text-lg mb-6">Fun typing games coming soon! Practice your skills in exciting challenges.</p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="p-6 bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg border-2 border-blue-200">
                                <h3 className="text-xl font-bold text-black-800 mb-2">Falling Keyword</h3>
                                <p className="text-gray-600">Hit the words before it hits down!</p>
                                <Link to="/games/falling-keyword"><button className="mt-4 px-4 py-2 bg-green-400 text-white rounded-lg ">Start Game</button></Link>
                            </div>
                            <div className="p-6 bg-gradient-to-br from-green-50 to-green-100 rounded-lg border-2 border-green-200">
                                <h3 className="text-xl font-bold text-green-800 mb-2"> Word Shooter</h3>
                                <p className="text-gray-600">Type to destroy targets!</p>
                                <button className="mt-4 px-4 py-2 bg-gray-400 text-white rounded-lg cursor-not-allowed">Coming Soon</button>
                            </div>
                        </div>
                    </div>
                )}
                
            </div>
        </div>
    );
}

export default App;