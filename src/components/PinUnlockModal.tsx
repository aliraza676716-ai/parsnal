import React, { useState, useEffect } from 'react';
import { Lock, X, Delete } from 'lucide-react';
import { VaultFolder } from '../types';

interface PinUnlockModalProps {
  isOpen: boolean;
  folder: VaultFolder | null;
  onClose: () => void;
  onSuccess: (folder: VaultFolder) => void;
}

export const PinUnlockModal: React.FC<PinUnlockModalProps> = ({
  isOpen,
  folder,
  onClose,
  onSuccess,
}) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (isOpen) {
      setPin('');
      setError(false);
      setErrorMessage('');
    }
  }, [isOpen]);

  if (!isOpen || !folder) return null;

  const handleKeyClick = (digit: string) => {
    if (pin.length < 6) {
      const nextPin = pin + digit;
      setPin(nextPin);
      setError(false);

      if (folder.pin && nextPin.length === folder.pin.length) {
        verifyPin(nextPin);
      }
    }
  };

  const handleDelete = () => {
    setPin((prev) => prev.slice(0, -1));
    setError(false);
  };

  const handleClear = () => {
    setPin('');
    setError(false);
  };

  const verifyPin = (codeToTest: string) => {
    if (folder.pin && codeToTest === folder.pin) {
      onSuccess(folder);
      onClose();
    } else {
      setError(true);
      setErrorMessage('ACCESS DENIED: INVALID PIN');
      setTimeout(() => {
        setPin('');
      }, 500);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-in fade-in duration-150">
      <div 
        id="pin-unlock-modal"
        className="w-full max-w-sm bg-[#111114] border-2 border-slate-700 p-6 shadow-[10px_10px_0px_0px_rgba(0,0,0,0.8)] text-slate-100 text-center relative"
      >
        <button
          onClick={onClose}
          className="absolute right-3 top-3 p-1.5 bg-[#1A1A1E] border border-slate-700 text-slate-400 hover:text-white transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Lock Graphic */}
        <div className={`w-12 h-12 mx-auto flex items-center justify-center border-2 transition-all duration-200 ${
          error 
            ? 'bg-rose-950 border-rose-500 text-rose-400 animate-bounce' 
            : 'bg-indigo-950 border-indigo-500 text-indigo-400'
        }`}>
          <Lock className="w-6 h-6" />
        </div>

        <h3 className="text-base font-bold uppercase tracking-tight text-white mt-3 font-display">
          UNLOCK &ldquo;{folder.name}&rdquo;
        </h3>
        <p className="text-[11px] font-mono text-slate-400 mt-1 uppercase">
          Enter PIN to decrypt folder assets
        </p>

        {/* PIN Square Dots Display */}
        <div className="my-4 flex items-center justify-center gap-3">
          {[0, 1, 2, 3].map((idx) => {
            const isFilled = pin.length > idx;
            return (
              <div
                key={idx}
                className={`w-3.5 h-3.5 transition-all duration-150 ${
                  error
                    ? 'bg-rose-500 shadow-[2px_2px_0px_0px_rgba(244,63,94,0.5)]'
                    : isFilled
                    ? 'bg-indigo-500 shadow-[2px_2px_0px_0px_rgba(99,102,241,0.5)]'
                    : 'bg-[#1A1A1E] border border-slate-700'
                }`}
              />
            );
          })}
        </div>

        {errorMessage && (
          <p className="text-[10px] font-mono font-bold text-rose-400 mb-3 uppercase tracking-wider">
            {errorMessage}
          </p>
        )}

        {/* Virtual Numeric Keypad */}
        <div className="grid grid-cols-3 gap-2 max-w-[240px] mx-auto mb-4">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
            <button
              key={digit}
              type="button"
              onClick={() => handleKeyClick(digit)}
              className="h-11 bg-[#1A1A1E] hover:bg-indigo-950/60 active:bg-indigo-900 border border-slate-700 hover:border-indigo-500 text-base font-bold font-mono text-white transition-all active:translate-y-0.5"
            >
              {digit}
            </button>
          ))}
          
          <button
            type="button"
            onClick={handleClear}
            className="h-11 bg-[#1A1A1E] hover:bg-slate-800 border border-slate-700 text-[10px] font-bold font-mono uppercase text-slate-400 transition-all"
          >
            CLR
          </button>

          <button
            type="button"
            onClick={() => handleKeyClick('0')}
            className="h-11 bg-[#1A1A1E] hover:bg-indigo-950/60 active:bg-indigo-900 border border-slate-700 hover:border-indigo-500 text-base font-bold font-mono text-white transition-all active:translate-y-0.5"
          >
            0
          </button>

          <button
            type="button"
            onClick={handleDelete}
            className="h-11 bg-[#1A1A1E] hover:bg-slate-800 border border-slate-700 text-slate-400 hover:text-rose-300 flex items-center justify-center transition-all"
            title="Backspace"
          >
            <Delete className="w-4 h-4" />
          </button>
        </div>

        {/* Unlock Button */}
        <button
          type="button"
          onClick={() => verifyPin(pin)}
          disabled={pin.length < 4}
          className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white text-xs font-mono font-bold uppercase tracking-widest border-b-4 border-indigo-900 active:translate-y-[1px] transition-all"
        >
          Authorize Unlock
        </button>

      </div>
    </div>
  );
};

