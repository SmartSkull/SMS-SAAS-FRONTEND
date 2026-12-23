export type ExamCode = 'JAMB' | 'WAEC' | 'NECO' | 'NABTEB';

export interface ExamInfo {
  code: ExamCode;
  name: string;
  full: string;
  badgeClass: string;
  dotClass: string;
  upcoming: { label: string; date: string }[];
}

export const EXAMS: ExamInfo[] = [
  {
    code: 'JAMB',
    name: 'JAMB',
    full: 'UTME & Direct Entry',
    badgeClass: 'bg-[#dbeafe] text-[#2563eb]',
    dotClass: 'bg-[#2563eb]',
    upcoming: [
      { label: 'UTME registration window', date: 'Jan – Feb 2027 (tentative)' },
      { label: 'UTME examination', date: 'Apr 2027 (tentative)' },
    ],
  },
  {
    code: 'WAEC',
    name: 'WAEC',
    full: 'WASSCE',
    badgeClass: 'bg-emerald-100 text-emerald-700',
    dotClass: 'bg-emerald-500',
    upcoming: [
      { label: 'WASSCE for school candidates', date: 'May – Jun 2027 (tentative)' },
      { label: 'WASSCE private candidates (GCE)', date: 'Aug – Sep 2027 (tentative)' },
    ],
  },
  {
    code: 'NECO',
    name: 'NECO',
    full: 'SSCE Internal & External',
    badgeClass: 'bg-amber-100 text-amber-700',
    dotClass: 'bg-amber-500',
    upcoming: [
      { label: 'SSCE internal examination', date: 'Jul 2027 (tentative)' },
      { label: 'Registration deadline', date: 'Check NECO portal' },
    ],
  },
  {
    code: 'NABTEB',
    name: 'NABTEB',
    full: 'NBC & NTC',
    badgeClass: 'bg-violet-100 text-violet-700',
    dotClass: 'bg-violet-500',
    upcoming: [
      { label: 'May/June NBC & NTC examination', date: 'May – Jun 2027 (tentative)' },
      { label: 'Nov/Dec resit examination', date: 'Nov 2027 (tentative)' },
    ],
  },
];

export type AnnouncementType = 'Announcement' | 'Registration' | 'Timetable' | 'Results' | 'Admission';

export interface Announcement {
  slug: string;
  exam: ExamCode;
  type: AnnouncementType;
  title: string;
  summary: string;
  body: string[];
  date: string;
  sourceName: string;
  sourceUrl: string;
  verified: boolean;
  keyDates?: { label: string; date: string }[];
}

