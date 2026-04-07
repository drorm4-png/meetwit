export interface Profile {
  id: string;
  name: string;
  hebrewName: string;
  category: string;
  price: number;
  rating: number;
  reviews: number;
  avatar: string;
  bio: string;
  verified: boolean;
  responseRate: number;
  meetingsCompleted: number;
  description: string;
}

export interface Review {
  id: string;
  profileId: string;
  author: string;
  rating: number;
  text: string;
  date: string;
  avatar: string;
}

export interface Meeting {
  id: string;
  profileId: string;
  name: string;
  hebrewName: string;
  date: string;
  time: string;
  status: 'upcoming' | 'confirmed' | 'pending' | 'completed';
  price: number;
  avatar: string;
}

export interface Rating {
  id: string;
  meetingId: string;
  fromUserId: string;
  toUserId: string;
  fromUserName: string;
  toUserName: string;
  rating: number; // 1-5
  comment: string;
  createdAt: string;
  isRevealed: boolean; // true after both rated or 7 days passed
}

export interface CompletedMeeting {
  id: string;
  profileId: string;
  profileName: string;
  profileAvatar: string;
  date: string;
  time: string;
  price: number;
  completedAt: string;
  myRating: Rating | null;
  theirRating: Rating | null;
  blindWindowEnds: string; // ISO date, 7 days after completedAt
}

export const CATEGORIES = [
  { id: 'all', name: 'All', hebrewName: 'הכל' },
  { id: 'business', name: 'Business', hebrewName: 'עסקים' },
  { id: 'tech', name: 'Tech', hebrewName: 'טכנולוגיה' },
  { id: 'fitness', name: 'Fitness', hebrewName: 'כושר' },
  { id: 'music', name: 'Music', hebrewName: 'מוזיקה' },
  { id: 'cooking', name: 'Cooking', hebrewName: 'בישול' },
  { id: 'legal', name: 'Legal', hebrewName: 'משפט' },
  { id: 'career', name: 'Career', hebrewName: 'קריירה' },
];

export const PROFILES: Profile[] = [
  {
    id: '1',
    name: 'David Cohen',
    hebrewName: 'דוד כהן',
    category: 'business',
    price: 250,
    rating: 4.9,
    reviews: 127,
    avatar: '👨‍💼',
    bio: 'Startup founder with 10+ years in tech. Happy to mentor and discuss business strategy.',
    verified: true,
    responseRate: 98,
    meetingsCompleted: 312,
    description: 'מנהל פרויקטים בכיר עם ניסיון רחב בניהול סטארטאפים וחברות טק. מומחה בפיתוח עסקים וגיוס הון.',
  },
  {
    id: '2',
    name: 'Sarah Levi',
    hebrewName: 'שרה לוי',
    category: 'legal',
    price: 350,
    rating: 4.8,
    reviews: 89,
    avatar: '👩‍⚖️',
    bio: 'Senior lawyer specializing in corporate law and contracts. Available for consultations.',
    verified: true,
    responseRate: 96,
    meetingsCompleted: 156,
    description: 'עורכת דין בכירה עם התמחות בדיני חברות וחוזים. מספקת ייעוץ משפטי מקצועי.',
  },
  {
    id: '3',
    name: 'Michael Israeli',
    hebrewName: 'מיכאל ישראלי',
    category: 'tech',
    price: 180,
    rating: 4.7,
    reviews: 203,
    avatar: '👨‍💻',
    bio: 'Full-stack developer and tech lead. Help with coding challenges, architecture design, and technical interviews.',
    verified: true,
    responseRate: 94,
    meetingsCompleted: 428,
    description: 'מפתח מחשבים בעל ניסיון עם Node.js, React, Python ו-AWS. עוזר בתיקון באגים וייעוץ טכני.',
  },
  {
    id: '4',
    name: 'Nina Goldstein',
    hebrewName: 'נינה גולדשטיין',
    category: 'fitness',
    price: 120,
    rating: 4.9,
    reviews: 156,
    avatar: '👩‍🏫',
    bio: 'Certified fitness coach specializing in personal training and nutrition. Online sessions available.',
    verified: true,
    responseRate: 99,
    meetingsCompleted: 512,
    description: 'מאמנת כושר מוסמכת המתמחה בהדרכה ותזונה. מכינה תוכניות אימון מותאמות אישית.',
  },
  {
    id: '5',
    name: 'Alex Rozen',
    hebrewName: 'אלכס רוזן',
    category: 'music',
    price: 150,
    rating: 4.6,
    reviews: 78,
    avatar: '🎸',
    bio: 'Professional musician and guitar instructor. Teach all levels from beginner to advanced.',
    verified: false,
    responseRate: 92,
    meetingsCompleted: 234,
    description: 'מוזיקאי מקצועי המלמד גיטרה. מתעניין בלהעביר שיעורים אונליין לכל הרמות.',
  },
  {
    id: '6',
    name: 'Julia Segal',
    hebrewName: 'יוליה סגל',
    category: 'cooking',
    price: 130,
    rating: 4.8,
    reviews: 94,
    avatar: '👨‍🍳',
    bio: 'Chef with experience in Mediterranean and fusion cuisine. Cooking classes and consultations.',
    verified: true,
    responseRate: 97,
    meetingsCompleted: 267,
    description: 'שפחית מקצועית מתמחה במטבח ים-תיכוני. מלמדת בישול ומעצבת תפריטים.',
  },
  {
    id: '7',
    name: 'Daniel Mor',
    hebrewName: 'דניאל מור',
    category: 'career',
    price: 200,
    rating: 4.9,
    reviews: 142,
    avatar: '👔',
    bio: 'Career coach helping people with job search, interviews, and career transitions.',
    verified: true,
    responseRate: 98,
    meetingsCompleted: 387,
    description: 'מאמן קריירה המסייע בחיפוש עבודה, הכנה לראיונות וביצוע מעברים בקריירה.',
  },
  {
    id: '8',
    name: 'Omer Levi',
    hebrewName: 'עומר לוי',
    category: 'business',
    price: 220,
    rating: 4.7,
    reviews: 119,
    avatar: '📊',
    bio: 'Marketing strategist and growth consultant. Help scale your business.',
    verified: true,
    responseRate: 95,
    meetingsCompleted: 298,
    description: 'יועץ שיווק וגדילה המסייע בהרחבת עסקים. מומחה ב-SEO, SEM וקמפיינים ממומנים.',
  },
  {
    id: '9',
    name: 'Rachel Katz',
    hebrewName: 'רחל כץ',
    category: 'tech',
    price: 160,
    rating: 4.8,
    reviews: 167,
    avatar: '👩‍💻',
    bio: 'UX/UI Designer with 8+ years experience. Design consultations and feedback.',
    verified: true,
    responseRate: 96,
    meetingsCompleted: 334,
    description: 'מעצבת UX/UI בעלת ניסיון רחב. מעניקה פידבק על עיצובים ופרוטוטיפים.',
  },
];

