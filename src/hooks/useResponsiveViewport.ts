import { useEffect, useState } from 'react';

export interface ResponsiveViewport {
  width: number;
  height: number;
  aspect: number;
  isMobile: boolean;
  isSmallMobile: boolean;
  isTablet: boolean;
  isPortrait: boolean;
}

function getViewportState(): ResponsiveViewport {
  if (typeof window === 'undefined') {
    return {
      width: 1440,
      height: 900,
      aspect: 1.6,
      isMobile: false,
      isSmallMobile: false,
      isTablet: false,
      isPortrait: false,
    };
  }

  const width = window.innerWidth;
  const height = window.innerHeight || 1;
  const aspect = width / height;

  return {
    width,
    height,
    aspect,
    isMobile: width < 768,
    isSmallMobile: width < 430,
    isTablet: width >= 768 && width < 1024,
    isPortrait: aspect < 1,
  };
}

export function useResponsiveViewport(): ResponsiveViewport {
  const [viewport, setViewport] = useState<ResponsiveViewport>(getViewportState);

  useEffect(() => {
    const handleResize = () => {
      setViewport(getViewportState());
    };

    window.addEventListener('resize', handleResize, { passive: true });
    window.addEventListener('orientationchange', handleResize, { passive: true });
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
    };
  }, []);

  return viewport;
}
