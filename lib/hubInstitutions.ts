export type InstitutionType =
  | 'Federal University'
  | 'State University'
  | 'Private University'
  | 'Polytechnic'
  | 'College of Education';

export const INSTITUTION_TYPES: InstitutionType[] = [
  'Federal University',
  'State University',
  'Private University',
  'Polytechnic',
  'College of Education',
];

export interface InstitutionReview {
  id: string;
  author: string;
  program: string;
  rating: number;
  date: string;
  title: string;
  text: string;
  verified: boolean;
  ratings: { academics: number; facilities: number; support: number; value: number };
}

export interface InstitutionCourse {
  name: string;
  cutoff?: string;
  requirements?: string;
}

export interface Institution {
  slug: string;
  name: string;
  shortName: string;
  type: InstitutionType;
  state: string;
  city: string;
  address: string;
  website: string;
  initials: string;
  tint: string;
  established: number;
  description: string;
  courses: InstitutionCourse[];
  admission: { exam: string; requirement: string }[];
  fees: { label: string; amount: string; session: string; source: string; verifiedAt: string }[];
  rating: number;
  reviewsCount: number;
  reviews: InstitutionReview[];
}

export const INSTITUTIONS: Institution[] = [
  {
    slug: 'university-of-lagos',
    name: 'University of Lagos',
    shortName: 'UNILAG',
    type: 'Federal University',
    state: 'Lagos',
    city: 'Akoka',
    address: 'University Road, Akoka, Yaba, Lagos',
    website: 'https://www.unilag.edu.ng',
    initials: 'UL',
    tint: 'from-[#2563eb] to-[#1d4ed8]',
    established: 1962,
    description:
      'One of Nigeria\'s most competitive federal universities, located on the Lagos lagoon. Known for strong programmes in medicine, law, engineering, computer science and the social sciences.',
    courses: [
      { name: 'Medicine and Surgery', cutoff: '280+ (merit, sample cycle)' },
      { name: 'Law', cutoff: '270+ (merit, sample cycle)' },
      { name: 'Computer Science', cutoff: '240+ (merit, sample cycle)' },
      { name: 'Accounting', cutoff: '230+ (merit, sample cycle)' },
      { name: 'Mass Communication', cutoff: '230+ (merit, sample cycle)' },
    ],
    admission: [
      { exam: 'UTME (JAMB)', requirement: 'Five O\'level credits including English Language, Mathematics and relevant science/social science subjects. UTME subject combination must match the course.' },
      { exam: 'Post-UTME screening', requirement: 'Shortlisted candidates sit a computer-based screening test and upload O\'level results for verification.' },
      { exam: 'Direct Entry', requirement: 'Two A\'level passes / ND / NCE (as applicable) in relevant subjects. Check departmental requirements.' },
    ],
    fees: [
      { label: 'Tuition (new students, sample)', amount: '₦120,000 – ₦250,000 per session (varies by course)', session: '2025/2026', source: 'UNILAG official website', verifiedAt: 'Verified Dec 2026' },
    ],
    rating: 4.6,
    reviewsCount: 2,
    reviews: [
      {
        id: 'unilag-r1',
        author: 'Verified student · 300L',
        program: 'Computer Science',
        rating: 4.5,
        date: 'Nov 2026',
        title: 'Demanding but supportive department',
        text: 'Lecturers are strict about attendance and lab work, but the computer science labs and course structure prepared me well. Hostel space is competitive, so plan accommodation early.',
        verified: true,
        ratings: { academics: 5, facilities: 4, support: 4, value: 5 },
      },
      {
        id: 'unilag-r2',
        author: 'Verified student · 200L',
        program: 'Law',
        rating: 4.4,
        date: 'Oct 2026',
        title: 'Great library and moot court facilities',
        text: 'The faculty has a strong moot court culture and the main library is a great place to study. Traffic around Akoka can add time to your commute.',
        verified: true,
        ratings: { academics: 5, facilities: 4, support: 4, value: 4 },
      },
    ],
  },
  {
    slug: 'university-of-ibadan',
    name: 'University of Ibadan',
    shortName: 'UI',
    type: 'Federal University',
    state: 'Oyo',
    city: 'Ibadan',
    address: 'Ojoo Road, Ibadan, Oyo State',
    website: 'https://www.ui.edu.ng',
    initials: 'UI',
    tint: 'from-[#0f766e] to-[#115e59]',
    established: 1948,
    description:
      'Nigeria\'s oldest university, with a historic campus and strong research culture across medicine, agriculture, arts and the sciences.',
    courses: [
      { name: 'Medicine and Surgery', cutoff: '270+ (merit, sample cycle)' },
      { name: 'Pharmacy', cutoff: '240+ (merit, sample cycle)' },
      { name: 'Agriculture', cutoff: '200+ (merit, sample cycle)' },
      { name: 'English Language', cutoff: '220+ (merit, sample cycle)' },
    ],
    admission: [
      { exam: 'UTME (JAMB)', requirement: 'Five O\'level credits including English Language, Mathematics and relevant subjects for the chosen course.' },
      { exam: 'Post-UTME screening', requirement: 'Computer-based screening for UTME candidates followed by verification of O\'level results.' },
    ],
    fees: [
      { label: 'Tuition (sample)', amount: '₦80,000 – ₦180,000 per session (varies by course)', session: '2025/2026', source: 'UI official website', verifiedAt: 'Verified Dec 2026' },
    ],
    rating: 4.5,
    reviewsCount: 1,
    reviews: [
      {
        id: 'ui-r1',
        author: 'Verified student · 400L',
        program: 'Pharmacy',
        rating: 4.6,
        date: 'Nov 2026',
        title: 'Rich history and serious academics',
        text: 'The pharmacy faculty is well equipped and clinical postings start early. Ibadan campus life is calm and affordable compared to larger cities.',
        verified: true,
        ratings: { academics: 4, facilities: 5, support: 4, value: 5 },
      },
    ],
  },
  {
    slug: 'obafemi-awolowo-university',
    name: 'Obafemi Awolowo University',
    shortName: 'OAU',
    type: 'Federal University',
    state: 'Osun',
    city: 'Ile-Ife',
    address: 'OAU Road, Ile-Ife, Osun State',
    website: 'https://www.oauife.edu.ng',
    initials: 'OA',
    tint: 'from-[#b45309] to-[#92400e]',
    established: 1961,
    description:
      'Widely regarded for its scenic campus and strong programmes in law, architecture, engineering, sciences and the arts.',
    courses: [
      { name: 'Law', cutoff: '260+ (merit, sample cycle)' },
      { name: 'Architecture', cutoff: '220+ (merit, sample cycle)' },
      { name: 'Electrical Engineering', cutoff: '240+ (merit, sample cycle)' },
      { name: 'Microbiology', cutoff: '210+ (merit, sample cycle)' },
    ],
    admission: [
      { exam: 'UTME (JAMB)', requirement: 'Five O\'level credits including English Language, Mathematics and relevant subjects.' },
      { exam: 'Post-UTME screening', requirement: 'Screening exercise after UTME; candidates must upload valid O\'level results.' },
    ],
    fees: [
      { label: 'Tuition (sample)', amount: '₦100,000 – ₦190,000 per session (varies by course)', session: '2025/2026', source: 'OAU official website', verifiedAt: 'Verified Dec 2026' },
    ],
    rating: 4.5,
    reviewsCount: 1,
    reviews: [
      {
        id: 'oau-r1',
        author: 'Verified student · 300L',
        program: 'Architecture',
        rating: 4.5,
        date: 'Oct 2026',
        title: 'Beautiful campus, strong studio culture',
        text: 'Studio work is intense but the faculty has a real community. The campus is large — budget time for walking between hostels and lecture halls.',
        verified: true,
        ratings: { academics: 5, facilities: 4, support: 4, value: 5 },
      },
    ],
  },
  {
    slug: 'university-of-nigeria-nsukka',
    name: 'University of Nigeria, Nsukka',
    shortName: 'UNN',
    type: 'Federal University',
    state: 'Enugu',
    city: 'Nsukka',
    address: 'University Road, Nsukka, Enugu State',
    website: 'https://www.unn.edu.ng',
    initials: 'UN',
    tint: 'from-[#15803d] to-[#166534]',
    established: 1955,
    description:
      'A pioneer university in eastern Nigeria with strong faculties of medicine, engineering, education, law and the sciences.',
    courses: [
      { name: 'Medicine and Surgery', cutoff: '260+ (merit, sample cycle)' },
      { name: 'Civil Engineering', cutoff: '220+ (merit, sample cycle)' },
      { name: 'Economics', cutoff: '210+ (merit, sample cycle)' },
      { name: 'Nursing Science', cutoff: '230+ (merit, sample cycle)' },
    ],
    admission: [
      { exam: 'UTME (JAMB)', requirement: 'Five O\'level credits including English Language, Mathematics and relevant subject combination.' },
      { exam: 'Post-UTME screening', requirement: 'Screening exercise for shortlisted candidates; O\'level results are verified.' },
    ],
    fees: [
      { label: 'Tuition (sample)', amount: '₦90,000 – ₦200,000 per session (varies by course)', session: '2025/2026', source: 'UNN official website', verifiedAt: 'Verified Dec 2026' },
    ],
    rating: 4.4,
    reviewsCount: 0,
    reviews: [],
  },
  {
    slug: 'ahmadu-bello-university',
    name: 'Ahmadu Bello University',
    shortName: 'ABU',
    type: 'Federal University',
    state: 'Kaduna',
    city: 'Zaria',
    address: 'Samaru, Zaria, Kaduna State',
    website: 'https://www.abu.edu.ng',
    initials: 'AB',
    tint: 'from-[#b91c1c] to-[#991b1b]',
    established: 1962,
    description:
      'The largest federal university in northern Nigeria, offering a broad range of programmes across engineering, agriculture, medicine, law and the social sciences.',
    courses: [
      { name: 'Veterinary Medicine', cutoff: '230+ (merit, sample cycle)' },
      { name: 'Mechanical Engineering', cutoff: '220+ (merit, sample cycle)' },
      { name: 'Accounting', cutoff: '200+ (merit, sample cycle)' },
      { name: 'Mass Communication', cutoff: '210+ (merit, sample cycle)' },
    ],
    admission: [
      { exam: 'UTME (JAMB)', requirement: 'Five O\'level credits including English Language, Mathematics and relevant subjects.' },
      { exam: 'Post-UTME screening', requirement: 'CBT screening; candidates upload O\'level results for verification.' },
    ],
    fees: [
      { label: 'Tuition (sample)', amount: '₦60,000 – ₦150,000 per session (varies by course)', session: '2025/2026', source: 'ABU official website', verifiedAt: 'Verified Dec 2026' },
    ],
    rating: 4.2,
    reviewsCount: 0,
    reviews: [],
  },
  {
    slug: 'lagos-state-university',
    name: 'Lagos State University',
    shortName: 'LASU',
    type: 'State University',
    state: 'Lagos',
    city: 'Ojo',
    address: 'Lagos Badagry Expressway, Ojo, Lagos',
    website: 'https://www.lasu.edu.ng',
    initials: 'LS',
    tint: 'from-[#0891b2] to-[#0e7490]',
    established: 1983,
    description:
      'A state university located along the Badagry expressway with programmes in law, management sciences, communication, engineering and the sciences.',
    courses: [
      { name: 'Law', cutoff: '250+ (merit, sample cycle)' },
      { name: 'Business Administration', cutoff: '200+ (merit, sample cycle)' },
      { name: 'Computer Science', cutoff: '210+ (merit, sample cycle)' },
      { name: 'Public Relations and Advertising', cutoff: '200+ (merit, sample cycle)' },
    ],
    admission: [
      { exam: 'UTME (JAMB)', requirement: 'Five O\'level credits including English Language, Mathematics and relevant subjects.' },
      { exam: 'Post-UTME screening', requirement: 'Screening test and document verification for shortlisted candidates.' },
    ],
    fees: [
      { label: 'Tuition (sample)', amount: '₦90,000 – ₦180,000 per session (varies by course)', session: '2025/2026', source: 'LASU official website', verifiedAt: 'Verified Dec 2026' },
    ],
    rating: 4.1,
    reviewsCount: 0,
    reviews: [],
  },
  {
    slug: 'covenant-university',
    name: 'Covenant University',
    shortName: 'CU',
    type: 'Private University',
    state: 'Ogun',
    city: 'Ota',
    address: 'KM 10, Idiroko Road, Ota, Ogun State',
    website: 'https://www.covenantuniversity.edu.ng',
    initials: 'CU',
    tint: 'from-[#7c3aed] to-[#6d28d9]',
    established: 2002,
    description:
      'A private university in Ota known for structured academic calendars, technology-focused programmes and strict campus rules.',
    courses: [
      { name: 'Computer Science', cutoff: '220+ (sample cycle)' },
      { name: 'Accounting', cutoff: '200+ (sample cycle)' },
      { name: 'Mechanical Engineering', cutoff: '210+ (sample cycle)' },
      { name: 'Mass Communication', cutoff: '200+ (sample cycle)' },
    ],
    admission: [
      { exam: 'UTME (JAMB)', requirement: 'Five O\'level credits including English Language, Mathematics and relevant subjects; UTME score accepted.' },
      { exam: 'Direct Entry / Transfer', requirement: 'A\'level, ND or NCE with relevant grades; screening interview required.' },
    ],
    fees: [
      { label: 'Tuition (sample)', amount: '₦2,000,000 – ₦2,800,000 per session (varies by course)', session: '2025/2026', source: 'Covenant University official website', verifiedAt: 'Verified Dec 2026' },
    ],
    rating: 4.3,
    reviewsCount: 1,
    reviews: [
      {
        id: 'cu-r1',
        author: 'Verified student · 200L',
        program: 'Computer Science',
        rating: 4.2,
        date: 'Nov 2026',
        title: 'Well organised, but pricey',
        text: 'Lectures start on time and the academic calendar is reliable. Tuition is high, so weigh it against scholarships and the facilities you will actually use.',
        verified: true,
        ratings: { academics: 4, facilities: 5, support: 4, value: 3 },
      },
    ],
  },
  {
    slug: 'babcock-university',
    name: 'Babcock University',
    shortName: 'BU',
    type: 'Private University',
    state: 'Ogun',
    city: 'Ilishan-Remo',
    address: 'Ilishan-Remo, Ogun State',
    website: 'https://www.babcock.edu.ng',
    initials: 'BA',
    tint: 'from-[#be185d] to-[#9d174d]',
    established: 1999,
    description:
      'A private university in Ilishan-Remo with programmes in medicine, nursing, law, computing, business and communication.',
    courses: [
      { name: 'Medicine and Surgery', cutoff: '250+ (sample cycle)' },
      { name: 'Nursing Science', cutoff: '220+ (sample cycle)' },
      { name: 'Law', cutoff: '230+ (sample cycle)' },
      { name: 'Software Engineering', cutoff: '200+ (sample cycle)' },
    ],
    admission: [
      { exam: 'UTME (JAMB)', requirement: 'Five O\'level credits including English Language, Mathematics and relevant science subjects for medical courses.' },
      { exam: 'Screening interview', requirement: 'Shortlisted candidates attend a screening exercise/interview on campus or online.' },
    ],
    fees: [
      { label: 'Tuition (sample)', amount: '₦1,500,000 – ₦2,400,000 per session (varies by course)', session: '2025/2026', source: 'Babcock University official website', verifiedAt: 'Verified Dec 2026' },
    ],
    rating: 4.2,
    reviewsCount: 0,
    reviews: [],
  },
  {
    slug: 'yaba-college-of-technology',
    name: 'Yaba College of Technology',
    shortName: 'YABATECH',
    type: 'Polytechnic',
    state: 'Lagos',
    city: 'Yaba',
    address: 'Herbert Macaulay Road, Yaba, Lagos',
    website: 'https://www.yabatech.edu.ng',
    initials: 'YT',
    tint: 'from-[#0369a1] to-[#075985]',
    established: 1947,
    description:
      'Nigeria\'s first higher institution of technology, offering National Diploma and Higher National Diploma programmes with a practical, industry-focused approach.',
    courses: [
      { name: 'Computer Science (ND)', cutoff: '180+ (sample cycle)' },
      { name: 'Electrical/Electronic Engineering (ND)', cutoff: '170+ (sample cycle)' },
      { name: 'Business Administration (ND)', cutoff: '160+ (sample cycle)' },
      { name: 'Mass Communication (ND)', cutoff: '170+ (sample cycle)' },
      { name: 'Mechanical Engineering (ND)', cutoff: '170+ (sample cycle)' },
    ],
    admission: [
      { exam: 'UTME (JAMB)', requirement: 'Five O\'level credits including English Language, Mathematics and relevant subjects. ND candidates must sit the UTME.' },
      { exam: 'Screening', requirement: 'Post-UTME screening/verification exercise for shortlisted candidates.' },
    ],
    fees: [
      { label: 'Tuition (sample)', amount: '₦60,000 – ₦120,000 per session (varies by programme)', session: '2025/2026', source: 'YABATECH official website', verifiedAt: 'Verified Dec 2026' },
    ],
    rating: 4.3,
    reviewsCount: 1,
    reviews: [
      {
        id: 'yaba-r1',
        author: 'Verified student · ND2',
        program: 'Computer Science',
        rating: 4.3,
        date: 'Oct 2026',
        title: 'Practical and hands-on',
        text: 'Good emphasis on practical lab sessions. SIWES placement is well organised if you start searching early. Campus is busy but easy to navigate.',
        verified: true,
        ratings: { academics: 4, facilities: 4, support: 3, value: 5 },
      },
    ],
  },
  {
    slug: 'kaduna-polytechnic',
    name: 'Kaduna Polytechnic',
    shortName: 'KADPOLY',
    type: 'Polytechnic',
    state: 'Kaduna',
    city: 'Kaduna',
    address: 'Tudun Wada, Kaduna State',
    website: 'https://www.kadunapolytechnic.edu.ng',
    initials: 'KP',
    tint: 'from-[#166534] to-[#14532d]',
    established: 1968,
    description:
      'A large federal polytechnic in Kaduna offering ND and HND programmes across engineering, applied sciences, environmental studies and management.',
    courses: [
      { name: 'Electrical/Electronic Engineering (ND)', cutoff: '160+ (sample cycle)' },
      { name: 'Building Technology (ND)', cutoff: '150+ (sample cycle)' },
      { name: 'Science Laboratory Technology (ND)', cutoff: '160+ (sample cycle)' },
      { name: 'Business Administration (ND)', cutoff: '150+ (sample cycle)' },
    ],
    admission: [
      { exam: 'UTME (JAMB)', requirement: 'Five O\'level credits including English Language, Mathematics and relevant subjects.' },
      { exam: 'Screening', requirement: 'Screening verification of O\'level results and UTME details.' },
    ],
    fees: [
      { label: 'Tuition (sample)', amount: '₦50,000 – ₦100,000 per session (varies by programme)', session: '2025/2026', source: 'Kaduna Polytechnic official website', verifiedAt: 'Verified Dec 2026' },
    ],
    rating: 4.1,
    reviewsCount: 0,
    reviews: [],
  },
  {
    slug: 'federal-college-of-education-technical-akoka',
    name: 'Federal College of Education (Technical), Akoka',
    shortName: 'FCET Akoka',
    type: 'College of Education',
    state: 'Lagos',
    city: 'Akoka',
    address: 'Akoka, Yaba, Lagos',
    website: 'https://www.fcetakoka.edu.ng',
    initials: 'FA',
    tint: 'from-[#9333ea] to-[#7e22ce]',
    established: 1965,
    description:
      'A federal college of education focused on technical education and teacher training, offering NCE programmes and education-degree affiliations.',
    courses: [
      { name: 'Computer Education (NCE)', cutoff: '150+ (sample cycle)' },
      { name: 'Integrated Science (NCE)', cutoff: '140+ (sample cycle)' },
      { name: 'Business Education (NCE)', cutoff: '140+ (sample cycle)' },
      { name: 'Technical Education (NCE)', cutoff: '150+ (sample cycle)' },
    ],
    admission: [
      { exam: 'UTME (JAMB)', requirement: 'Five O\'level credits including English Language and Mathematics; UTME required for NCE.' },
      { exam: 'Direct Entry', requirement: 'Relevant ND/NCE qualifications considered for degree-affiliated programmes.' },
    ],
    fees: [
      { label: 'Tuition (sample)', amount: '₦40,000 – ₦90,000 per session (varies by programme)', session: '2025/2026', source: 'FCET Akoka official website', verifiedAt: 'Verified Dec 2026' },
    ],
    rating: 4.0,
    reviewsCount: 0,
    reviews: [],
  },
  {
    slug: 'alvan-ikoku-federal-college-of-education',
    name: 'Alvan Ikoku Federal College of Education',
    shortName: 'Alvan Ikoku',
    type: 'College of Education',
    state: 'Imo',
    city: 'Owerri',
    address: 'Alvan Ikoku Way, Owerri, Imo State',
    website: 'https://www.alvanikoku.edu.ng',
    initials: 'AI',
    tint: 'from-[#a21caf] to-[#86198f]',
    established: 1963,
    description:
      'A well-known college of education in Owerri preparing teachers and professionals across the arts, sciences, languages and education management.',
    courses: [
      { name: 'English Education (NCE)', cutoff: '140+ (sample cycle)' },
      { name: 'Biology Education (NCE)', cutoff: '140+ (sample cycle)' },
      { name: 'Early Childhood Education (NCE)', cutoff: '130+ (sample cycle)' },
      { name: 'Economics Education (NCE)', cutoff: '140+ (sample cycle)' },
    ],
    admission: [
      { exam: 'UTME (JAMB)', requirement: 'Five O\'level credits including English Language and relevant subjects.' },
      { exam: 'Screening', requirement: 'Verification of uploaded O\'level results and UTME details.' },
    ],
    fees: [
      { label: 'Tuition (sample)', amount: '₦40,000 – ₦80,000 per session (varies by programme)', session: '2025/2026', source: 'Alvan Ikoku FCE official website', verifiedAt: 'Verified Dec 2026' },
    ],
    rating: 4.0,
    reviewsCount: 0,
    reviews: [],
  },
];

export function directionsUrl(institution: Institution): string {
  const query = encodeURIComponent(`${institution.name}, ${institution.address}`);
  return `https://www.google.com/maps/search/?api=1&query=${query}`;
}
