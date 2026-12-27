import { Metadata } from 'next';

import CallList from '@/components/CallList';
import PageTitle from '@/components/PageTitle';

export const metadata: Metadata = { title: 'Previous' };

const PreviousPage = () => (
  <>
    <PageTitle>Previous</PageTitle>
    <CallList type="ended" />
  </>
);

export default PreviousPage;
