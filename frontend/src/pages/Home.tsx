import { useState, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const CITIES = ['Mumbai', 'Bangalore', 'Delhi NCR', 'Pune', 'Hyderabad', 'Chennai'];

const HERO_IMAGES = [
  'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1920&q=80',
  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1920&q=80',
  'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=1920&q=80',
  'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=1920&q=80',
  'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=1920&q=80',
  'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1920&q=80',
  'https://images.unsplash.com/photo-1583608205776-bfd35f0d9f83?w=1920&q=80',
  'https://images.unsplash.com/photo-1605146769289-440113cc3d00?w=1920&q=80',
];

export default function Home() {
  const [searchLocation, setSearchLocation] = useState('');
  const navigate = useNavigate();
  const { user } = useAuth();
  const heroImage = useMemo(() => HERO_IMAGES[Math.floor(Math.random() * HERO_IMAGES.length)], []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchLocation) params.set('location', searchLocation);
    navigate(`/listings?${params.toString()}`);
  };

  const handleCityClick = (city: string) => {
    navigate(`/listings?location=${encodeURIComponent(city)}`);
  };

  return (
    <div>
      {/* Hero — full viewport, dark bg, tight content */}
      <section className="relative min-h-[92vh] flex items-center justify-center bg-gray-950 overflow-hidden">
        {/* Background image */}
        <img
          src={heroImage}
          alt=""
          className="absolute inset-0 w-full h-full object-cover"
        />
        {/* Dark overlay */}
        <div className="absolute inset-0 bg-black/50" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-black/40 to-black/70" />

        <div className="relative z-10 max-w-2xl mx-auto px-6 text-center">
          <p className="text-indigo-400 text-sm font-medium tracking-widest uppercase mb-4">
            India's Property Platform
          </p>
          <h1 className="text-5xl sm:text-6xl font-bold text-white leading-[1.1] tracking-tight">
            Find your next<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">
              perfect home
            </span>
          </h1>
          <p className="mt-5 text-gray-400 text-lg max-w-md mx-auto leading-relaxed">
            Buy, rent, or list properties across India's top cities. Simple, direct, no middlemen.
          </p>

          {/* Search */}
          <form onSubmit={handleSearch} className="mt-10">
            <div className="flex items-center bg-white/10 backdrop-blur-sm border border-white/10 rounded-xl overflow-hidden transition-all focus-within:border-indigo-500/50 focus-within:bg-white/[0.12]">
              <svg className="ml-4 w-5 h-5 text-gray-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
              </svg>
              <input
                type="text"
                placeholder="City, locality or landmark..."
                value={searchLocation}
                onChange={(e) => setSearchLocation(e.target.value)}
                className="flex-1 bg-transparent px-3 py-4 text-white placeholder-gray-500 focus:outline-none"
              />
              <button
                type="submit"
                className="m-1.5 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium rounded-lg transition-colors"
              >
                Search
              </button>
            </div>
          </form>

          {/* City pills */}
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {CITIES.map((city) => (
              <button
                key={city}
                onClick={() => handleCityClick(city)}
                className="text-xs px-3 py-1.5 text-gray-400 hover:text-white border border-white/10 hover:border-white/25 rounded-full transition-colors"
              >
                {city}
              </button>
            ))}
          </div>

          {/* Auth CTA */}
          {!user && (
            <div className="mt-12 flex justify-center gap-3">
              <Link
                to="/register"
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium rounded-lg transition-colors"
              >
                Get Started
              </Link>
              <Link
                to="/login"
                className="px-5 py-2.5 text-gray-300 hover:text-white text-sm font-medium rounded-lg border border-white/10 hover:border-white/25 transition-colors"
              >
                Sign In
              </Link>
            </div>
          )}
        </div>

        {/* Scroll hint */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
          <svg className="w-5 h-5 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 14l-7 7m0 0l-7-7" />
          </svg>
        </div>
      </section>

      {/* Stats — compact, inline with dark-to-light transition */}
      <section className="bg-gray-950 border-t border-white/5">
        <div className="max-w-4xl mx-auto px-6 py-10 grid grid-cols-4 gap-6 text-center">
          {[
            ['500+', 'Properties'],
            ['200+', 'Agents'],
            ['6+', 'Cities'],
            ['1K+', 'Seekers'],
          ].map(([val, label]) => (
            <div key={label}>
              <div className="text-2xl font-bold text-white">{val}</div>
              <div className="text-xs text-gray-500 mt-0.5">{label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="bg-gray-950 border-t border-white/5">
        <div className="max-w-5xl mx-auto px-6 py-16">
          <p className="text-indigo-400 text-xs font-medium tracking-widest uppercase text-center mb-2">Simple Process</p>
          <h2 className="text-2xl font-bold text-white text-center mb-10">How it works</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                step: '01',
                title: 'Search',
                desc: 'Browse listings by city, BHK, price, or property type.',
                icon: (
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
                  </svg>
                ),
              },
              {
                step: '02',
                title: 'Compare',
                desc: 'View details, photos, and filter to find the best match.',
                icon: (
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zm0 9.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zm9.75-9.75A2.25 2.25 0 0115.75 3.75H18a2.25 2.25 0 012.25 2.25v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zm0 9.75a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 15.75V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
                  </svg>
                ),
              },
              {
                step: '03',
                title: 'Connect',
                desc: 'Send an enquiry directly to the agent. No middlemen.',
                icon: (
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z" />
                  </svg>
                ),
              },
            ].map((f) => (
              <div key={f.step} className="bg-white/5 border border-white/10 rounded-xl p-6 text-center hover:bg-white/[0.08] transition-colors">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-indigo-600/20 text-indigo-400 mb-4">
                  {f.icon}
                </div>
                <h3 className="text-sm font-semibold text-white mb-1.5">{f.title}</h3>
                <p className="text-xs text-gray-400 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA + Footer combined */}
      <footer className="bg-gray-950 border-t border-white/5">
        <div className="max-w-5xl mx-auto px-6 py-12 text-center">
          <h2 className="text-xl font-bold text-white">Ready to explore?</h2>
          <p className="text-gray-400 text-sm mt-2 mb-6">Find your dream property in minutes.</p>
          <Link
            to="/listings"
            className="inline-block px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium rounded-lg transition-colors"
          >
            Browse Properties
          </Link>
          <div className="mt-10 pt-6 border-t border-white/5 flex justify-between items-center">
            <span className="text-sm font-semibold text-white">ThePropertist</span>
            <span className="text-xs text-gray-600">&copy; {new Date().getFullYear()}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
