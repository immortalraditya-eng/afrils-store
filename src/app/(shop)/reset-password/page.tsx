import ResetPasswordForm from "./ResetPasswordForm";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Buat Kata Sandi Baru | Afrils",
  description: "Buat kata sandi baru untuk akun Afrils Anda",
};

export default function ResetPasswordPage() {
  return (
    <div className="min-h-[80vh] w-full flex items-center justify-center bg-[#0f0f0f] relative overflow-hidden py-12">
      {/* Abstract Background Elements for Premium Feel */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
        <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-indigo-900/20 blur-[120px]" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-purple-900/20 blur-[120px]" />
        {/* Subtle noise texture */}
        <div 
          className="absolute inset-0 opacity-[0.03]" 
          style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E")' }}
        />
      </div>

      <div className="z-10 w-full px-4 flex justify-center mt-16">
        <ResetPasswordForm />
      </div>
    </div>
  );
}
