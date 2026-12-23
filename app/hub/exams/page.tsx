import { HubPageHeader, PreviewNote } from '@/components/hub/HubPageHeader';
import { ExamsBrowser } from '@/components/hub/ExamsBrowser';

export const metadata = { title: 'Exam updates — Student Hub' };

export default function HubExamsPage() {
  return (
    <div>
      <HubPageHeader
        eyebrow="Exam updates"
        title="Every exam update in one verified feed"
        subtitle="JAMB, WAEC, NECO and NABTEB announcements, registration windows, timetables and admission updates — each one linked to its original source."
      />
      <section className="bg-[#fbfbfb] px-4 py-10 sm:py-12 lg:px-5">
        <div className="mx-auto max-w-[1240px]">
          <ExamsBrowser />
          <PreviewNote />
        </div>
      </section>
    </div>
  );
}
