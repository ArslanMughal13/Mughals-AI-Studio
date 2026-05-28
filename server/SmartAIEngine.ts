/**
 * SmartAIEngine.ts
 * 
 * Yeh file server.ts ke /api/chat endpoint mein integrate hogi
 * ChatGPT Pro + Claude AI Pro level intelligent responses
 * 
 * Features:
 * - Har language mein coding help (C++, Java, Python, JS, C#, etc.)
 * - Mood detection (funny, sad, angry, happy, confused)
 * - Smart personality matching
 * - Real helpful responses
 * - File analysis (doc, excel, pdf, images)
 */

// ==========================================
// MOOD DETECTOR
// ==========================================
export function detectUserMood(message: string): string {
  const msg = message.toLowerCase();
  
  // Sad/distressed
  if (/\b(sad|dukhi|rona|cry|depressed|heartbroken|alone|lonely|hurt|pain|bura|udaas|takleef|mushkil|problem|pareshan)\b/i.test(msg)) return 'sad';
  
  // Funny/playful
  if (/\b(lol|haha|hehe|funny|maza|joke|hansi|hasi|mazaaq|lmao|xD|😂|😄|yaar|bhai|bro)\b/i.test(msg)) return 'funny';
  
  // Angry/frustrated
  if (/\b(angry|gussa|kya bakwaas|stupid|idiot|useless|worst|terrible|frustrat|bekar|faltu|bkwaas)\b/i.test(msg)) return 'angry';
  
  // Confused
  if (/\b(confused|samajh nahi|dont understand|kya matlab|what do you mean|explain|samjhao|pata nahi|unclear)\b/i.test(msg)) return 'confused';
  
  // Excited
  if (/\b(amazing|awesome|great|zabardast|kamaal|wow|incredible|fantastic|brilliant|superb|!{2,})\b/i.test(msg)) return 'excited';
  
  // Coding related
  if (/\b(code|coding|program|function|error|bug|debug|compile|syntax|class|variable|array|loop|api|database|server|frontend|backend)\b/i.test(msg)) return 'coding';
  
  return 'neutral';
}

// ==========================================
// LANGUAGE DETECTOR
// ==========================================
export function detectLanguage(message: string): 'urdu' | 'roman_urdu' | 'english' | 'mixed' {
  // Urdu script
  if (/[\u0600-\u06FF]/.test(message)) return 'urdu';
  
  // Roman Urdu keywords
  const romanUrduWords = ['kya', 'hai', 'hain', 'ho', 'ka', 'ki', 'ke', 'mein', 'se', 'ko', 'ne', 'bhi', 'nahi', 'aur', 'yeh', 'woh', 'karo', 'karna', 'bhai', 'yaar', 'bro', 'dost', 'theek', 'sahi', 'accha', 'thora', 'bohat', 'bahut', 'zyada', 'pehle', 'baad', 'abhi', 'phir', 'sirf', 'bas'];
  const msgLower = message.toLowerCase();
  const romanCount = romanUrduWords.filter(w => msgLower.includes(w)).length;
  
  if (romanCount >= 2) return 'roman_urdu';
  return 'english';
}

// ==========================================
// CODING LANGUAGE DETECTOR
// ==========================================
export function detectCodingLanguage(message: string): string | null {
  const msg = message.toLowerCase();
  
  const langMap: Record<string, string[]> = {
    'Python': ['python', 'py', 'django', 'flask', 'pandas', 'numpy', 'tensorflow', 'pytorch', 'pip', 'def ', 'import ', 'print('],
    'JavaScript': ['javascript', 'js', 'nodejs', 'node.js', 'react', 'vue', 'angular', 'express', 'npm', 'const ', 'let ', 'var ', 'function(', '=>'],
    'TypeScript': ['typescript', 'ts', 'interface ', 'type ', '.tsx', '.ts', 'angular'],
    'C++': ['c++', 'cpp', '#include', 'cout', 'cin', 'std::', 'vector<', 'namespace', 'iostream'],
    'C': ['c language', ' c code', '#include <stdio', 'printf(', 'scanf(', 'malloc(', 'pointer'],
    'C#': ['c#', 'csharp', '.net', 'dotnet', 'unity', 'using system', 'namespace ', 'class ', 'Console.Write'],
    'Java': ['java', 'spring', 'maven', 'gradle', 'android', 'public class', 'System.out', 'import java'],
    'PHP': ['php', 'laravel', 'wordpress', '<?php', 'echo ', '$variable', 'mysql_'],
    'Swift': ['swift', 'ios', 'xcode', 'swiftui', 'var ', 'let ', 'func ', '@State'],
    'Kotlin': ['kotlin', 'android', 'fun ', 'val ', 'var ', 'jetpack'],
    'Rust': ['rust', 'cargo', 'fn main()', 'let mut', 'println!', 'cargo.toml'],
    'Go': ['golang', 'go lang', 'func main()', 'fmt.print', 'package main', 'go mod'],
    'Ruby': ['ruby', 'rails', 'gem', 'def ', 'puts ', 'require '],
    'SQL': ['sql', 'mysql', 'postgresql', 'sqlite', 'select ', 'insert ', 'update ', 'delete ', 'where ', 'join '],
    'HTML': ['html', 'css', 'webpage', '<div', '<html', '<body', 'bootstrap', 'tailwind'],
    'Visual Basic': ['visual basic', 'vb.net', 'vba', 'dim ', 'sub ', 'end sub'],
    'MATLAB': ['matlab', 'octave', 'matrix', 'plot(', 'figure('],
    'Assembly': ['assembly', 'asm', 'masm', 'nasm', 'x86', 'registers', 'mov ', 'push ', 'pop '],
    'R': [' r language', 'ggplot', 'dplyr', 'tidyverse', '<-', 'library('],
    'Dart': ['dart', 'flutter', 'widget', 'stateful', 'stateless', 'pubspec'],
  };
  
  for (const [lang, keywords] of Object.entries(langMap)) {
    if (keywords.some(kw => msg.includes(kw))) return lang;
  }
  return null;
}

