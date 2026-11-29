'use client';

import React, { useState } from 'react';
import RadioSearch from '@/components/RadioSearch';
import BookmarksPanel from '@/components/bookmarks/BookmarksPanel';
import { usePlayer } from '@/context/PlayerContext';
import styles from './page.module.css';

export default function Home() {
  const { bookmarks } = usePlayer();
  const [view, setView] = useState<'search' | 'bookmarks'>('search');

  const viewToggle = (
    <div className={styles.viewToggle}>
      <button
        className={`${styles.toggleButton} ${view === 'search' ? styles.active : ''}`}
        onClick={() => setView('search')}
      >
        Search
      </button>
      <button
        className={`${styles.toggleButton} ${view === 'bookmarks' ? styles.active : ''}`}
        onClick={() => setView('bookmarks')}
      >
        Bookmarks ({bookmarks.length})
      </button>
    </div>
  );

  return (
    <main className={styles.main}>
      {/* Hero Banner Section */}
      <div className={styles.hero}>
        <img 
          src="/logo.png" 
          alt="CyanCast Logo" 
          className={styles.logo}
        />
      </div>

      <p className={styles.tagline}>
        Stream the vibe. Feel the beat.
      </p>

      {view === 'search' ? (
        <RadioSearch controls={viewToggle} />
      ) : (
        <>
          {viewToggle}
          <BookmarksPanel />
        </>
      )}

    </main>
  );
}
