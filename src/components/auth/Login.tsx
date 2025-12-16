import React, { useState } from 'react';
import { LogIn, Phone, Delete, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../lib/auth-context';
import { motion } from 'motion/react';

interface LoginProps {
  onSwitchToSignup: () => void;
}

export const Login: React.FC<LoginProps> = ({ onSwitchToSignup }) => {
  const [step, setStep] = useState<'phone' | 'pin'>('phone');
  const [phone, setPhone] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [lockoutTime, setLockoutTime] = useState<number | null>(null);
  const { signIn } = useAuth();

  // Handle phone input - accept only digits and common phone formats
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, '');
    // Format as phone number (basic formatting)
    if (value.length > 10) {
      value = value.slice(0, 10);
    }
    setPhone(value);
    setError('');
  };

  const handlePhoneSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!phone || phone.length < 10) {
      setError('Please enter a valid phone number');
      return;
    }

    setStep('pin');
  };

  const handlePinKeypad = (digit: string) => {
    if (pin.length < 4) {
      setPin(pin + digit);
      setError('');
    }
  };

  const handlePinBackspace = () => {
    setPin(pin.slice(0, -1));
  };

  const handlePinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (pin.length !== 4) {
      setError('Please enter a 4-digit PIN');
      return;
    }

    setLoading(true);

    try {
      await signIn({
        phone,
        pin,
      });
    } catch (err: any) {
      const errorMsg = err.message || 'Failed to sign in';
      
      // Check if it's a lockout error
      if (errorMsg.includes('locked')) {
        setError(errorMsg);
        const lockoutDuration = 15 * 60; // 15 minutes
        setLockoutTime(lockoutDuration);
        
        // Count down lockout time
        const interval = setInterval(() => {
          setLockoutTime((prev) => {
            if (prev === null || prev <= 1) {
              clearInterval(interval);
              return null;
            }
            return prev - 1;
          });
        }, 1000);
      } else {
        setError(errorMsg);
      }
      
      setPin('');
    } finally {
      setLoading(false);
    }
  };

  const formatLockoutTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-3xl shadow-2xl p-8 w-full max-w-md"
      >
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-purple-600 to-blue-600 rounded-2xl mb-4">
            <LogIn className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-gray-900 mb-2">Welcome to Gravity</h1>
          <p className="text-gray-600">Sign in with your phone and PIN</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-4">
            {error}
          </div>
        )}

        {step === 'phone' ? (
          <form onSubmit={handlePhoneSubmit} className="space-y-4">
            <div>
              <label className="block text-gray-700 mb-2">Phone Number</label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="tel"
                  value={phone}
                  onChange={handlePhoneChange}
                  className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                  placeholder="Enter 10-digit phone"
                  required
                  autoFocus
                />
              </div>
              <p className="text-gray-500 text-xs mt-2">We'll verify your identity with your PIN</p>
            </div>

            <button
              type="submit"
              className="w-full py-3 px-4 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl hover:shadow-lg transition-shadow disabled:opacity-50"
            >
              Continue with PIN
            </button>
          </form>
        ) : (
          <form onSubmit={handlePinSubmit} className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-4">
                <label className="block text-gray-700">4-Digit PIN</label>
                <button
                  type="button"
                  onClick={() => {
                    setStep('phone');
                    setPin('');
                    setError('');
                    setLockoutTime(null);
                  }}
                  className="text-gray-500 hover:text-gray-700 text-sm flex items-center gap-1"
                >
                  <ArrowLeft className="w-3 h-3" />
                  Change Phone
                </button>
              </div>

              {/* PIN Display */}
              <div className="flex gap-2 justify-center mb-6">
                {[0, 1, 2, 3].map((index) => (
                  <div
                    key={index}
                    className={`w-12 h-12 rounded-lg border-2 flex items-center justify-center text-xl font-bold transition-all ${
                      index < pin.length
                        ? 'border-purple-600 bg-purple-100 text-purple-600'
                        : 'border-gray-300 bg-gray-50 text-gray-300'
                    }`}
                  >
                    {pin[index] ? '●' : ''}
                  </div>
                ))}
              </div>

              {/* Numeric Keypad */}
              <div className="grid grid-cols-3 gap-2 mb-4">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((digit) => (
                  <button
                    key={digit}
                    type="button"
                    onClick={() => handlePinKeypad(String(digit))}
                    disabled={lockoutTime !== null}
                    className={`py-3 rounded-lg font-semibold transition-all ${
                      lockoutTime !== null
                        ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                        : 'bg-gray-100 text-gray-800 hover:bg-gray-200 active:bg-gray-300'
                    }`}
                  >
                    {digit}
                  </button>
                ))}
                <div className="col-span-3" />
                <button
                  key="0"
                  type="button"
                  onClick={() => handlePinKeypad('0')}
                  disabled={lockoutTime !== null}
                  className={`py-3 rounded-lg font-semibold col-span-2 transition-all ${
                    lockoutTime !== null
                      ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                      : 'bg-gray-100 text-gray-800 hover:bg-gray-200 active:bg-gray-300'
                  }`}
                >
                  0
                </button>
                <button
                  type="button"
                  onClick={handlePinBackspace}
                  disabled={lockoutTime !== null || pin.length === 0}
                  className={`py-3 rounded-lg transition-all flex items-center justify-center ${
                    lockoutTime !== null || pin.length === 0
                      ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                      : 'bg-red-50 text-red-600 hover:bg-red-100 active:bg-red-200'
                  }`}
                >
                  <Delete className="w-5 h-5" />
                </button>
              </div>

              {lockoutTime !== null && (
                <div className="bg-orange-50 border border-orange-200 text-orange-700 px-4 py-2 rounded-xl text-center text-sm">
                  Account locked. Try again in {formatLockoutTime(lockoutTime)}
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={loading || pin.length !== 4 || lockoutTime !== null}
              className="w-full py-3 px-4 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl hover:shadow-lg transition-shadow disabled:opacity-50"
            >
              {loading ? 'Verifying PIN...' : 'Sign In'}
            </button>
          </form>
        )}

        <div className="mt-6 text-center">
          <p className="text-gray-600">
            Don't have an account?{' '}
            <button
              onClick={onSwitchToSignup}
              className="text-purple-600 hover:text-purple-700 font-semibold"
            >
              Sign Up
            </button>
          </p>
        </div>
      </motion.div>
    </div>
  );
};