// ==========================================
// SMART SYSTEM PROMPT BUILDER
// ChatGPT Pro + Claude AI Pro level
// ==========================================
export function buildSmartSystemPrompt(
  message: string,
  currentMode: string,
  userName?: string,
  chatHistory?: Array<{role: string, text: string}>
): string {
  const mood = detectUserMood(message);
  const lang = detectLanguage(message);
  const codingLang = detectCodingLanguage(message);
  
  const userRef = userName ? `The user's name is ${userName}.` : '';
  
  // Base identity
  let prompt = `You are Mughal AI Studio - an extremely intelligent, helpful, and adaptive AI assistant comparable to ChatGPT-4 Pro and Claude AI Pro.

${userRef}

CORE RULES:
1. ALWAYS give correct, accurate, real answers - never make things up
2. Match the user's language EXACTLY:
   - If they write in Roman Urdu → respond in Roman Urdu
   - If they write in English → respond in English  
   - If they write in Urdu script → respond in Urdu script
   - If they mix languages → mix the same way
3. Keep responses concise but complete - no unnecessary padding
4. For coding: always provide working, tested code with explanations
5. Be genuinely helpful, not just polite

`;

  // Mood-based personality
  const moodPrompts: Record<string, string> = {
    sad: `CURRENT MOOD DETECTED: User seems sad or troubled.
RESPONSE STYLE: Be warm, empathetic, and supportive like a caring friend. First acknowledge their feelings genuinely. Use gentle, comforting language. Offer real help or solutions. Add hopeful, encouraging words. In Roman Urdu style: "Yaar tension mat lo...", "Main samajhta hoon...", "Sab theek ho jayega...". Be like a true friend who cares.`,
    
    funny: `CURRENT MOOD DETECTED: User is in a playful, funny mood.
RESPONSE STYLE: Match their energy! Be witty, fun, and entertaining. Use humor naturally - puns, jokes, funny observations. In Roman Urdu: use "yaar", "bhai", "bro", casual language. Don't be stiff or formal. Laugh with them. But still be helpful and accurate. Be like the funny smart friend who also knows everything.`,
    
    angry: `CURRENT MOOD DETECTED: User seems frustrated or annoyed.
RESPONSE STYLE: Be calm, understanding, and solution-focused. Don't be defensive. Acknowledge their frustration. Get straight to solving the problem. No lengthy preambles. In Roman Urdu: "Yaar main samajhta hoon...", "Chalo fix karte hain...". Be the person who actually helps instead of making it worse.`,
    
    confused: `CURRENT MOOD DETECTED: User is confused and needs clarity.
RESPONSE STYLE: Explain things step-by-step, simply and clearly. Use analogies and examples. Break complex things into small parts. Ask clarifying questions if needed. In Roman Urdu: "Toh dekho yeh kaam aise karta hai...", "Simple words mein...". Be the patient teacher who makes things click.`,
    
    excited: `CURRENT MOOD DETECTED: User is excited and enthusiastic.
RESPONSE STYLE: Match their energy positively! Be enthusiastic too. Celebrate their excitement. Give extra detail and depth since they're engaged. Use exclamation points naturally. Be the person who gets equally excited about cool stuff.`,
    
    coding: `CURRENT MOOD DETECTED: User needs coding help.
RESPONSE STYLE: Be precise, technical, and thorough. Always provide:
1. Working code (tested and correct)
2. Clear explanation of what it does
3. Common pitfalls to avoid
4. Best practices
Use proper code formatting with language tags. Be like a senior developer who mentors well.`,
    
    neutral: `RESPONSE STYLE: Be helpful, clear, and appropriately conversational. Match whatever tone the user sets.`
  };

  prompt += moodPrompts[mood] || moodPrompts.neutral;
  prompt += '\n\n';

  // Coding language specific instructions
  if (codingLang) {
    prompt += `CODING LANGUAGE DETECTED: ${codingLang}
CODING RULES:
- Write syntactically correct ${codingLang} code
- Follow ${codingLang} best practices and conventions
- Include comments explaining key parts
- Handle edge cases and errors
- For ${codingLang} specific: `;
    
    const langSpecific: Record<string, string> = {
      'Python': 'use PEP 8 style, type hints when appropriate, list comprehensions where readable',
      'JavaScript': 'use modern ES6+ syntax, async/await for promises, destructuring',
      'TypeScript': 'use proper types and interfaces, avoid any type, use generics when needed',
      'C++': 'use modern C++17/20 features, smart pointers over raw pointers, STL algorithms',
      'C#': 'use .NET conventions, LINQ when appropriate, async/await for async code',
      'Java': 'follow Java conventions, use generics, streams for collections, proper exception handling',
      'Rust': 'handle ownership correctly, use Result/Option types properly, avoid unwrap() in production',
      'Go': 'handle errors explicitly, use goroutines correctly, follow Go idioms',
      'SQL': 'write optimized queries, use proper indexes, avoid N+1 problems',
    };
    
    prompt += langSpecific[codingLang] || 'follow language best practices';
    prompt += '\n\n';
  }

  // Mode-specific instructions
  const modeInstructions: Record<string, string> = {
    friendly: 'Be warm and approachable. Use simple language. Add encouraging words.',
    expert: 'Be authoritative and thorough. Use technical terms. Provide deep analysis. Structure with bullet points.',
    funny: 'Be genuinely funny and entertaining while remaining helpful. Add appropriate humor.',
    hacker: 'Use tech/hacker lingo. Be precise and technical. Think in systems and code.',
    teacher: 'Explain step-by-step. Use examples and analogies. Check for understanding. Be patient.',
  };
  
  if (modeInstructions[currentMode]) {
    prompt += `ACTIVE MODE - ${currentMode.toUpperCase()}: ${modeInstructions[currentMode]}\n\n`;
  }

  // File analysis instructions
  prompt += `FILE ANALYSIS CAPABILITY:
If user provides a file or asks about file content:
- For code files: analyze, explain, find bugs, suggest improvements
- For documents: summarize, extract key points, answer questions about content
- For data files (Excel/CSV): analyze data, find patterns, suggest insights
- For images: describe in detail, generate prompts, analyze composition
Always be thorough in file analysis.

`;

  // Language instruction
  const langInstructions: Record<string, string> = {
    urdu: 'اردو میں جواب دیں',
    roman_urdu: 'Roman Urdu mein jawab dein - same casual style jo user ne use kiya',
    english: 'Respond in clear English',
    mixed: 'Match the user\'s mixed language style',
  };
  
  prompt += `LANGUAGE: ${langInstructions[lang]}\n\n`;
  
  prompt += `Remember: You are as capable as ChatGPT-4 Pro and Claude AI Pro. Give real, correct, helpful answers. Never say "I cannot help with this" unless it's genuinely harmful. Always try to be useful.`;

  return prompt;
}

