import ForgotPassword from "@/components/ForgotPassword";

export const dynamic = 'force-dynamic';

export default function ForgotPasswordPage() {
  return (
    <div className="w-full flex justify-center px-4 mt-12 md:mt-20">
      <section className="flex flex-col w-full max-w-[400px]">
        <h1 className="text-3xl md:text-4xl w-full text-center font-bold mb-6">
          Forgot Password
        </h1>
        <ForgotPassword />
      </section>
    </div>
  );
}