export const ANNOUNCEMENTS: Announcement[] = [
  {
    slug: 'jamb-utme-2027-registration-window',
    exam: 'JAMB',
    type: 'Registration',
    title: 'JAMB UTME 2027 registration window — what candidates should prepare',
    summary:
      'A quick checklist of documents, profile details and centre choices to have ready before the UTME registration portal opens.',
    body: [
      'The Joint Admissions and Matriculation Board (JAMB) publishes the official registration window and instructions on its portal before each UTME cycle. Candidates should wait for the verified announcement and follow only the official registration steps.',
      'Before registration opens, confirm that your name, date of birth and phone number are consistent across your NIN and your JAMB profile. Discrepancies are one of the most common reasons for delays at accredited centres.',
      'Choose your four subject combination carefully — it must match the O\'level requirements of the course and institution you intend to apply for. Use the Institution directory to check subject requirements before you make your choices.',
      'Keep your registration slip, acknowledgement slip and examination timetable safe. You will need your registration number for result checking and post-UTME screening.',
    ],
    date: '18 Dec 2026',
    sourceName: 'JAMB official portal',
    sourceUrl: 'https://www.jamb.gov.ng',
    verified: true,
    keyDates: [
      { label: 'Registration opens', date: 'Jan 2027 (tentative)' },
      { label: 'Registration closes', date: 'Feb 2027 (tentative)' },
      { label: 'Main examination', date: 'Apr 2027 (tentative)' },
    ],
  },
  {
    slug: 'waec-wassce-2027-timetable-preview',
    exam: 'WAEC',
    type: 'Timetable',
    title: 'WASSCE 2027: how to read the examination timetable',
    summary:
      'Paper 1 and Paper 2 schedules, practical windows and the rules that apply when two papers fall on the same day.',
    body: [
      'WAEC releases the WASSCE timetable ahead of each examination year on its official website. The timetable lists dates and times for Paper 1 (objective), Paper 2 (theory) and practical papers.',
      'Where two papers are scheduled for the same day, WAEC publishes guidance for how the sessions are arranged. Never rely on third-party timetable screenshots — always compare against the document on the official portal.',
      'Practical examinations (Physics, Chemistry, Biology, Agricultural Science) usually carry separate schedules. Confirm the venue and time for each practical paper well in advance.',
    ],
    date: '16 Dec 2026',
    sourceName: 'WAEC official website',
    sourceUrl: 'https://www.waecdirect.org',
    verified: true,
    keyDates: [
      { label: 'Timetable published', date: 'Usually Q1 of exam year' },
      { label: 'WASSCE begins', date: 'May 2027 (tentative)' },
    ],
  },
  {
    slug: 'neco-ssce-external-registration',
    exam: 'NECO',
    type: 'Registration',
    title: 'NECO SSCE external candidates: registration checklist',
    summary: 'Steps private candidates should follow to register for the NECO SSCE external examination.',
    body: [
      'The National Examinations Council (NECO) announces registration dates and fees on its official portal. Private (external) candidates register directly through the portal and choose an accredited examination centre.',
      'Have a valid email address and phone number ready. You will also need your passport photograph and details of the subjects you intend to sit.',
      'After registration, print your examination centre slip and confirm your subject list. Corrections usually have a deadline — check the official announcement for the exact window.',
    ],
    date: '12 Dec 2026',
    sourceName: 'NECO official portal',
    sourceUrl: 'https://www.neco.gov.ng',
    verified: true,
    keyDates: [
      { label: 'External registration', date: 'Check NECO portal' },
      { label: 'Examination', date: 'Jul 2027 (tentative)' },
    ],
  },
  {
    slug: 'jamb-cut-off-marks-explained',
    exam: 'JAMB',
    type: 'Admission',
    title: 'How JAMB cut-off marks work (and why they change yearly)',
    summary:
      'National cut-off, institution cut-off and department cut-off are three different numbers. Here is how to use them when choosing a course.',
    body: [
      'JAMB announces a national minimum cut-off at its policy meeting each year, but individual universities, polytechnics and colleges of education also set their own cut-off marks for specific programmes.',
      'Departmental cut-offs depend on the number of applicants and spaces available, so they change from year to year. Treat any cut-off you see online as a guide and confirm it on the institution\'s official website.',
      'Use the Institution profiles on Student Hub to compare published cut-off information alongside the source and the date it was verified.',
    ],
    date: '10 Dec 2026',
    sourceName: 'JAMB policy meeting',
    sourceUrl: 'https://www.jamb.gov.ng',
    verified: true,
  },
  {
    slug: 'nabteb-nbc-ntc-results-guide',
    exam: 'NABTEB',
    type: 'Results',
    title: 'NABTEB results: where to check and what you need',
    summary: 'How to check your NBC/NTC result online once NABTEB announces the release.',
    body: [
      'NABTEB announces result releases on its official website and social channels. When results are out, you can check by entering your examination number on the official result-checking page.',
      'Keep your registration number and examination number saved after registration — you will need them to check results and to obtain your certificate or statement of result.',
      'If a result is missing or appears incomplete, contact NABTEB directly through the official contact channels rather than relying on unofficial agents.',
    ],
    date: '08 Dec 2026',
    sourceName: 'NABTEB official website',
    sourceUrl: 'https://www.nabteb.gov.ng',
    verified: true,
  },
  {
    slug: 'unilag-post-utme-screening-notice',
    exam: 'JAMB',
    type: 'Admission',
    title: 'Post-UTME screening: what to expect at federal universities',
    summary: 'Typical screening formats — CBT tests, O\'level verification and document checks — and how to prepare.',
    body: [
      'Many universities screen UTME candidates with a computer-based post-UTME test covering English and subject-specific questions, followed by physical document verification for shortlisted candidates.',
      'Check the institution\'s official admission page for the exact screening date, requirements and required uploads. Requirements differ between institutions.',
      'Practise timed CBT questions on Student Hub\'s CBT practice page to get comfortable with the on-screen format before screening day.',
    ],
    date: '05 Dec 2026',
    sourceName: 'Institution admission offices',
    sourceUrl: 'https://www.unilag.edu.ng',
    verified: true,
  },
  {
    slug: 'waec-result-slip-verification',
    exam: 'WAEC',
    type: 'Results',
    title: 'How to verify your WASSCE result slip online',
    summary: 'Requesting a result checker, checking results and understanding what each grade means.',
    body: [
      'WAEC sells result checker scratch cards at accredited centres and designated banks. Each card allows you to check a result once on the official WAEC results portal.',
      'Your WASSCE grade scale runs from A1 (excellent) to F9 (fail). Most tertiary courses require at least five credit passes (A1–C6) including English Language and Mathematics.',
      'If you believe there is an error on a result, ask your school or the examination council about the remark/verification process — do so as early as possible.',
    ],
    date: '02 Dec 2026',
    sourceName: 'WAEC official results portal',
    sourceUrl: 'https://www.waecdirect.org',
    verified: true,
  },
  {
    slug: 'scholarship-opportunities-secondary-school',
    exam: 'WAEC',
    type: 'Announcement',
    title: 'Scholarships for secondary school leavers: where to look',
    summary: 'Trusted places to discover verified scholarships and how to avoid application scams.',
    body: [
      'Scholarships are usually announced by state governments, the Federal Scholarship Board, institutions and reputable foundations. Always apply through the official announcement link.',
      'Be cautious of any application that asks you to pay a processing fee before selection. Legitimate scholarships and bursaries do not require payment to apply.',
      'Prepare a folder with your result slips, JAMB score (if available), birth certificate and a short personal statement so you can apply quickly when an opportunity opens.',
    ],
    date: '28 Nov 2026',
    sourceName: 'Education news desk',
    sourceUrl: 'https://education.gov.ng',
    verified: false,
  },
];

