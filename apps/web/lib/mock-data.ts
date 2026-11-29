import {
  Setting,
  HomePageContent,
  AboutPageContent,
  ContactPageContent,
  GalleryCategory,
  GalleryItem,
  TeamMember,
  Testimonial,
  Artist,
  Manager,
  Counter,
  UpcomingProject,
  MediaAsset,
  EnquiryRecord,
  Track,
  MovieItem,
  MusicItem,
} from "@music-label/shared";

// ==========================================
// Seed Data for Music Label: "ONE ROOF ENTERTAINMENT"
// Exact Content from Website Content.ini
// ==========================================

export const initialSettings: Setting = {
  siteName: "One Roof Entertainment",
  logoUrl: "/logo-icon.png",
  tagline: "Tamil Movies, Music & Digital Entertainment",
  bookingEmail: "oneroofentertainment2025@gmail.com",
  bookingPhone: "+91 98765 43210",
  address: "Tamil Nadu, India",
  footerText:
    "Tamil movies, devotional and independent music, and the people who help artists release, protect and grow their work.",
  theme: "white",
  socialLinks: {
    instagram: "https://instagram.com/oneroofentertainment",
    youtube: "https://youtube.com/@oneroofentertainment",
    facebook: "https://facebook.com/oneroofentertainment",
    spotify: "https://open.spotify.com",
    soundcloud: "https://soundcloud.com",
  },
};

export const initialCounters: Counter[] = [
  { id: "cnt-1", label: "Songs Released", value: 50, suffix: "+", order: 1 },
  { id: "cnt-2", label: "Movies & Videos", value: 10, suffix: "+", order: 2 },
  { id: "cnt-3", label: "Artists & Creators", value: 25, suffix: "+", order: 3 },
  { id: "cnt-4", label: "Digital Listeners", value: 1, suffix: "M+", order: 4 },
];

export const initialHomeContent: HomePageContent = {
  hero: {
    headline: "WHERE TAMIL MUSIC MEETS CINEMA",
    subheadline: "TAMIL MOVIES · MUSIC · DIGITAL ENTERTAINMENT",
    tagline:
      "Tamil movies, devotional and independent music, and the people who help artists release, protect and grow their work.",
    introText:
      "We make Tamil movies, comedy and music, and we help artists put their own songs out into the world. Distribution, copyright, YouTube and visuals, handled by one team under one roof.",
    featuredVideoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    ctaPrimaryText: "Meet Our Artists",
    ctaSecondaryText: "Watch on YouTube",
  },
  aboutTeaser: {
    heading: "EVERYTHING AN ARTIST NEEDS, IN ONE PLACE",
    bio: "Most artists end up chasing a distributor, an editor, a poster designer and someone who \"knows YouTube\". We started One Roof so you could deal with one team instead. We release your song, protect it from re-uploads, shoot the video and push it on our own channel.",
    imageUrl:
      "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?q=80&w=1200&auto=format&fit=crop",
    buttonText: "Read Our Story",
  },
};

export const initialAboutContent: AboutPageContent = {
  artistName: "ONE ROOF ENTERTAINMENT",
  headline: "BUILT FOR ARTISTS TIRED OF RUNNING BETWEEN DOORS",
  fullBio:
    "One Roof started when we kept hearing the same complaint from Tamil singers and filmmakers. One person uploaded the song, another made the poster, someone else \"handled\" YouTube, and nobody could say where the money went. So we put all of it under one roof. Today we release movies and music on our own channel, distribute songs to every major app, look after copyright for our artists and make the visuals that go with each release.",
  mission:
    "To help Tamil artists release their work properly, keep the credit and the earnings, and reach the people it was made for.",
  collageImages: [
    "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=1000&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=1000&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?q=80&w=1000&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?q=80&w=1000&auto=format&fit=crop",
  ],
};

export const initialContactContent: ContactPageContent = {
  headline: "LET'S WORK TOGETHER",
  subheadline: "MUSIC RELEASES, MOVIES, COPYRIGHT & BRAND ENQUIRIES",
  instructions:
    "Want to release a song, put out a film, sort out a copyright claim or work with us on a brand video? Call, WhatsApp or fill in the form. A real person replies within 24 hours.",
};

