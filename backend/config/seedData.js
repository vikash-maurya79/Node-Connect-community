export function getInitialSeedPosts() {
  const now = Date.now();
  const day = 86400000;

  return [
    {
      _id: 'seed_post_tcs_1',
      authorId: 'seed_user_rahul',
      authorName: 'Rahul Sharma',
      authorRole: 'interviewee',
      title: 'My TCS Technical Interview Experience',
      description:
        'Shared my complete experience covering JavaScript fundamentals, DBMS normalization, and live coding questions asked during the TCS Digital panel round.',
      companyName: 'TCS',
      interviewExperience:
        'The interview lasted 45 minutes with two panelists. We began with a quick walkthrough of my final-year MERN project, followed by questions on closures, promises, and event loops in JavaScript. Next, the panel asked SQL queries using INNER JOIN and GROUP BY, plus how indexing speeds up reads. They concluded with a brief coding task to reverse words in a sentence without using built-in reverse methods.',
      questions: [
        'Explain the difference between var, let, and const with hoisting examples.',
        'What is the difference between Authentication and Authorization in Express.js?',
        'Write an SQL query to find the second highest salary from an Employee table.',
        'How does the JavaScript Event Loop handle microtasks vs macrotasks?',
      ],
      difficulty: 'Medium',
      technology: 'JavaScript / DBMS',
      likes: ['seed_user_priya', 'seed_user_aman', 'seed_user_sneha'],
      createdAt: new Date(now - 2 * day).toISOString(),
    },
    {
      _id: 'seed_post_infosys_2',
      authorId: 'seed_user_priya',
      authorName: 'Priya Singh',
      authorRole: 'interviewee',
      title: 'Infosys Interview Questions for Freshers',
      description:
        'Focused questions related to OOP principles, SQL transactions, REST API design, and structured problem-solving asked in the Specialist Programmer track.',
      companyName: 'Infosys',
      interviewExperience:
        'My Infosys round was calm and conversational. The interviewer emphasized clarity of thought over memorizing syntax. We discussed polymorphism vs abstraction with real examples, ACID properties in relational databases, and why REST uses stateless HTTP methods. I was also asked to explain how I debugged a production-like API timeout in my college project.',
      questions: [
        'Explain the four pillars of OOP with practical software examples.',
        'What are ACID properties and how do they apply to banking transactions?',
        'What is the difference between PUT and PATCH in REST APIs?',
        'How would you detect a cycle in a singly linked list?',
      ],
      difficulty: 'Easy',
      technology: 'OOP / SQL',
      likes: ['seed_user_rahul', 'seed_user_rohit'],
      createdAt: new Date(now - 4 * day).toISOString(),
    },
    {
      _id: 'seed_post_wipro_3',
      authorId: 'seed_user_aman',
      authorName: 'Aman Verma',
      authorRole: 'interviewee',
      title: 'Interview Experience at Wipro',
      description:
        'Walkthrough of both technical and HR interview rounds at Wipro, including Node.js async flows, MongoDB schema choices, and situational HR questions.',
      companyName: 'Wipro',
      interviewExperience:
        'Wipro conducted a combined technical and HR discussion over video. The technical interviewer asked about differences between MongoDB and SQL, middleware execution order in Express, and error handling with async/await. The HR segment focused on relocation flexibility, working in agile teams, and handling tight sprint deadlines.',
      questions: [
        'When would you choose MongoDB over a relational database like MySQL?',
        'Explain the MVC architecture and how Express routes map to controllers.',
        'How do you avoid callback hell using Promises and async/await?',
        'Describe a team conflict during a project and how you resolved it.',
      ],
      difficulty: 'Easy',
      technology: 'Node.js / MongoDB',
      likes: ['seed_user_anjali', 'seed_user_arjun'],
      createdAt: new Date(now - 6 * day).toISOString(),
    },
    {
      _id: 'seed_post_hcl_4',
      authorId: 'seed_user_rohit',
      authorName: 'Rohit Kumar',
      authorRole: 'interviewer',
      title: 'What I Look For When Interviewing React Candidates at HCL',
      description:
        'Practical guidance from the interviewer side on state management, hook dependencies, rendering performance, and clean component composition.',
      companyName: 'HCL',
      interviewExperience:
        'Across 60+ technical interviews, the strongest freshers and mid-level developers are those who reason clearly about React data flow instead of jumping straight into heavy libraries. Focus on explaining why keys matter in lists, how useEffect cleanup prevents memory leaks, and how to lift state cleanly between sibling components.',
      questions: [
        'Why should array indices generally be avoided as React keys?',
        'What happens when a dependency is omitted from useEffect?',
        'How does Context API compare to prop drilling for authentication state?',
        'Explain debouncing and how you would build a search input with it.',
      ],
      difficulty: 'Medium',
      technology: 'React.js',
      likes: ['seed_user_rahul', 'seed_user_priya', 'seed_user_neha', 'seed_user_aman'],
      createdAt: new Date(now - 8 * day).toISOString(),
    },
    {
      _id: 'seed_post_accenture_5',
      authorId: 'seed_user_sneha',
      authorName: 'Sneha Mishra',
      authorRole: 'interviewee',
      title: 'Accenture Full-Stack Technical Round Breakdown',
      description:
        'System basics, JWT security practices, CORS debugging, and a live debugging challenge during Accenture Advanced ASE hiring.',
      companyName: 'Accenture',
      interviewExperience:
        'The interviewer shared a small Express + React flow and asked me to spot authentication edge cases. We talked through password hashing with bcrypt, role-based middleware, HTTP status codes (401 vs 403), and WebSocket reconnection handling. Being honest when I did not know a specific cloud config actually worked in my favor.',
      questions: [
        'Explain the difference between HTTP 401 Unauthorized and 403 Forbidden.',
        'Why must passwords be salted and hashed with bcrypt instead of encrypted?',
        'How does JWT verification work on protected backend routes?',
        'What causes CORS errors and how do you configure them safely?',
      ],
      difficulty: 'Hard',
      technology: 'Full-Stack / Security',
      likes: ['seed_user_arjun', 'seed_user_rohit', 'seed_user_priya'],
      createdAt: new Date(now - 10 * day).toISOString(),
    },
    {
      _id: 'seed_post_cognizant_6',
      authorId: 'seed_user_neha',
      authorName: 'Neha Yadav',
      authorRole: 'interviewee',
      title: 'Cognizant GenC Next Java & SQL Preparation Notes',
      description:
        'Key differences between Java and JavaScript, collections framework internals, and query optimization topics asked in my interview.',
      companyName: 'Cognizant',
      interviewExperience:
        'Panelists compared Java static typing with JavaScript dynamic typing right from the start. I explained HashMap collision handling, checked vs unchecked exceptions, and normalization up to 3NF. Practicing speaking my solution aloud beforehand made a huge difference in confidence.',
      questions: [
        'What is the difference between Java and JavaScript in execution and typing?',
        'Explain HashMap internal working in Java 8+.',
        'What is database normalization and when would you denormalize?',
        'Write a program to check whether two strings are anagrams.',
      ],
      difficulty: 'Medium',
      technology: 'Java / SQL',
      likes: ['seed_user_rahul', 'seed_user_anjali'],
      createdAt: new Date(now - 13 * day).toISOString(),
    },
  ];
}

export function getInitialSeedComments() {
  const now = Date.now();
  const hour = 3600000;

  return [
    {
      _id: 'seed_comment_1',
      postId: 'seed_post_tcs_1',
      authorId: 'seed_user_anjali',
      authorName: 'Anjali Gupta',
      authorRole: 'interviewee',
      content: 'Thank you Rahul! The SQL second highest salary and microtask questions came up in my mock round too.',
      createdAt: new Date(now - 30 * hour).toISOString(),
    },
    {
      _id: 'seed_comment_2',
      postId: 'seed_post_tcs_1',
      authorId: 'seed_user_rohit',
      authorName: 'Rohit Kumar',
      authorRole: 'interviewer',
      content: 'Solid write-up. Candidates who trace event loop output step by step always stand out in panels.',
      createdAt: new Date(now - 18 * hour).toISOString(),
    },
    {
      _id: 'seed_comment_3',
      postId: 'seed_post_hcl_4',
      authorId: 'seed_user_arjun',
      authorName: 'Arjun Patel',
      authorRole: 'interviewee',
      content: 'Hearing the interviewer perspective is really helpful. I will revise useEffect cleanup patterns before my interview.',
      createdAt: new Date(now - 48 * hour).toISOString(),
    },
  ];
}