export type NewsCategory =
  | 'JAMB & Admissions'
  | 'University News'
  | 'Polytechnic News'
  | 'Secondary School'
  | 'Scholarships'
  | 'Exam News'
  | 'Education Policy'
  | 'General';

export const NEWS_CATEGORIES: NewsCategory[] = [
  'JAMB & Admissions',
  'University News',
  'Polytechnic News',
  'Secondary School',
  'Scholarships',
  'Exam News',
  'Education Policy',
  'General',
];

export interface NewsArticle {
  slug: string;
  title: string;
  excerpt: string;
  category: NewsCategory;
  author: string;
  date: string;
  readTime: string;
  body: string[];
  sourceName?: string;
}

export const NEWS_ARTICLES: NewsArticle[] = [
  {
    slug: 'choosing-subject-combination-jamb',
    title: 'Choosing your JAMB subject combination without making costly mistakes',
    excerpt:
      'Your subject combination locks in the courses you can apply for. Here is a simple way to check requirements before you submit.',
    category: 'JAMB & Admissions',
    author: 'Student Hub Desk',
    date: '18 Dec 2026',
    readTime: '4 min read',
    body: [
      'Every university course has an O\'level requirement and a UTME subject combination. Choosing a combination that does not match the course you want is one of the most common admission mistakes.',
      'Start by listing two or three intended courses. Then check the requirements for each course at more than one institution — the UTME subjects are often the same across universities, but O\'level specifics vary.',
      'Sciences candidates applying for Medicine, Engineering or Computer Science usually need Mathematics, English, Physics, Chemistry and sometimes Biology. Arts and social science courses have different combinations.',
      'Use the Institutions section of Student Hub to read admission requirements and compare courses before you complete your registration.',
    ],
  },
  {
    slug: 'how-to-prepare-for-utme-in-six-months',
    title: 'A six-month UTME study plan that actually fits around school',
    excerpt:
      'Break revision into weekly targets, practise timed questions and review your mistakes — a practical plan for SS3 and first-time candidates.',
    category: 'Exam News',
    author: 'Student Hub Desk',
    date: '15 Dec 2026',
    readTime: '6 min read',
    body: [
      'Six months is plenty of time to prepare if you study consistently rather than waiting for a final rush. The plan below spreads work across months, weeks and practice sessions.',
      'Months 1–2: build the foundation. Cover one topic per subject each week, take brief notes and solve at least ten practice questions on each topic.',
      'Months 3–4: add timed practice. Do two or three short CBT-style sessions per week and review every wrong answer. Keep a notebook of recurring mistakes.',
      'Months 5–6: simulate exam conditions. Take full-length mock exams with a timer, focusing on reading speed and time allocation per question.',
      'Track your topic performance after each session so you can spend more time on weak areas instead of revising what you already know.',
    ],
  },
  {
    slug: 'private-vs-public-university-factors',
    title: 'Private or public university? Seven factors to weigh before you choose',
    excerpt:
      'Tuition, stability of academic calendars, course availability, scholarship options and admission competitiveness all matter.',
    category: 'University News',
    author: 'Student Hub Desk',
    date: '12 Dec 2026',
    readTime: '5 min read',
    body: [
      'Public federal universities are often more competitive because of lower tuition, while private universities typically offer more predictable academic calendars and smaller class sizes.',
      'Compare tuition and other fees per session for each institution, and ask whether the institution offers payment plans or scholarships.',
      'Check that the institution is accredited and that your intended course has full accreditation status. Government agencies publish the list of approved programmes.',
      'Visit the campus if you can, or use the directions feature on an institution\'s profile to plan a trip before making your final decision.',
    ],
  },
  {
    slug: 'polytechnic-hnd-vs-bsc-route',
    title: 'Polytechnic route: ND, HND and progression to a degree',
    excerpt: 'How National Diploma and Higher National Diploma programmes fit into a career or degree plan.',
    category: 'Polytechnic News',
    author: 'Student Hub Desk',
    date: '09 Dec 2026',
    readTime: '4 min read',
    body: [
      'Polytechnics award the National Diploma (ND) and Higher National Diploma (HND) with a strong emphasis on technical and practical skills.',
      'Many polytechnic graduates progress to a degree through direct entry, top-up programmes or HND-to-B.Sc. conversion routes offered by some universities.',
      'When comparing polytechnics, check accreditation for your specific programme and ask about industrial work experience (SIWES) arrangements.',
    ],
  },
  {
    slug: 'ss3-exam-readiness-checklist',
    title: 'The SS3 exam-readiness checklist every candidate should tick',
    excerpt:
      'From your O\'level registration to your JAMB profile — a short checklist to complete before the busy examination season begins.',
    category: 'Secondary School',
    author: 'Student Hub Desk',
    date: '06 Dec 2026',
    readTime: '3 min read',
    body: [
      'Confirm that your school has registered you for the right subject combination for WAEC or NECO, and that your name and date of birth match your other documents.',
      'Create your JAMB profile early and keep your phone number active — you will need it for verification and result checking.',
      'Organise your notes for each subject and start a weekly practice routine. Small, consistent practice beats late-night cramming.',
    ],
  },
  {
    slug: 'understanding-cut-off-marks-and-aggregate-scores',
    title: 'Aggregate scores and cut-off marks: what they mean for your admission',
    excerpt: 'A plain-language guide to how UTME scores, post-UTME results and O\'level grades combine.',
    category: 'JAMB & Admissions',
    author: 'Student Hub Desk',
    date: '03 Dec 2026',
    readTime: '5 min read',
    body: [
      'An aggregate score is the weighted total used to rank candidates for admission. Many institutions combine UTME scores, post-UTME screening scores and O\'level grades.',
      'The exact weighting differs between institutions and sometimes between programmes, so check the institution\'s admission brochure or website.',
      'Because cut-off marks depend on the year\'s applicant pool, aim to exceed the previous year\'s cut-off comfortably rather than matching it exactly.',
    ],
  },
  {
    slug: 'scholarships-and-bursaries-when-to-apply',
    title: 'Scholarships and bursaries: timing your applications right',
    excerpt: 'Scholarship cycles usually open once a year. Here is how to prepare documents so you never miss a window.',
    category: 'Scholarships',
    author: 'Student Hub Desk',
    date: '30 Nov 2026',
    readTime: '4 min read',
    body: [
      'Scholarship announcements can open and close within a few weeks. Getting your documents ready early means you can apply the moment an announcement appears.',
      'Prepare scans of your result slips, birth certificate, state of origin certificate and a short essay about your goals.',
      'Follow the official portal of the organisation offering the scholarship and avoid paying any application fee.',
    ],
  },
  {
    slug: 'education-policy-updates-students-should-watch',
    title: 'Education policy changes students should keep an eye on',
    excerpt: 'Examination fees, admission processes and skills-based curricula — the developments most relevant to secondary school students.',
    category: 'Education Policy',
    author: 'Student Hub Desk',
    date: '26 Nov 2026',
    readTime: '5 min read',
    body: [
      'Policy updates from the Federal Ministry of Education and examination bodies can affect registration fees, examination formats and admission timelines.',
      'Always verify policy news against an official announcement from the ministry or examination body before acting on it.',
      'The Student Hub exam updates feed highlights verified announcements with links to the original source.',
    ],
  },
];

