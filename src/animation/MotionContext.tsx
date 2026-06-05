// =========================================================
// context/MotionContext.tsx
// =========================================================

import {
  createContext,
  useContext,
  useEffect,
  useState
  
  
} from 'react';
import type {ReactNode} from 'react';

import {
  MotionGlobalConfig,
} from 'framer-motion';

type MotionMode =
  | 'full'
  | 'reduced'
  | 'off';

interface MotionContextType {
  motionMode: MotionMode;

  setMotionMode: (
    mode: MotionMode
  ) => void;
}

const MotionContext =
  createContext<
    MotionContextType | undefined
  >(undefined);

interface Props {
  children: ReactNode;
}

export function MotionProvider({
  children,
}: Props) {

  const [motionMode,
    setMotionModeState] =
      useState<MotionMode>('off');

  /*
  =========================================================
  LOAD
  =========================================================
  */

  useEffect(() => {

    const saved =
      localStorage.getItem(
        'motion-mode'
      ) as MotionMode | null;

    if (
      saved === 'full' ||
      saved === 'reduced' ||
      saved === 'off'
    ) {

      setMotionModeState(saved);
    }

  }, []);

  /*
  =========================================================
  APPLY
  =========================================================
  */

  useEffect(() => {

    localStorage.setItem(
      'motion-mode',
      motionMode
    );

    /*
    =========================================================
    FRAMER
    =========================================================
    */

    MotionGlobalConfig.skipAnimations =
      motionMode === 'off';

    /*
    =========================================================
    HTML CLASSES
    =========================================================
    */

    document.documentElement
      .classList.remove(
        'reduce-motion',
        'no-motion'
      );

    if (
      motionMode ===
      'reduced'
    ) {

      document.documentElement
        .classList.add(
          'reduce-motion'
        );
    }

    if (
      motionMode === 'off'
    ) {

      document.documentElement
        .classList.add(
          'no-motion'
        );
    }

  }, [motionMode]);

  /*
  =========================================================
  UPDATE
  =========================================================
  */

  const setMotionMode = (
    mode: MotionMode
  ) => {

    setMotionModeState(mode);
  };

  return (

    <MotionContext.Provider
      value={{
        motionMode,
        setMotionMode,
      }}
    >
      {children}
    </MotionContext.Provider>
  );
}

/*
=========================================================
HOOK
=========================================================
*/

export function useMotionSettings() {

  const context =
    useContext(MotionContext);

  if (!context) {

    throw new Error(
      'useMotionSettings must be used inside MotionProvider'
    );
  }

  return context;
}