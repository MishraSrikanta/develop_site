"use client";
import React, { useState } from "react";
import {
  Home, DollarSign, Monitor, ShoppingCart, Tag, BarChart3, Users,
  ChevronDown, ChevronsRight, Moon, Sun, TrendingUp, Activity,
  Package, Bell, Settings, HelpCircle, User,
} from "lucide-react";

interface DashboardCollapsibleProps {
  brand?: string;
  plan?: string;
  welcomeTitle?: string;
  welcomeSubtitle?: string;
  defaultDark?: boolean;
}

type IconType = React.ComponentType<{ className?: string }>;

/** Full dashboard with a collapsible sidebar + scoped dark mode. Ported from
 *  dashboard-with-collapsible-sidebar; dark mode is scoped to this component's
 *  wrapper (requires Tailwind darkMode: "class"). */
export default function DashboardCollapsible({
  brand = "TomIsLoading",
  plan = "Pro Plan",
  welcomeTitle = "Dashboard",
  welcomeSubtitle = "Welcome back to your dashboard",
  defaultDark = false,
}: DashboardCollapsibleProps) {
  const [isDark, setIsDark] = useState(defaultDark);
  return (
    <div className={"flex min-h-screen w-full " + (isDark ? "dark" : "")}>
      <div className="flex w-full bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100">
        <Sidebar brand={brand} plan={plan} />
        <Content isDark={isDark} setIsDark={setIsDark} welcomeTitle={welcomeTitle} welcomeSubtitle={welcomeSubtitle} />
      </div>
    </div>
  );
}

function Sidebar({ brand, plan }: { brand: string; plan: string }) {
  const [open, setOpen] = useState(true);
  const [selected, setSelected] = useState("Dashboard");
  return (
    <nav className={"sticky top-0 h-screen shrink-0 border-r transition-all duration-300 ease-in-out " + (open ? "w-64" : "w-16") + " border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-2 shadow-sm relative pb-16"}>
      <TitleSection open={open} brand={brand} plan={plan} />
      <div className="space-y-1 mb-8">
        <Option Icon={Home} title="Dashboard" selected={selected} setSelected={setSelected} open={open} />
        <Option Icon={DollarSign} title="Sales" selected={selected} setSelected={setSelected} open={open} notifs={3} />
        <Option Icon={Monitor} title="View Site" selected={selected} setSelected={setSelected} open={open} />
        <Option Icon={ShoppingCart} title="Products" selected={selected} setSelected={setSelected} open={open} />
        <Option Icon={Tag} title="Tags" selected={selected} setSelected={setSelected} open={open} />
        <Option Icon={BarChart3} title="Analytics" selected={selected} setSelected={setSelected} open={open} />
        <Option Icon={Users} title="Members" selected={selected} setSelected={setSelected} open={open} notifs={12} />
      </div>
      {open && (
        <div className="border-t border-gray-200 dark:border-gray-800 pt-4 space-y-1">
          <div className="px-3 py-2 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">Account</div>
          <Option Icon={Settings} title="Settings" selected={selected} setSelected={setSelected} open={open} />
          <Option Icon={HelpCircle} title="Help & Support" selected={selected} setSelected={setSelected} open={open} />
        </div>
      )}
      <ToggleClose open={open} setOpen={setOpen} />
    </nav>
  );
}

function Option({ Icon, title, selected, setSelected, open, notifs }: { Icon: IconType; title: string; selected: string; setSelected: (t: string) => void; open: boolean; notifs?: number }) {
  const isSelected = selected === title;
  return (
    <button onClick={() => setSelected(title)} className={"relative flex h-11 w-full items-center rounded-md transition-all duration-200 " + (isSelected ? "bg-blue-50 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 shadow-sm border-l-2 border-blue-500" : "text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-gray-200")}>
      <div className="grid h-full w-12 place-content-center"><Icon className="h-4 w-4" /></div>
      {open && <span className="text-sm font-medium">{title}</span>}
      {notifs && open ? <span className="absolute right-3 flex h-5 w-5 items-center justify-center rounded-full bg-blue-500 dark:bg-blue-600 text-xs text-white font-medium">{notifs}</span> : null}
    </button>
  );
}

function TitleSection({ open, brand, plan }: { open: boolean; brand: string; plan: string }) {
  return (
    <div className="mb-6 border-b border-gray-200 dark:border-gray-800 pb-4">
      <div className="flex cursor-pointer items-center justify-between rounded-md p-2 transition-colors hover:bg-gray-50 dark:hover:bg-gray-800">
        <div className="flex items-center gap-3">
          <Logo />
          {open && (
            <div>
              <span className="block text-sm font-semibold text-gray-900 dark:text-gray-100">{brand}</span>
              <span className="block text-xs text-gray-500 dark:text-gray-400">{plan}</span>
            </div>
          )}
        </div>
        {open && <ChevronDown className="h-4 w-4 text-gray-400 dark:text-gray-500" />}
      </div>
    </div>
  );
}

function Logo() {
  return (
    <div className="grid size-10 shrink-0 place-content-center rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 shadow-sm">
      <svg width="20" height="auto" viewBox="0 0 50 39" fill="none" xmlns="http://www.w3.org/2000/svg" className="fill-white">
        <path d="M16.4992 2H37.5808L22.0816 24.9729H1L16.4992 2Z" />
        <path d="M17.4224 27.102L11.4192 36H33.5008L49 13.0271H32.7024L23.2064 27.102H17.4224Z" />
      </svg>
    </div>
  );
}

