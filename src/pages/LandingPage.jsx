import { useState } from 'react';
import { FiArrowRight, FiShield, FiUsers, FiVideo } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import Footer from '../components/Footer.jsx';
import Navbar from '../components/Navbar.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const HERO_IMG = '/src/assets/images/hero_interview_studio_1797696275414.jpg';
const VIDEO_IMG = '/src/assets/images/feature_video_call_1797696276709.jpg';
const AI_IMG = '/src/assets/images/feature_ai_assist_1797696277199.jpg';
const COMMUNITY_IMG = '/src/assets/images/feature_community_1797696274325.jpg';

function FeatureImage({ src, alt, fallbackIcon: FallbackIcon }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className="w-full h-full bg-gradient-to-br from-[#eaf2fd] to-[#68a4f1]/25 flex items-center justify-center text-[#1f4591]">
        <FallbackIcon className="w-10 h-10" aria-hidden="true" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
    />
  );
}

const FEATURES = [
  {
    id: 'video',
    number: '01',
    title: 'Live Video Interviews',
    description:
      'Peer-to-peer WebRTC video calls with instant room links, camera and microphone controls, and real-time text and image messaging.',
    image: VIDEO_IMG,
    alt: 'Modern glass-walled interview booth set up for a live video session',
    icon: FiVideo,
  },
  {
    id: 'ai',
    number: '02',
    title: 'AI Interview Assistance',
    description:
      'Completely separate, role-protected AI assistants: tailored question generation for interviewers and private concept explanations for interviewees.',
    image: AI_IMG,
    alt: 'Minimalist white workspace desk with laptop and navy notebook for interview prep',
    icon: FiShield,
  },
  {
    id: 'community',
    number: '03',
    title: 'Interview Community',
    description:
      'Read real interview experiences from TCS, Infosys, Wipro, HCL, Accenture, and Cognizant, ask questions, and support fellow candidates.',
    image: COMMUNITY_IMG,
    alt: 'Software engineering students collaborating around a library table',
    icon: FiUsers,
  },
];

export default function LandingPage() {
  const { isAuthenticated, getDashboardPath } = useAuth();
  const [heroFailed, setHeroFailed] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#061e47]">
      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="bg-gradient-to-b from-[#f4f8fe] via-[#f4f8fe]/60 to-white border-b border-[#061e47]/5">
          <div className="max-w-6xl mx-auto px-5 sm:px-6 py-14 lg:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-center">
                <p className="text-xs font-semibold tracking-wider text-[#2b6ad0] mb-4">
                  Technical Interviews &amp; Peer Preparation
                </p>
                <h1 className="text-[clamp(2.4rem,4.4vw,3.75rem)] font-bold leading-[1.08] tracking-tight text-[#061e47]">
                  Connect. Interview. Grow.
                </h1>
                <p className="mt-5 text-base sm:text-lg leading-relaxed text-[#1f4591]/85 max-w-xl">
                  Your platform to connect with interviewers, practice technical interviews, and build confidence for your next opportunity.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <Link
                    to={isAuthenticated ? getDashboardPath() : '/register'}
                    className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#2b6ad0] hover:bg-[#1f4591] rounded-xl transition-colors whitespace-nowrap"
                  >
                    <span>Get Started</span>
                    <FiArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                  <Link
                    to="/community"
                    className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-[#1f4591] bg-white hover:bg-[#eaf2fd] border border-[#2b6ad0]/25 rounded-xl transition-colors whitespace-nowrap"
                  >
                    Explore Community
                  </Link>
                </div>

                <div className="mt-10 pt-6 border-t border-[#061e47]/10 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#1f4591]/80">
                  <span>WebRTC Video Calling</span>
                  <span aria-hidden="true">&middot;</span>
                  <span>Role-Separated AI</span>
                  <span aria-hidden="true">&middot;</span>
                  <span>Real-Time Room Chat</span>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="w-full h-72 sm:h-96 lg:h-full lg:min-h-[380px] rounded-2xl overflow-hidden border border-[#061e47]/10 bg-[#eaf2fd]">
                  {heroFailed ? (
                    <div className="w-full h-full bg-gradient-to-br from-[#061e47] via-[#1f4591] to-[#2b6ad0] flex items-center justify-center p-8 text-white">
                      <div className="text-center max-w-xs">
                        <FiVideo className="w-12 h-12 mx-auto mb-3 text-[#68a4f1]" aria-hidden="true" />
                        <p className="font-semibold text-lg">Live Technical Interviews</p>
                      </div>
                    </div>
                  ) : (
                    <img
                      src={HERO_IMG}
                      alt="Young Indian software engineer taking a video interview on a laptop in a bright Bengaluru office"
                      referrerPolicy="no-referrer"
                      onError={() => setHeroFailed(true)}
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Three Core Feature Cards */}
        <section className="max-w-6xl mx-auto px-5 sm:px-6 py-16 lg:py-22">
          <div className="max-w-xl mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#061e47]">
              Built for focused interview conversations
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#1f4591]/80 leading-relaxed">
              Everything interviewers and candidates need to run structured technical rounds without clutter.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {FEATURES.map((feature) => (
              <article
                key={feature.id}
                className="group rounded-2xl border border-[#061e47]/10 bg-white overflow-hidden flex flex-col transition-colors hover:border-[#2b6ad0]/35"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#f4f8fe]">
                  <FeatureImage
                    src={feature.image}
                    alt={feature.alt}
                    fallbackIcon={feature.icon}
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col">
                  <div className="text-xs font-mono font-medium text-[#2b6ad0] mb-2 tabular-nums">
                    {feature.number}.
                  </div>
                  <h3 className="text-lg font-bold text-[#061e47] tracking-tight">
                    {feature.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#1f4591]/80">
                    {feature.description}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
