import { HubPageHeader, PreviewNote } from '@/components/hub/HubPageHeader';
import { PastQuestionsBrowser } from '@/components/hub/PastQuestionsBrowser';

export const metadata = { title: 'Past questions — Student Hub' };

export default function HubPastQuestionsPage() {
  return (
    <div>
      <HubPageHeader
        eyebrow="Past questions"
        title="Past questions with answers and explanations"
        subtitle="Filter by exam, subject and year, attempt each question, then reveal the answer and a clear explanation."
      />
      <section className="bg-[#fbfbfb] px-4 py-10 sm:py-12 lg:px-5">
        <div className="mx-auto max-w-[1000px]">
          <PastQuestionsBrowser />
          <PreviewNote />
        </div>
      </section>
    </div>
  );
}
