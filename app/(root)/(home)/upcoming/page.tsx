import { Metadata } from 'next';

import CallList from '@/components/CallList';
import PageTitle from '@/components/PageTitle';

export const metadata: Metadata = { title: 'Upcoming' };

const UpcomingPage = () => (
  <>
    <PageTitle>Upcoming</PageTitle>
    <CallList type="upcoming" />
  </>
);

export default UpcomingPage;
