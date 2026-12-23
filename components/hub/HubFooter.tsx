import Link from 'next/link';

export function HubFooter() {
  return (
    <footer className="border-t border-[#e5e4e7] bg-white px-4 py-10 lg:px-5">
      <div className="mx-auto max-w-[1440px] space-y-6">
        <div className="flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
          <div className="flex items-center gap-2.5">
            <img src="/images/logo2.png" alt="Smart Campus" className="h-8 w-8 rounded-lg object-cover" />
            <div>
              <p className="text-[14px] font-extrabold tracking-[-0.01em] text-[#19171c]">Smart Campus Student Hub</p>
              <p className="text-[12px] font-medium text-[#6e6e73]">Exam prep, past questions and admission guidance for Nigerian students.</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[13px] font-semibold text-[#6e6e73]">
            <Link href="/hub" className="hover:text-[#19171c]">Home</Link>
            <Link href="/hub/login" className="hover:text-[#19171c]">Log in</Link>
            <Link href="/hub/register" className="hover:text-[#19171c]">Create account</Link>
            <Link href="/" className="hover:text-[#19171c]">Smart Campus</Link>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 border-t border-[#f2f1f3] pt-5 text-[12px] font-semibold text-[#6e6e73] sm:justify-start">
          <Link href="/hub/exams" className="hover:text-[#19171c]">Exam updates</Link>
          <Link href="/hub/past-questions" className="hover:text-[#19171c]">Past questions</Link>
          <Link href="/hub/cbt" className="hover:text-[#19171c]">CBT practice</Link>
          <Link href="/hub/institutions" className="hover:text-[#19171c]">Institutions</Link>
          <Link href="/hub/news" className="hover:text-[#19171c]">News</Link>
          <Link href="/hub/premium" className="hover:text-[#19171c]">Premium</Link>
        </div>
      </div>
    </footer>
  );
}