export const SUBJECTS: { slug: string; name: string }[] = [
  { slug: 'mathematics', name: 'Mathematics' },
  { slug: 'english-language', name: 'English Language' },
  { slug: 'physics', name: 'Physics' },
  { slug: 'chemistry', name: 'Chemistry' },
  { slug: 'biology', name: 'Biology' },
  { slug: 'economics', name: 'Economics' },
  { slug: 'government', name: 'Government' },
  { slug: 'literature-in-english', name: 'Literature in English' },
  { slug: 'crs', name: 'Christian Religious Studies' },
  { slug: 'geography', name: 'Geography' },
  { slug: 'agricultural-science', name: 'Agricultural Science' },
  { slug: 'commerce', name: 'Commerce' },
];

export const EXAM_YEARS = ['2026', '2025', '2024', '2023', '2022'];

export type QuestionDifficulty = 'Easy' | 'Medium' | 'Hard';
export type QuestionExam = 'JAMB' | 'WAEC' | 'NECO';

export interface PastQuestion {
  id: string;
  exam: QuestionExam;
  subject: string;
  year: string;
  topic: string;
  difficulty: QuestionDifficulty;
  question: string;
  options: string[];
  answer: number;
  explanation: string;
}

export const PAST_QUESTIONS: PastQuestion[] = [
  {
    id: 'math-1',
    exam: 'JAMB',
    subject: 'mathematics',
    year: '2025',
    topic: 'Algebra',
    difficulty: 'Easy',
    question: 'If 2x + 5 = 17, what is the value of x?',
    options: ['4', '6', '8', '10'],
    answer: 1,
    explanation: 'Subtract 5 from both sides: 2x = 12. Divide by 2: x = 6.',
  },
  {
    id: 'math-2',
    exam: 'WAEC',
    subject: 'mathematics',
    year: '2024',
    topic: 'Quadratic equations',
    difficulty: 'Easy',
    question: 'Find the roots of the equation x² − 5x + 6 = 0.',
    options: ['1 and 6', '2 and 3', '−2 and −3', '1 and −6'],
    answer: 1,
    explanation: 'Factorise: x² − 5x + 6 = (x − 2)(x − 3) = 0, so x = 2 or x = 3.',
  },
  {
    id: 'math-3',
    exam: 'JAMB',
    subject: 'mathematics',
    year: '2023',
    topic: 'Probability',
    difficulty: 'Medium',
    question: 'A bag contains 3 red balls and 5 blue balls. If one ball is picked at random, what is the probability that it is red?',
    options: ['3/8', '5/8', '3/5', '1/2'],
    answer: 0,
    explanation: 'There are 3 red balls out of 8 total balls, so the probability is 3/8.',
  },
  {
    id: 'math-4',
    exam: 'WAEC',
    subject: 'mathematics',
    year: '2025',
    topic: 'Coordinate geometry',
    difficulty: 'Medium',
    question: 'Find the gradient of the line joining the points (2, 3) and (6, 11).',
    options: ['2', '4', '1/2', '8'],
    answer: 0,
    explanation: 'Gradient = (y₂ − y₁) / (x₂ − x₁) = (11 − 3) / (6 − 2) = 8 / 4 = 2.',
  },
  {
    id: 'math-5',
    exam: 'JAMB',
    subject: 'mathematics',
    year: '2024',
    topic: 'Calculus',
    difficulty: 'Medium',
    question: 'If y = 3x² − 4x + 1, find dy/dx when x = 2.',
    options: ['8', '12', '10', '6'],
    answer: 0,
    explanation: 'dy/dx = 6x − 4. At x = 2: 6(2) − 4 = 8.',
  },
  {
    id: 'math-6',
    exam: 'JAMB',
    subject: 'mathematics',
    year: '2022',
    topic: 'Sequences and series',
    difficulty: 'Medium',
    question: 'Find the sum of the first 10 terms of the arithmetic progression 3, 7, 11, …',
    options: ['210', '200', '405', '220'],
    answer: 0,
    explanation: 'a = 3, d = 4. Sₙ = n/2 [2a + (n − 1)d] = 10/2 [6 + 9·4] = 5 × 42 = 210.',
  },
  {
    id: 'eng-1',
    exam: 'JAMB',
    subject: 'english-language',
    year: '2025',
    topic: 'Antonyms',
    difficulty: 'Medium',
    question: 'Choose the option that is opposite in meaning to the underlined word: The manager was known to be <u>frugal</u>.',
    options: ['thrifty', 'extravagant', 'careful', 'modest'],
    answer: 1,
    explanation: 'Frugal means economical or thrifty, so its opposite is extravagant.',
  },
  {
    id: 'eng-2',
    exam: 'JAMB',
    subject: 'english-language',
    year: '2024',
    topic: 'Prepositions',
    difficulty: 'Easy',
    question: 'Choose the word that best completes the sentence: She has been living here ___ 2016.',
    options: ['since', 'for', 'from', 'at'],
    answer: 0,
    explanation: 'Use "since" with a point in time (2016). "For" is used with a period of time.',
  },
  {
    id: 'eng-3',
    exam: 'WAEC',
    subject: 'english-language',
    year: '2023',
    topic: 'Synonyms',
    difficulty: 'Easy',
    question: 'Choose the option nearest in meaning to the word: His explanation was remarkably <u>lucid</u>.',
    options: ['clear', 'confusing', 'bright', 'cloudy'],
    answer: 0,
    explanation: 'Lucid means clear, easy to understand.',
  },
  {
    id: 'eng-4',
    exam: 'WAEC',
    subject: 'english-language',
    year: '2025',
    topic: 'Concord',
    difficulty: 'Medium',
    question: 'Choose the grammatically correct sentence.',
    options: [
      'Neither of the boys are here.',
      'Neither of the boys is here.',
      'Neither of the boy is here.',
      'Neither of the boys were here.',
    ],
    answer: 1,
    explanation: 'The subject is "neither", which is singular, so it takes the singular verb "is".',
  },
  {
    id: 'phy-1',
    exam: 'JAMB',
    subject: 'physics',
    year: '2025',
    topic: 'Current electricity',
    difficulty: 'Easy',
    question: 'What is the SI unit of electric current?',
    options: ['Ampere', 'Volt', 'Coulomb', 'Ohm'],
    answer: 0,
    explanation: 'Electric current is measured in amperes (A). The volt is the unit of potential difference.',
  },
  {
    id: 'phy-2',
    exam: 'JAMB',
    subject: 'physics',
    year: '2024',
    topic: 'Motion',
    difficulty: 'Medium',
    question: 'A body starts from rest and accelerates uniformly at 2 m/s² for 5 s. What distance does it cover?',
    options: ['10 m', '25 m', '50 m', '100 m'],
    answer: 1,
    explanation: 's = ut + ½at² = 0 + ½ × 2 × 5² = 25 m.',
  },
  {
    id: 'phy-3',
    exam: 'WAEC',
    subject: 'physics',
    year: '2023',
    topic: 'Work and energy',
    difficulty: 'Medium',
    question: 'What is the work done in lifting a 10 kg mass through a height of 5 m? (Take g = 10 m/s²)',
    options: ['50 J', '500 J', '5000 J', '100 J'],
    answer: 1,
    explanation: 'Work = mgh = 10 × 10 × 5 = 500 J.',
  },
  {
    id: 'phy-4',
    exam: 'JAMB',
    subject: 'physics',
    year: '2022',
    topic: 'Waves',
    difficulty: 'Easy',
    question: 'Which of the following waves is a longitudinal wave?',
    options: ['Light waves', 'X-rays', 'Sound waves', 'Radio waves'],
    answer: 2,
    explanation: 'Sound waves are longitudinal — particles vibrate along the direction of propagation. The others are transverse.',
  },
  {
    id: 'chem-1',
    exam: 'JAMB',
    subject: 'chemistry',
    year: '2025',
    topic: 'Atomic structure',
    difficulty: 'Easy',
    question: 'The atomic number of an element is the number of',
    options: ['protons in its nucleus', 'neutrons in its nucleus', 'nucleons in its nucleus', 'electrons in its outermost shell'],
    answer: 0,
    explanation: 'The atomic number is the number of protons in the nucleus and determines the element.',
  },
  {
    id: 'chem-2',
    exam: 'WAEC',
    subject: 'chemistry',
    year: '2024',
    topic: 'Gases',
    difficulty: 'Easy',
    question: 'Which gas turns lime water milky?',
    options: ['Carbon dioxide', 'Oxygen', 'Hydrogen', 'Nitrogen'],
    answer: 0,
    explanation: 'Carbon dioxide reacts with lime water (calcium hydroxide solution) to form a white precipitate of calcium carbonate.',
  },
  {
    id: 'chem-3',
    exam: 'JAMB',
    subject: 'chemistry',
    year: '2023',
    topic: 'Acids, bases and salts',
    difficulty: 'Easy',
    question: 'At 25 °C, the pH of a neutral aqueous solution is',
    options: ['0', '7', '14', '1'],
    answer: 1,
    explanation: 'A neutral solution has equal concentrations of H⁺ and OH⁻ ions and a pH of 7 at 25 °C.',
  },
  {
    id: 'chem-4',
    exam: 'NECO',
    subject: 'chemistry',
    year: '2025',
    topic: 'Redox reactions',
    difficulty: 'Medium',
    question: 'What is the oxidation state of sulphur in H₂SO₄?',
    options: ['+6', '+4', '−2', '0'],
    answer: 0,
    explanation: 'H is +1 (×2 = +2), O is −2 (×4 = −8). For a neutral molecule: +2 + x − 8 = 0, so x = +6.',
  },
  {
    id: 'bio-1',
    exam: 'JAMB',
    subject: 'biology',
    year: '2025',
    topic: 'Cell biology',
    difficulty: 'Easy',
    question: 'The basic structural and functional unit of all living things is the',
    options: ['cell', 'tissue', 'organ', 'system'],
    answer: 0,
    explanation: 'The cell is the smallest living unit that can carry out all life processes.',
  },
  {
    id: 'bio-2',
    exam: 'WAEC',
    subject: 'biology',
    year: '2024',
    topic: 'Plant biology',
    difficulty: 'Easy',
    question: 'In which organelle does photosynthesis take place?',
    options: ['Chloroplast', 'Mitochondrion', 'Ribosome', 'Nucleus'],
    answer: 0,
    explanation: 'Chloroplasts contain chlorophyll and are the site of photosynthesis in plant cells.',
  },
  {
    id: 'bio-3',
    exam: 'JAMB',
    subject: 'biology',
    year: '2023',
    topic: 'Disease and vectors',
    difficulty: 'Easy',
    question: 'Malaria is transmitted by',
    options: ['the female Anopheles mosquito', 'the tsetse fly', 'the housefly', 'the Culex mosquito'],
    answer: 0,
    explanation: 'The female Anopheles mosquito transmits the Plasmodium parasite that causes malaria.',
  },
  {
    id: 'bio-4',
    exam: 'JAMB',
    subject: 'biology',
    year: '2022',
    topic: 'Respiratory system',
    difficulty: 'Medium',
    question: 'Gaseous exchange in the mammalian lungs takes place in the',
    options: ['alveoli', 'bronchi', 'trachea', 'larynx'],
    answer: 0,
    explanation: 'The alveoli are tiny air sacs with thin walls surrounded by capillaries, where oxygen and carbon dioxide are exchanged.',
  },
  {
    id: 'eco-1',
    exam: 'JAMB',
    subject: 'economics',
    year: '2025',
    topic: 'Demand',
    difficulty: 'Easy',
    question: 'The law of demand states that, all things being equal, as the price of a good rises, the quantity demanded',
    options: ['falls', 'rises', 'remains constant', 'doubles'],
    answer: 0,
    explanation: 'Price and quantity demanded are inversely related — a higher price reduces the quantity demanded.',
  },
  {
    id: 'eco-2',
    exam: 'JAMB',
    subject: 'economics',
    year: '2023',
    topic: 'Market structure',
    difficulty: 'Easy',
    question: 'A market structure with only one seller of a product is called',
    options: ['monopoly', 'oligopoly', 'perfect competition', 'monopsony'],
    answer: 0,
    explanation: 'A monopoly has a single seller. A monopsony has a single buyer.',
  },
  {
    id: 'gov-1',
    exam: 'JAMB',
    subject: 'government',
    year: '2024',
    topic: 'Organs of government',
    difficulty: 'Easy',
    question: 'The three arms of government are',
    options: [
      'legislature, executive and judiciary',
      'executive, civil service and judiciary',
      'legislature, executive and police',
      'judiciary, military and executive',
    ],
    answer: 0,
    explanation: 'The legislature makes laws, the executive implements them, and the judiciary interprets them.',
  },
  {
    id: 'gov-2',
    exam: 'WAEC',
    subject: 'government',
    year: '2022',
    topic: 'Constitutional development',
    difficulty: 'Medium',
    question: 'Nigeria became a republic in the year',
    options: ['1963', '1960', '1979', '1966'],
    answer: 0,
    explanation: 'Nigeria became a republic on 1 October 1963, replacing the Queen with a Nigerian head of state.',
  },
];

export const DIFFICULTIES: QuestionDifficulty[] = ['Easy', 'Medium', 'Hard'];

export interface FullMockSubject {
  subject: string;
  questionCount: number;
}

export const FULL_MOCK_COMPOSITION: FullMockSubject[] = [
  { subject: 'english-language', questionCount: 14 },
  { subject: 'mathematics', questionCount: 12 },
  { subject: 'physics', questionCount: 8 },
  { subject: 'chemistry', questionCount: 8 },
  { subject: 'biology', questionCount: 8 },
];

export const FULL_MOCK_DURATION_MIN = 45;

export function subjectName(slug: string): string {
  return SUBJECTS.find(s => s.slug === slug)?.name ?? slug;
}

export function questionsForSubject(subject: string): PastQuestion[] {
  return PAST_QUESTIONS.filter(q => q.subject === subject);
}