// ==========================================
// Centralized Tracks
// ==========================================
export const initialTracks: Track[] = [
  {
    id: "track-1",
    number: "01",
    title: "Murugan Thiruvarul",
    artist: "S. Balasubramanian",
    album: "One Roof Devotional",
    duration: "3:45",
    audioUrl: "/audio/track-1.mp3",
    coverUrl:
      "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=800&auto=format&fit=crop",
    badge: "Devotional",
    badgeColor: "bg-[#E51E2B]",
    description: "A Murugan song for Thaipusam, sung with live nadaswaram and thavil.",
    order: 1,
  },
  {
    id: "track-2",
    number: "02",
    title: "Kanden Unnai",
    artist: "Karthik Raja & Shreya",
    album: "One Roof Originals",
    duration: "4:12",
    audioUrl: "/audio/track-2.mp3",
    coverUrl:
      "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=800&auto=format&fit=crop",
    badge: "Melody",
    badgeColor: "bg-black",
    description: "Soulful acoustic Tamil romantic melody with live violin strings and warm harmonies.",
    order: 2,
  },
  {
    id: "track-3",
    number: "03",
    title: "Oor Kuruvi",
    artist: "Muthu & Team",
    album: "Gramathu Isai Vol. 1",
    duration: "3:20",
    audioUrl: "/audio/track-3.mp3",
    coverUrl:
      "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?q=80&w=800&auto=format&fit=crop",
    badge: "Folk",
    badgeColor: "bg-[#997d21]",
    description: "Vibrant native Tamil folk track celebrating festival rhythm and harvest joy.",
    order: 3,
  },
  {
    id: "track-4",
    number: "04",
    title: "Vetri Namadhe",
    artist: "Dharshan",
    album: "Rise Up Tamil",
    duration: "3:10",
    audioUrl: "/audio/track-4.mp3",
    coverUrl:
      "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=800&auto=format&fit=crop",
    badge: "Motivational",
    badgeColor: "bg-zinc-700",
    description: "High-energy motivational Tamil anthem for youth and dreamers.",
    order: 4,
  },
];

export const initialArtists: Artist[] = [
  {
    id: "art-1",
    name: "Devotional Voices",
    genre: "Devotional",
    photoUrl:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=800&auto=format&fit=crop",
    spotifyUrl: "https://open.spotify.com",
    audioUrl: "/audio/track-1.mp3",
    featuredTrackTitle: "Murugan Thiruvarul",
    order: 1,
  },
  {
    id: "art-2",
    name: "Acoustic Melody Collective",
    genre: "Melody",
    photoUrl:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=800&auto=format&fit=crop",
    spotifyUrl: "https://open.spotify.com",
    audioUrl: "/audio/track-2.mp3",
    featuredTrackTitle: "Kanden Unnai",
    order: 2,
  },
  {
    id: "art-3",
    name: "Gramathu Beats",
    genre: "Folk",
    photoUrl:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=800&auto=format&fit=crop",
    spotifyUrl: "https://open.spotify.com",
    audioUrl: "/audio/track-3.mp3",
    featuredTrackTitle: "Oor Kuruvi",
    order: 3,
  },
  {
    id: "art-4",
    name: "Youth Anthem Crew",
    genre: "Motivational",
    photoUrl:
      "https://images.unsplash.com/photo-1517841905240-472988babdf9?q=80&w=800&auto=format&fit=crop",
    spotifyUrl: "https://open.spotify.com",
    audioUrl: "/audio/track-4.mp3",
    featuredTrackTitle: "Vetri Namadhe",
    order: 4,
  },
];

export const initialManagers: Manager[] = [
  {
    id: "mgr-1",
    name: "Founder & Director",
    role: "Founder & Managing Director",
    bio: "Started One Roof to give Tamil artists one place to release and grow. Picks every song and film we put out.",
    photoUrl:
      "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=800&auto=format&fit=crop",
    order: 1,
  },
  {
    id: "mgr-2",
    name: "Head of Music",
    role: "Head of Music & Distribution",
    bio: "Looks after every release from upload to royalty report, and makes sure no one else earns from our artists' work.",
    photoUrl:
      "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?q=80&w=800&auto=format&fit=crop",
    order: 2,
  },
];

