'use client';

import { useState } from 'react';

import Clock from './Clock';
import MeetingTypeList from './MeetingTypeList';
import NextMeetings from './NextMeetings';
import TodayTasks from './tasks/TodayTasks';

const HomeDashboard = () => {
  // A new number loads the list again, so a meeting shows as soon as it is scheduled
  const [listVersion, setListVersion] = useState(0);

  return (
    <>
      <div className="grid gap-8 xl:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] xl:gap-12">
        <TodayTasks />
        <div className="flex min-w-0 flex-col bg-panel p-6 text-white sm:p-9">
          <Clock />
          <NextMeetings key={listVersion} />
        </div>
      </div>
      <h2 className="display mb-6 mt-14 text-[30px] sm:text-[40px]">
        Start or join a meeting
      </h2>
      <MeetingTypeList onScheduled={() => setListVersion((n) => n + 1)} />
    </>
  );
};

export default HomeDashboard;
