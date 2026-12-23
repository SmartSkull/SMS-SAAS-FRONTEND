import { HubPageHeader, PreviewNote } from '@/components/hub/HubPageHeader';
import { InstitutionsDirectory } from '@/components/hub/InstitutionsDirectory';

export const metadata = { title: 'Institutions — Student Hub' };

export default function HubInstitutionsPage() {
  return (
    <div>
      <HubPageHeader
        eyebrow="Institutions"
        title="Find the right school for your next step"
        subtitle="Search Nigerian universities, polytechnics and colleges of education by course, type and state. Check admission requirements, published cut-off information and get directions."
      />
      <section className="bg-[#fbfbfb] px-4 py-10 sm:py-12 lg:px-5">
        <div className="mx-auto max-w-[1240px]">
          <InstitutionsDirectory />
          <PreviewNote />
        </div>
      </section>
    </div>
  );
}
