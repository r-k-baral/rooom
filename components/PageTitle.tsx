import { ReactNode } from 'react';

const PageTitle = ({ children }: { children: ReactNode }) => (
  <h1 className="display mb-8 text-[38px] sm:mb-10 sm:text-[56px]">{children}</h1>
);

export default PageTitle;
