import { Metadata } from 'next';

import CallList from '@/components/CallList';
import PageTitle from '@/components/PageTitle';

export const metadata: Metadata = { title: 'Recordings' };

const RecordingsPage = () => (
  <>
    <PageTitle>Recordings</PageTitle>
    <CallList type="recordings" />
  </>
);

export default RecordingsPage;
