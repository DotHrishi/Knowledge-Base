import { useEffect } from 'react';

export default function Toast({ message, type = 'info', onDismiss }) {
  useEffect(() => {
    const timer = setTimeout(onDismiss, 4000);
    return () => clearTimeout(timer);
  }, [onDismiss]);

  return (
    <div className={`toast ${type}`} onClick={onDismiss}>
      {message}
    </div>
  );
}