function ToggleClose({ open, setOpen }: { open: boolean; setOpen: (v: boolean) => void }) {
  return (
    <button onClick={() => setOpen(!open)} className="absolute bottom-0 left-0 right-0 border-t border-gray-200 dark:border-gray-800 transition-colors hover:bg-gray-50 dark:hover:bg-gray-800">
      <div className="flex items-center p-3">
        <div className="grid size-10 place-content-center">
          <ChevronsRight className={"h-4 w-4 transition-transform duration-300 text-gray-500 dark:text-gray-400 " + (open ? "rotate-180" : "")} />
        </div>
        {open && <span className="text-sm font-medium text-gray-600 dark:text-gray-300">Hide</span>}
      </div>
    </button>
  );
}

const STATS = [
  { Icon: DollarSign, box: "bg-blue-50 dark:bg-blue-900/20", ic: "text-blue-600 dark:text-blue-400", label: "Total Sales", value: "$24,567", delta: "+12% from last month" },
  { Icon: Users, box: "bg-green-50 dark:bg-green-900/20", ic: "text-green-600 dark:text-green-400", label: "Active Users", value: "1,234", delta: "+5% from last week" },
  { Icon: ShoppingCart, box: "bg-purple-50 dark:bg-purple-900/20", ic: "text-purple-600 dark:text-purple-400", label: "Orders", value: "456", delta: "+8% from yesterday" },
  { Icon: Package, box: "bg-orange-50 dark:bg-orange-900/20", ic: "text-orange-600 dark:text-orange-400", label: "Products", value: "89", delta: "+3 new this week" },
];
const ACTIVITY: { Icon: IconType; title: string; desc: string; time: string; box: string; ic: string }[] = [
  { Icon: DollarSign, title: "New sale recorded", desc: "Order #1234 completed", time: "2 min ago", box: "bg-green-50 dark:bg-green-900/20", ic: "text-green-600 dark:text-green-400" },
  { Icon: Users, title: "New user registered", desc: "john.doe@example.com joined", time: "5 min ago", box: "bg-blue-50 dark:bg-blue-900/20", ic: "text-blue-600 dark:text-blue-400" },
  { Icon: Package, title: "Product updated", desc: "iPhone 15 Pro stock updated", time: "10 min ago", box: "bg-purple-50 dark:bg-purple-900/20", ic: "text-purple-600 dark:text-purple-400" },
  { Icon: Activity, title: "System maintenance", desc: "Scheduled backup completed", time: "1 hour ago", box: "bg-orange-50 dark:bg-orange-900/20", ic: "text-orange-600 dark:text-orange-400" },
  { Icon: Bell, title: "New notification", desc: "Marketing campaign results", time: "2 hours ago", box: "bg-red-50 dark:bg-red-900/20", ic: "text-red-600 dark:text-red-400" },
];
const TOP = [["iPhone 15 Pro", "$1,199"], ["MacBook Air M2", "$1,099"], ["AirPods Pro", "$249"], ["iPad Air", "$599"]];

function Content({ isDark, setIsDark, welcomeTitle, welcomeSubtitle }: { isDark: boolean; setIsDark: (v: boolean) => void; welcomeTitle: string; welcomeSubtitle: string }) {
  return (
    <div className="flex-1 bg-gray-50 dark:bg-gray-950 p-6 overflow-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">{welcomeTitle}</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">{welcomeSubtitle}</p>
        </div>
        <div className="flex items-center gap-4">
          <button className="relative p-2 rounded-lg bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 transition-colors">
            <Bell className="h-5 w-5" /><span className="absolute -top-1 -right-1 h-3 w-3 bg-red-500 rounded-full" />
          </button>
          <button onClick={() => setIsDark(!isDark)} className="flex h-10 w-10 items-center justify-center rounded-lg border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-gray-100 transition-colors">
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <button className="p-2 rounded-lg bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 transition-colors"><User className="h-5 w-5" /></button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {STATS.map((s, i) => (
          <div key={i} className="p-6 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className={"p-2 rounded-lg " + s.box}><s.Icon className={"h-5 w-5 " + s.ic} /></div>
              <TrendingUp className="h-4 w-4 text-green-500" />
            </div>
            <h3 className="font-medium text-gray-600 dark:text-gray-400 mb-1">{s.label}</h3>
            <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{s.value}</p>
            <p className="text-sm text-green-600 dark:text-green-400 mt-1">{s.delta}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Recent Activity</h3>
              <button className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium">View all</button>
            </div>
            <div className="space-y-4">
              {ACTIVITY.map((a, i) => (
                <div key={i} className="flex items-center space-x-4 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors cursor-pointer">
                  <div className={"p-2 rounded-lg " + a.box}><a.Icon className={"h-4 w-4 " + a.ic} /></div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">{a.title}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{a.desc}</p>
                  </div>
                  <div className="text-xs text-gray-400 dark:text-gray-500">{a.time}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Quick Stats</h3>
            <div className="space-y-4">
              {[["Conversion Rate", "3.2%", "32%", "bg-blue-500"], ["Bounce Rate", "45%", "45%", "bg-orange-500"], ["Page Views", "8.7k", "87%", "bg-green-500"]].map((q, i) => (
                <React.Fragment key={i}>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600 dark:text-gray-400">{q[0]}</span>
                    <span className="text-sm font-medium text-gray-900 dark:text-gray-100">{q[1]}</span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2"><div className={"h-2 rounded-full " + q[3]} style={{ width: q[2] }} /></div>
                </React.Fragment>
              ))}
            </div>
          </div>
          <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Top Products</h3>
            <div className="space-y-3">
              {TOP.map(([name, price], i) => (
                <div key={i} className="flex items-center justify-between py-2">
                  <span className="text-sm text-gray-600 dark:text-gray-400">{name}</span>
                  <span className="text-sm font-medium text-gray-900 dark:text-gray-100">{price}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
