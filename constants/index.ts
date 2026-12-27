import {
  CalendarDays,
  CalendarRange,
  Disc,
  DoorOpen,
  History,
  House,
  ListTodo,
  NotebookPen,
} from 'lucide-react';

export const sidebarLinks = [
  { icon: House, route: '/', label: 'Home' },
  { icon: ListTodo, route: '/tasks', label: 'Tasks' },
  { icon: NotebookPen, route: '/notes', label: 'Notes' },
  { icon: CalendarRange, route: '/calendar', label: 'Calendar' },
  { icon: CalendarDays, route: '/upcoming', label: 'Upcoming' },
  { icon: History, route: '/previous', label: 'Previous' },
  { icon: Disc, route: '/recordings', label: 'Recordings' },
  { icon: DoorOpen, route: '/personal-room', label: 'Personal room' },
];
