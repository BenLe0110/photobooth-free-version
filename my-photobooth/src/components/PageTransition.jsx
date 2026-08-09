import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import './PageTransition.css';

export default function PageTransition({ children }) {
  const location = useLocation();
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [displayChildren, setDisplayChildren] = useState(children);

  useEffect(() => {
    // Start transition when location changes
    const startTransition = () => {
      setIsTransitioning(true);
      
      // Allow exit animation to play
      const exitTimer = setTimeout(() => {
        setDisplayChildren(children);
        setIsTransitioning(false);
      }, 200);

      return () => clearTimeout(exitTimer);
    };
    
    const cleanup = startTransition();
    return cleanup;
  }, [location, children]);

  return (
    <div className={`page-transition ${isTransitioning ? 'transitioning' : ''}`}>
      <div className="page-content">
        {displayChildren}
      </div>
    </div>
  );
}