import React, { useState } from "react";
import { StatusMetricsSection } from "./sections/StatusMetricsSection/StatusMetricsSection";
import { TopBarSection } from "./sections/TopBarSection";
import { NavigationSection } from "./sections/NavigationSection/NavigationSection";

interface DashboardProps {
  children?: React.ReactNode;
}

export const Dashboard = ({ children }: DashboardProps): JSX.Element => {
  const [isOpen, setIsOpen] = useState<boolean>(false);

  const toggleOpen = () => {
    setIsOpen((prev) => !prev);
  };

  return (
    <div className="flex flex-col min-h-screen">
      <TopBarSection />

      <div className="flex flex-1 overflow-hidden">
        <NavigationSection isOpen={isOpen} toggleOpen={toggleOpen} />

        <main className="flex-1 bg-white overflow-y-auto">
          {children || <StatusMetricsSection />}
        </main>
      </div>
    </div>
  );
};