export const initialUpcomingProjects: UpcomingProject[] = [
  {
    id: "proj-1",
    title: "Murugan devotional Album",
    releaseDate: "Thai 2027",
    category: "Devotional Album",
    coverUrl:
      "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=800&auto=format&fit=crop",
    description: "Special devotional songs for Thaipusam, featuring live nadaswaram and traditional thavil.",
    order: 1,
  },
  {
    id: "proj-2",
    title: "Kalyana Galatta (Feature Film)",
    releaseDate: "Summer 2027",
    category: "Tamil Movie",
    coverUrl:
      "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?q=80&w=800&auto=format&fit=crop",
    description: "A full-length family comedy celebrating town relationships, lively humor, and music.",
    order: 2,
  },
  {
    id: "proj-3",
    title: "Kanave Kanave (Single)",
    releaseDate: "Coming Soon",
    category: "Independent Single",
    coverUrl:
      "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=800&auto=format&fit=crop",
    description: "A fresh independent single from upcoming Tamil songwriters and indie vocalists.",
    order: 3,
  },
];

// Testimonials: hidden by default until client quotes are provided, as requested in section 2
export const initialTestimonials: Testimonial[] = [];

export const initialGalleryCategories: GalleryCategory[] = [
  { id: "cat-all", name: "All", slug: "all", order: 1 },
  { id: "cat-film", name: "Film Shoots", slug: "film", order: 2 },
  { id: "cat-studio", name: "Recording Sessions", slug: "studio", order: 3 },
  { id: "cat-events", name: "Events & Launches", slug: "events", order: 4 },
  { id: "cat-posters", name: "Posters & Album Art", slug: "posters", order: 5 },
];

export const initialGalleryItems: GalleryItem[] = [
  {
    id: "gal-1",
    categoryId: "cat-studio",
    title: "Devotional Song Vocal Tracking Session",
    order: 1,
    media: {
      id: "med-1",
      kind: "image",
      source: "upload",
      url: "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?q=80&w=1400&auto=format&fit=crop",
      title: "Devotional Song Vocal Tracking Session",
      alt: "Recording session in studio control room",
      width: 1400,
      height: 933,
    },
  },
  {
    id: "gal-2",
    categoryId: "cat-film",
    title: "On Set for Tamil Comedy Feature",
    order: 2,
    media: {
      id: "med-2",
      kind: "image",
      source: "upload",
      url: "https://images.unsplash.com/photo-1485846234645-a62644f84728?q=80&w=1400&auto=format&fit=crop",
      title: "On Set for Tamil Comedy Feature",
      alt: "Film shoot with cinema camera on location",
      width: 1400,
      height: 933,
    },
  },
  {
    id: "gal-3",
    categoryId: "cat-studio",
    title: "Live Nadaswaram & Acoustic Tracking",
    order: 3,
    media: {
      id: "med-3",
      kind: "image",
      source: "upload",
      url: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=1400&auto=format&fit=crop",
      title: "Live Nadaswaram & Acoustic Tracking",
      alt: "Musicians recording acoustic instruments in studio",
      width: 1400,
      height: 933,
    },
  },
  {
    id: "gal-4",
    categoryId: "cat-events",
    title: "Music Audio Launch & First Look Ceremony",
    order: 4,
    media: {
      id: "med-4",
      kind: "image",
      source: "upload",
      url: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?q=80&w=1400&auto=format&fit=crop",
      title: "Music Audio Launch & First Look Ceremony",
      alt: "Audio launch celebration on stage",
      width: 1400,
      height: 933,
    },
  },
  {
    id: "gal-5",
    categoryId: "cat-posters",
    title: "Thaipusam Special Album Poster Art",
    order: 5,
    media: {
      id: "med-5",
      kind: "image",
      source: "upload",
      url: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1400&auto=format&fit=crop",
      title: "Thaipusam Special Album Poster Art",
      alt: "Designed album artwork poster",
      width: 1400,
      height: 933,
    },
  },
  {
    id: "gal-6",
    categoryId: "cat-film",
    title: "Behind the Scenes Camera Setup",
    order: 6,
    media: {
      id: "med-6",
      kind: "image",
      source: "upload",
      url: "https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?q=80&w=1400&auto=format&fit=crop",
      title: "Behind the Scenes Camera Setup",
      alt: "Cinematographer setting up lighting and rig",
      width: 1400,
      height: 933,
    },
  },
  {
    id: "gal-7",
    categoryId: "cat-events",
    title: "Artist Felicitation & YouTube Silver Creator Event",
    order: 7,
    media: {
      id: "med-7",
      kind: "image",
      source: "upload",
      url: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=1400&auto=format&fit=crop",
      title: "Artist Felicitation & YouTube Silver Creator Event",
      alt: "Team celebrating milestones together",
      width: 1400,
      height: 933,
    },
  },
  {
    id: "gal-8",
    categoryId: "cat-posters",
    title: "Feature Film Theatrical First Look Poster",
    order: 8,
    media: {
      id: "med-8",
      kind: "image",
      source: "upload",
      url: "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?q=80&w=1400&auto=format&fit=crop",
      title: "Feature Film Theatrical First Look Poster",
      alt: "Movie promotional poster design",
      width: 1400,
      height: 933,
    },
  },
];

