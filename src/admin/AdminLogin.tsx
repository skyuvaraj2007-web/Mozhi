import React, { useState } from 'react';
import { Loader2, Lock, ShieldCheck } from 'lucide-react';
import { adminLoginSchema } from '../lib/validations';
import { signInAdmin } from '../services/adminService';

interface AdminLoginProps {
  onSuccess: () => void;
}

export const AdminLogin: React.FC<AdminLoginProps> = ({ onSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;

    const parsed = adminLoginSchema.safeParse({ email, password });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Invalid credentials');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      await signInAdmin(parsed.data.email, parsed.data.password);
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#080E2A] text-[#F4F2FF] flex items-center justify-center p-4">
      <div className="cosmic-card rounded-2xl max-w-md w-full p-8">
        <div className="w-14 h-14 mx-auto mb-5 rounded-2xl bg-[#101333] border border-[#80CFFF]/30 flex items-center justify-center">
          <Lock className="w-6 h-6 text-[#80CFFF]" />
        </div>

        <h1 className="font-display text-2xl sm:text-3xl text-center text-[#F4F2FF] mb-2">
          LUSU Admin Portal
        </h1>
        <p className="text-xs text-center text-[#B9B5D0] mb-7">
          Authorized creator access only (Yuva)
        </p>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label htmlFor="admin-email" className="block text-xs text-[#B9B5D0] mb-1.5">
              Admin Email
            </label>
            <input
              id="admin-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="yuva@example.com"
              className="w-full px-4 py-3 rounded-xl bg-[#080E2A] border border-[#8061D9]/35 focus:border-[#80CFFF] focus:outline-none text-sm text-[#F4F2FF]"
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="block text-xs text-[#B9B5D0] mb-1.5">
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-3 rounded-xl bg-[#080E2A] border border-[#8061D9]/35 focus:border-[#80CFFF] focus:outline-none text-sm text-[#F4F2FF]"
            />
          </div>

          {error && (
            <p role="alert" className="text-xs text-[#80CFFF] bg-[#101333] border border-[#80CFFF]/30 rounded-lg p-3">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="cosmic-button w-full py-3 rounded-full text-sm font-semibold text-[#F4F2FF] inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Signing in...</span>
              </>
            ) : (
              <>
                <ShieldCheck className="w-4 h-4 text-[#80CFFF]" />
                <span>Sign In to Admin</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
