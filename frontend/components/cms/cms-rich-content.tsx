import { CmsRichHtml } from "@/components/cms/cms-rich-html";
import type { WaitlistServiceOption } from "@/components/cms/waitlist-section";

interface CmsRichContentProps {
  html: string;
  className?: string;
  userSignedIn: boolean;
  waitlistServices: WaitlistServiceOption[];
}

export function CmsRichContent({
  html,
  className,
  userSignedIn,
  waitlistServices,
}: CmsRichContentProps) {
  return (
    <CmsRichHtml
      html={html}
      className={className}
      userSignedIn={userSignedIn}
      waitlistServices={waitlistServices}
    />
  );
}
