import { Metadata } from 'next';

import CalendarView from '@/components/calendar/CalendarView';
import PageTitle from '@/components/PageTitle';

export const metadata: Metadata = { title: 'Calendar' };

const CalendarPage = () => (
  <>
    <PageTitle>Calendar</PageTitle>
    <CalendarView />
  </>
);

export default CalendarPage;