export const initialTeamMembers: TeamMember[] = [
  {
    id: "tm-1",
    name: "Founder & Director",
    role: "Founder & Managing Director",
    bio: "Started One Roof to give Tamil artists one place to release, distribute, and protect their work.",
    photoUrl:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=600&auto=format&fit=crop",
    order: 1,
  },
  {
    id: "tm-2",
    name: "Head of Music",
    role: "Head of Music & Distribution",
    bio: "Looks after digital streaming, Content ID protection, and global publishing across all platforms.",
    photoUrl:
      "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=600&auto=format&fit=crop",
    order: 2,
  },
];

export const initialEnquiries: EnquiryRecord[] = [];

export const initialMovies: MovieItem[] = [
  {
    id: "mov-1",
    title: "Kalyana Galatta",
    description:
      "A hilarious village wedding comedy where a missing gift creates endless family confusion, witty counters, and unexpected romance.",
    youtubeUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    thumbnailUrl:
      "https://images.unsplash.com/photo-1485846234645-a62644f84728?q=80&w=1200&auto=format&fit=crop",
    director: "Dir. S. Kumar",
    year: "2026",
    duration: "2h 05m",
    featured: true,
    order: 1,
    createdAt: "2026-01-15T00:00:00Z",
  },
  {
    id: "mov-2",
    title: "Veettu Kili",
    description:
      "An emotional family drama about bonding, relationships, and standing together through life's unexpected turns.",
    youtubeUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    thumbnailUrl:
      "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=1200&auto=format&fit=crop",
    director: "Dir. R. Selvam",
    year: "2026",
    duration: "1h 48m",
    featured: true,
    order: 2,
    createdAt: "2026-02-10T00:00:00Z",
  },
  {
    id: "mov-3",
    title: "Madurai Veedhi",
    description:
      "An action drama following three loyal friends navigating friendship, loyalty, and street rivalries in the heart of Madurai.",
    youtubeUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    thumbnailUrl:
      "https://images.unsplash.com/photo-1539185441755-769473a23570?q=80&w=1200&auto=format&fit=crop",
    director: "Dir. M. Pandian",
    year: "2025",
    duration: "2h 12m",
    featured: false,
    order: 3,
    createdAt: "2026-03-05T00:00:00Z",
  },
  {
    id: "mov-4",
    title: "Sirithu Vaazha Vendum",
    description:
      "A feel-good full-length comedy packed with rib-tickling humor, vibrant village life, and unforgettable characters.",
    youtubeUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    thumbnailUrl:
      "https://images.unsplash.com/photo-1507838153414-b4b713384a76?q=80&w=1200&auto=format&fit=crop",
    director: "Dir. K. Ramesh",
    year: "2026",
    duration: "1h 35m",
    featured: false,
    order: 4,
    createdAt: "2026-03-20T00:00:00Z",
  },
  {
    id: "mov-5",
    title: "Thaayum Naanum (Short Film)",
    description:
      "A moving short film exploring the quiet sacrifices and unconditional love of a mother in a changing modern world.",
    youtubeUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    thumbnailUrl:
      "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?q=80&w=1200&auto=format&fit=crop",
    director: "Dir. A. Vignesh",
    year: "2026",
    duration: "32m",
    featured: false,
    order: 5,
    createdAt: "2026-04-02T00:00:00Z",
  },
];

