'use client';

import React from 'react';
import { Station, usePlayer } from '@/context/PlayerContext';
import styles from './BookmarkButton.module.css';

interface BookmarkButtonProps {
  station: Station;
}

export default function BookmarkButton({ station }: BookmarkButtonProps) {
  const { isBookmarked, toggleBookmark } = usePlayer();

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleBookmark(station);
  };

  const isBookmarkedValue = isBookmarked(station);

  return (
    <button
      className={`${styles.bookmarkButton} ${isBookmarkedValue ? styles.bookmarked : ''}`}
      onClick={handleClick}
      aria-label={isBookmarkedValue ? 'Remove from bookmarks' : 'Add to bookmarks'}
      aria-pressed={isBookmarkedValue}
    >
      {isBookmarkedValue ? (
        <svg 
          width="20" 
          height="20" 
          viewBox="0 0 24 24" 
          fill="currentColor" 
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
        </svg>
      ) : (
        <svg 
          width="20" 
          height="20" 
          viewBox="0 0 24 24" 
          fill="none" 
          stroke="currentColor" 
          strokeWidth="2" 
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
        </svg>
      )}
    </button>
  );
}