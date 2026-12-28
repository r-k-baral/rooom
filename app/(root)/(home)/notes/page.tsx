import { Metadata } from 'next';

import NotesWorkspace from '@/components/notes/NotesWorkspace';
import PageTitle from '@/components/PageTitle';

export const metadata: Metadata = { title: 'Notes' };

const NotesPage = () => (
  <>
    <PageTitle>Notes</PageTitle>
    <NotesWorkspace />
  </>
);

export default NotesPage;