export const initialMusicItems: MusicItem[] = [
  {
    id: "mus-1",
    title: "Murugan Thiruvarul",
    artist: "S. Balasubramanian",
    description: "Devotional Thaipusam song performed with live traditional thavil and nadaswaram.",
    thumbnailUrl:
      "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=800&auto=format&fit=crop",
    audioUrl: "/audio/track-1.mp3",
    duration: "3:45",
    genre: "Devotional",
    year: "2026",
    spotifyUrl: "https://open.spotify.com",
    soundcloudUrl: "https://soundcloud.com",
    appleMusicUrl: "https://music.apple.com",
    youtubeUrl: "https://youtube.com/@oneroofentertainment",
    featured: true,
    order: 1,
    createdAt: "2026-01-10T00:00:00Z",
  },
  {
    id: "mus-2",
    title: "Kanden Unnai",
    artist: "Karthik Raja & Shreya",
    description: "Melodious acoustic Tamil romantic single with gentle acoustic guitars and violins.",
    thumbnailUrl:
      "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=800&auto=format&fit=crop",
    audioUrl: "/audio/track-2.mp3",
    duration: "4:12",
    genre: "Melody",
    year: "2026",
    spotifyUrl: "https://open.spotify.com",
    soundcloudUrl: "https://soundcloud.com",
    appleMusicUrl: "https://music.apple.com",
    youtubeUrl: "https://youtube.com/@oneroofentertainment",
    featured: true,
    order: 2,
    createdAt: "2026-01-22T00:00:00Z",
  },
  {
    id: "mus-3",
    title: "Oor Kuruvi",
    artist: "Muthu & Team",
    description: "Energetic Tamil rural folk celebration recorded with authentic parai and folk percussion.",
    thumbnailUrl:
      "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?q=80&w=800&auto=format&fit=crop",
    audioUrl: "/audio/track-3.mp3",
    duration: "3:20",
    genre: "Folk",
    year: "2025",
    spotifyUrl: "https://open.spotify.com",
    soundcloudUrl: "https://soundcloud.com",
    appleMusicUrl: "https://music.apple.com",
    youtubeUrl: "https://youtube.com/@oneroofentertainment",
    featured: true,
    order: 3,
    createdAt: "2026-02-05T00:00:00Z",
  },
  {
    id: "mus-4",
    title: "Vetri Namadhe",
    artist: "Dharshan",
    description: "Inspirational Tamil track driving motivation, perseverance, and confidence.",
    thumbnailUrl:
      "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=800&auto=format&fit=crop",
    audioUrl: "/audio/track-4.mp3",
    duration: "3:10",
    genre: "Motivational",
    year: "2026",
    spotifyUrl: "https://open.spotify.com",
    soundcloudUrl: "https://soundcloud.com",
    appleMusicUrl: "https://music.apple.com",
    youtubeUrl: "https://youtube.com/@oneroofentertainment",
    featured: false,
    order: 4,
    createdAt: "2026-02-18T00:00:00Z",
  },
  {
    id: "mus-5",
    title: "Thendral Thottu Ponaal (Film Song)",
    artist: "One Roof Studios",
    description: "Cinematic soundtrack version composed for feature film audio launch.",
    thumbnailUrl:
      "https://images.unsplash.com/photo-1507838153414-b4b713384a76?q=80&w=800&auto=format&fit=crop",
    audioUrl: "/audio/acoustic-feed.mp3",
    duration: "4:30",
    genre: "Film Songs",
    year: "2025",
    spotifyUrl: "https://open.spotify.com",
    soundcloudUrl: "https://soundcloud.com",
    appleMusicUrl: "https://music.apple.com",
    youtubeUrl: "https://youtube.com/@oneroofentertainment",
    featured: false,
    order: 5,
    createdAt: "2026-03-01T00:00:00Z",
  },
];

// Single in-memory mock store
class MockDatabase {
  settings: Setting = { ...initialSettings };
  counters: Counter[] = [...initialCounters];
  homeContent: HomePageContent = { ...initialHomeContent };
  aboutContent: AboutPageContent = { ...initialAboutContent };
  contactContent: ContactPageContent = { ...initialContactContent };
  tracks: Track[] = [...initialTracks];
  artists: Artist[] = [...initialArtists];
  managers: Manager[] = [...initialManagers];
  upcomingProjects: UpcomingProject[] = [...initialUpcomingProjects];
  testimonials: Testimonial[] = [...initialTestimonials];
  galleryCategories: GalleryCategory[] = [...initialGalleryCategories];
  galleryItems: GalleryItem[] = [...initialGalleryItems];
  teamMembers: TeamMember[] = [...initialTeamMembers];
  enquiries: EnquiryRecord[] = [...initialEnquiries];
  movies: MovieItem[] = [...initialMovies];
  musicItems: MusicItem[] = [...initialMusicItems];
}

declare global {
  var __mockDb: MockDatabase | undefined;
}

export const db: MockDatabase = global.__mockDb ?? new MockDatabase();
if (!db.settings.theme) {
  db.settings.theme = "white";
}
if (!db.movies) {
  db.movies = [...initialMovies];
}
if (!db.musicItems) {
  db.musicItems = [...initialMusicItems];
}
global.__mockDb = db;
