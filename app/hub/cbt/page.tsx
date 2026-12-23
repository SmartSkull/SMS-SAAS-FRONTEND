import { HubPageHeader, PreviewNote } from '@/components/hub/HubPageHeader';
import { CbtPractice } from '@/components/hub/CbtPractice';

export const metadata = { title: 'CBT practice — Student Hub' };

export default function HubCbtPage() {
  return (
    <div>
      <HubPageHeader
        eyebrow="CBT practice"
        title="Practise like it's exam day"
        subtitle="Take timed subject drills or a full multi-subject mock exam, then review every answer with explanations and topic-by-topic performance."
      />
      <section className="bg-[#fbfbfb] px-4 py-10 sm:py-12 lg:px-5">
        <div className="mx-auto max-w-[1100px]">
          <CbtPractice />
          <PreviewNote />
        </div>
      </section>
    </div>
  );
}