export const REVIEWS: Review[] = [
  {
    id: 'r1',
    profileId: '1',
    author: 'Yosef Epstein',
    rating: 5,
    text: 'David was incredibly helpful! Very knowledgeable about startup funding and gave me actionable advice.',
    date: '2024-03-15',
    avatar: '👨',
  },
  {
    id: 'r2',
    profileId: '1',
    author: 'Miriam Shalom',
    rating: 5,
    text: 'Fantastic mentor. Answered all my questions about scaling and team building.',
    date: '2024-03-10',
    avatar: '👩',
  },
  {
    id: 'r3',
    profileId: '1',
    author: 'Itay Moran',
    rating: 4,
    text: 'Great insights on product strategy. Would definitely meet again.',
    date: '2024-03-05',
    avatar: '👨',
  },
  {
    id: 'r4',
    profileId: '2',
    author: 'Ben Nakash',
    rating: 5,
    text: 'Sarah provided excellent legal advice on our contracts. Very professional.',
    date: '2024-03-12',
    avatar: '👨',
  },
  {
    id: 'r5',
    profileId: '2',
    author: 'Limor Edri',
    rating: 5,
    text: 'Best legal consultation I ever had. Clear explanations and practical guidance.',
    date: '2024-03-08',
    avatar: '👩',
  },
  {
    id: 'r6',
    profileId: '3',
    author: 'Gal Nir',
    rating: 5,
    text: 'Michael helped me solve a critical bug in 20 minutes. Genius!',
    date: '2024-03-14',
    avatar: '👨',
  },
  {
    id: 'r7',
    profileId: '3',
    author: 'Shira Bashan',
    rating: 4,
    text: 'Great technical knowledge. Helped me understand system architecture better.',
    date: '2024-03-09',
    avatar: '👩',
  },
  {
    id: 'r8',
    profileId: '4',
    author: 'Ron Harel',
    rating: 5,
    text: 'Nina is amazing! Created a personalized workout plan for me.',
    date: '2024-03-13',
    avatar: '👨',
  },
  {
    id: 'r9',
    profileId: '4',
    author: 'Noa Fishman',
    rating: 5,
    text: 'Very professional and motivating. Got me back on track with fitness.',
    date: '2024-03-07',
    avatar: '👩',
  },
];

