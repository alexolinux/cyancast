'use client';

import React, { useState, useEffect } from 'react';
import { Station, usePlayer } from '@/context/PlayerContext';
import StationCard from '@/components/StationCard';
import styles from './BookmarksPanel.module.css';

export default function BookmarksPanel() {
  const { bookmarks, toggleBookmark, currentStation, isPlaying } = usePlayer();
  const [isClient, setIsClient] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setIsClient(true);
  }, []);

  // Handle potential errors in the bookmark loading
  useEffect(() => {
    if (typeof window !== 'undefined' && localStorage) {
      try {
        // Validate that bookmarks are properly formatted
        if (bookmarks && !Array.isArray(bookmarks)) {
          setError('Error loading bookmarks');
        }
      } catch (err) {
        setError('Error loading bookmarks');
        console.error('Bookmark loading error:', err);
      }
    }
  }, [bookmarks]);

  if (!isClient) {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.loadingSpinner}></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.emptyState}>
        <div className={styles.emptyIcon}>⚠️</div>
        <h3>Error Loading Bookmarks</h3>
        <p>{error}</p>
        <button 
          onClick={() => setError(null)}
          className={styles.retryButton}
        >
          Retry
        </button>
      </div>
    );
  }

  if (bookmarks.length === 0) {
    return (
      <div className={styles.emptyState}>
        <div className={styles.emptyIcon}>🔖</div>
        <h3>No bookmarks yet</h3>
        <p>Bookmark your favorite stations to see them here</p>
      </div>
    );
  }

  return (
    <div className={styles.bookmarksContainer}>
      <h2 className={styles.title}>Your Bookmarks</h2>
      <div className={styles.bookmarksGrid}>
        {bookmarks.map((station, index) => (
          <StationCard 
            key={station.stationuuid} 
            station={station} 
            index={index} 
          />
        ))}
      </div>
    </div>
  );
}