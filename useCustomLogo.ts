import { useState, useEffect } from 'react';

const LOGO_STORAGE_KEY = 'bangnur_custom_logo';

export function useCustomLogo() {
  const [logo, setLogo] = useState<string | null>(null);

  useEffect(() => {
    const savedLogo = localStorage.getItem(LOGO_STORAGE_KEY);
    if (savedLogo) {
      setLogo(savedLogo);
    }
  }, []);

  const saveLogo = (base64: string | null) => {
    setLogo(base64);
    if (base64) {
      localStorage.setItem(LOGO_STORAGE_KEY, base64);
    } else {
      localStorage.removeItem(LOGO_STORAGE_KEY);
    }
  };

  return { logo, saveLogo };
}
