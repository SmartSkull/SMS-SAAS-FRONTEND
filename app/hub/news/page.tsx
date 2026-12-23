import { HubPageHeader, PreviewNote } from '@/components/hub/HubPageHeader';
import { NewsBrowser } from '@/components/hub/NewsBrowser';

export const metadata = { title: 'Education news — Student Hub' };

export default function HubNewsPage() {
  return (
    <div>
      <HubPageHeader
        eyebrow="Education news"
        title="What's happening in Nigerian education"
        subtitle="Admissions, university and polytechnic news, scholarships and exam updates — written for students and updated regularly."
      />
      <section className="bg-[#fbfbfb] px-4 py-10 sm:py-12 lg:px-5">
        <div className="mx-auto max-w-[1240px]">
          <NewsBrowser />
          <PreviewNote />
        </div>
      </section>
    </div>
  );
}
