import { Metadata } from 'next';

import PageTitle from '@/components/PageTitle';
import TaskWorkspace from '@/components/tasks/TaskWorkspace';

export const metadata: Metadata = { title: 'Tasks' };

const TasksPage = () => (
  <>
    <PageTitle>Tasks</PageTitle>
    <TaskWorkspace />
  </>
);

export default TasksPage;