export const MOCK_MEETINGS: Meeting[] = [
  {
    id: 'm1',
    profileId: '1',
    name: 'David Cohen',
    hebrewName: 'דוד כהן',
    date: '2024-04-15',
    time: '14:00',
    status: 'confirmed',
    price: 250,
    avatar: '👨‍💼',
  },
  {
    id: 'm2',
    profileId: '3',
    name: 'Michael Israeli',
    hebrewName: 'מיכאל ישראלי',
    date: '2024-04-18',
    time: '16:00',
    status: 'confirmed',
    price: 180,
    avatar: '👨‍💻',
  },
  {
    id: 'm3',
    profileId: '4',
    name: 'Nina Goldstein',
    hebrewName: 'נינה גולדשטיין',
    date: '2024-04-10',
    time: '10:00',
    status: 'completed',
    price: 120,
    avatar: '👩‍🏫',
  },
];

export const MOCK_COMPLETED_MEETINGS: CompletedMeeting[] = [
  {
    id: 'c1',
    profileId: '1',
    profileName: 'David Cohen',
    profileAvatar: '👨‍💼',
    date: '2024-03-20',
    time: '14:00',
    price: 250,
    completedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    myRating: {
      id: 'r1',
      meetingId: 'c1',
      fromUserId: 'current-user',
      toUserId: '1',
      fromUserName: 'You',
      toUserName: 'David Cohen',
      rating: 5,
      comment: 'Excellent mentor! Very helpful with startup strategy.',
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      isRevealed: true,
    },
    theirRating: {
      id: 'r1-reply',
      meetingId: 'c1',
      fromUserId: '1',
      toUserId: 'current-user',
      fromUserName: 'David Cohen',
      toUserName: 'You',
      rating: 5,
      comment: 'Great to work with, very engaged!',
      createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      isRevealed: true,
    },
    blindWindowEnds: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'c2',
    profileId: '3',
    profileName: 'Michael Israeli',
    profileAvatar: '👨‍💻',
    date: '2024-04-05',
    time: '16:00',
    price: 180,
    completedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    myRating: {
      id: 'r2',
      meetingId: 'c2',
      fromUserId: 'current-user',
      toUserId: '3',
      fromUserName: 'You',
      toUserName: 'Michael Israeli',
      rating: 4,
      comment: 'Helped me debug a tricky issue. Very knowledgeable.',
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      isRevealed: false,
    },
    theirRating: null,
    blindWindowEnds: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'c3',
    profileId: '4',
    profileName: 'Nina Goldstein',
    profileAvatar: '👩‍🏫',
    date: '2024-04-02',
    time: '10:00',
    price: 120,
    completedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    myRating: null,
    theirRating: {
      id: 'r3-reply',
      meetingId: 'c3',
      fromUserId: '4',
      toUserId: 'current-user',
      fromUserName: 'Nina Goldstein',
      toUserName: 'You',
      rating: 5,
      comment: 'Great student, very motivated!',
      createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
      isRevealed: false,
    },
    blindWindowEnds: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'c4',
    profileId: '2',
    profileName: 'Sarah Levi',
    profileAvatar: '👩‍⚖️',
    date: '2024-03-25',
    time: '11:00',
    price: 350,
    completedAt: new Date(Date.now() - 13 * 24 * 60 * 60 * 1000).toISOString(),
    myRating: null,
    theirRating: null,
    blindWindowEnds: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

export function getProfileById(id: string): Profile | undefined {
  return PROFILES.find((p) => p.id === id);
}

export function getReviewsByProfileId(profileId: string): Review[] {
  return REVIEWS.filter((r) => r.profileId === profileId);
}

export function getProfilesByCategory(category: string): Profile[] {
  if (category === 'all') {
    return PROFILES;
  }
  return PROFILES.filter((p) => p.category === category);
}

export function isRatingRevealed(meeting: CompletedMeeting): boolean {
  // Revealed if both parties have rated
  if (meeting.myRating && meeting.theirRating) {
    return true;
  }

  // Revealed if 7 days have passed
  const now = new Date();
  const blindWindowEnd = new Date(meeting.blindWindowEnds);
  return now >= blindWindowEnd;
}

export function getRatingsByUserId(userId: string): CompletedMeeting[] {
  return MOCK_COMPLETED_MEETINGS.filter(
    (m) => m.profileId === userId || (m.myRating?.toUserId === userId)
  );
}

export function saveMeetingRating(
  meetingId: string,
  rating: number,
  comment: string
): void {
  const ratings = JSON.parse(
    localStorage.getItem('meetwit_ratings') || '[]'
  ) as Rating[];

  const meeting = MOCK_COMPLETED_MEETINGS.find((m) => m.id === meetingId);
  if (!meeting) return;

  const newRating: Rating = {
    id: `rating-${Date.now()}`,
    meetingId,
    fromUserId: 'current-user',
    toUserId: meeting.profileId,
    fromUserName: 'You',
    toUserName: meeting.profileName,
    rating,
    comment,
    createdAt: new Date().toISOString(),
    isRevealed: false,
  };

  ratings.push(newRating);
  localStorage.setItem('meetwit_ratings', JSON.stringify(ratings));

  // Update the meeting
  meeting.myRating = newRating;
}