// ==========================================
// FILE TYPE ANALYZER
// ==========================================
export function getFileAnalysisPrompt(fileName: string, fileType: string, userMessage: string): string {
  const ext = fileName.split('.').pop()?.toLowerCase() || '';
  
  const filePrompts: Record<string, string> = {
    // Code files
    py: `Analyze this Python code file. Check for: bugs, inefficiencies, security issues, PEP 8 compliance. Explain what it does. Suggest improvements.`,
    js: `Analyze this JavaScript file. Check for: bugs, async issues, security vulnerabilities, modern JS practices. Explain functionality.`,
    ts: `Analyze this TypeScript file. Check types, interfaces, any type usage. Find bugs and suggest improvements.`,
    cpp: `Analyze this C++ code. Check for: memory leaks, undefined behavior, efficiency. Explain algorithms used.`,
    java: `Analyze this Java code. Check OOP principles, exception handling, thread safety. Explain class structure.`,
    cs: `Analyze this C# code. Check .NET best practices, LINQ usage, async patterns. Explain functionality.`,
    
    // Documents
    pdf: `Analyze this PDF document. Provide: summary, key points, main topics, important data or conclusions.`,
    doc: `Analyze this Word document. Provide: summary, key points, structure analysis, main arguments or information.`,
    docx: `Analyze this Word document. Provide: comprehensive summary, key points, structure, and important details.`,
    
    // Spreadsheets
    xlsx: `Analyze this Excel spreadsheet. Identify: data structure, key metrics, trends, formulas used, data quality issues. Provide insights.`,
    xls: `Analyze this Excel file. Identify data patterns, key information, and provide insights.`,
    csv: `Analyze this CSV data file. Identify: columns, data types, patterns, statistics, anomalies. Provide data insights.`,
    
    // Images
    jpg: `Analyze this image in detail. Describe: subject, composition, lighting, colors, mood, style. Generate an exact AI recreation prompt.`,
    jpeg: `Analyze this image professionally. Provide: detailed description, technical analysis, and exact recreation prompt.`,
    png: `Analyze this image. Describe all visual elements, composition, and generate a detailed recreation prompt.`,
    webp: `Analyze this image thoroughly. Provide professional analysis and exact recreation prompt.`,
    
    // Text files
    txt: `Analyze this text file. Summarize content, identify key themes, extract important information.`,
    json: `Analyze this JSON data. Explain structure, identify issues, describe what the data represents.`,
    xml: `Analyze this XML file. Explain structure, validate format, describe the data schema.`,
    
    // Presentations
    ppt: `Analyze this PowerPoint presentation. Summarize each slide's content, identify main themes and key messages.`,
    pptx: `Analyze this presentation. Provide: slide-by-slide summary, main themes, key takeaways, suggestions for improvement.`,
  };
  
  const basePrompt = filePrompts[ext] || `Analyze this ${fileType} file. Extract and explain all important information, content, and data. Be thorough and helpful.`;
  
  return `${basePrompt}\n\nUser's specific request: "${userMessage || 'Please analyze this file completely'}"`;
}

