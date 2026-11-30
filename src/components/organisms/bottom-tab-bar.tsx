import { TabButton } from '@/components/molecules/tab-button';
import { tabs } from '@/components/home/home-data';

export function BottomTabBar() {
  return (
    <nav className="shrink-0 bg-[#faf6f2]" aria-label="하단 메뉴">
      <div className="h-px bg-[#e6d8d2]" />
      <div className="flex h-[72px] items-center px-2 py-2.5">
        {tabs.map((tab) => (
          <TabButton key={tab.id} label={tab.label} icon={tab.icon} selected={tab.selected} />
        ))}
      </div>
      <div className="flex h-8 items-center justify-center">
        <span className="h-1 w-[120px] rounded-[2px] bg-[#77565e]" />
      </div>
    </nav>
  );
}