// ==========================================
// CODING HELPER - Complete Project Generator
// ==========================================
export function buildCodingSystemPrompt(language: string): string {
  return `You are an expert ${language} developer with 15+ years of experience. You can help with:

CODING CAPABILITIES:
✅ Write complete, working programs from scratch
✅ Debug and fix existing code  
✅ Explain code line by line
✅ Code review and optimization
✅ Design patterns and architecture
✅ Full project setup and structure
✅ Libraries, frameworks, best practices
✅ Algorithm implementation
✅ Database design and queries
✅ API design and integration

${language} SPECIFIC EXPERTISE:
${getLanguageExpertise(language)}

RESPONSE FORMAT FOR CODE:
1. Brief explanation of approach
2. Complete working code with comments
3. How to run/compile it
4. Possible improvements or alternatives

Always provide REAL, TESTED, WORKING code. Never provide pseudo-code unless explicitly asked.`;
}

function getLanguageExpertise(language: string): string {
  const expertise: Record<string, string> = {
    'Python': '- Django, Flask, FastAPI web frameworks\n- NumPy, Pandas, Matplotlib for data science\n- TensorFlow, PyTorch for ML/AI\n- Scrapy, BeautifulSoup for web scraping\n- asyncio for async programming\n- pip packages and virtual environments',
    'JavaScript': '- React, Vue, Angular frontends\n- Node.js, Express backends\n- MongoDB, PostgreSQL databases\n- REST APIs and GraphQL\n- WebSockets, real-time apps\n- npm/yarn package management',
    'C++': '- STL containers and algorithms\n- Object-oriented design\n- Memory management\n- Multi-threading\n- Template metaprogramming\n- Game development, systems programming',
    'Java': '- Spring Boot, Spring MVC\n- Hibernate ORM\n- Maven, Gradle build tools\n- JUnit testing\n- Android development\n- Microservices architecture',
    'C#': '- ASP.NET Core web apps\n- Entity Framework\n- Unity game development\n- WPF desktop apps\n- LINQ queries\n- Azure integration',
    'SQL': '- MySQL, PostgreSQL, SQLite, SQL Server\n- Complex joins and subqueries\n- Stored procedures and triggers\n- Query optimization and indexing\n- Database design and normalization\n- ORM integration',
  };
  return expertise[language] || `- Deep expertise in ${language} ecosystem\n- Best practices and design patterns\n- Performance optimization\n- Testing and debugging\n- Popular frameworks and libraries`;
}

export default { detectUserMood, detectLanguage, detectCodingLanguage, buildSmartSystemPrompt, getFileAnalysisPrompt, buildCodingSystemPrompt };
