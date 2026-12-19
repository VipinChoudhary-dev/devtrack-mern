import { Bug, Lightbulb, CheckSquare2, ArrowUp, ArrowDown, Minus, ChevronsUp, Layers3 } from 'lucide-react';

export function PulseArt() {
  return <svg className="pulse-art" viewBox="0 0 420 210" fill="none" aria-hidden="true" preserveAspectRatio="xMidYMid meet">
    <defs>
      <linearGradient id="top" x1="120" y1="25" x2="280" y2="115" gradientUnits="userSpaceOnUse"><stop stopColor="#E1CEFF"/><stop offset=".45" stopColor="#9D80FF"/><stop offset="1" stopColor="#694BDB"/></linearGradient>
      <linearGradient id="face" x1="170" y1="80" x2="260" y2="190" gradientUnits="userSpaceOnUse"><stop stopColor="#9E83FF"/><stop offset="1" stopColor="#47328F"/></linearGradient>
      <linearGradient id="side" x1="230" y1="80" x2="320" y2="160" gradientUnits="userSpaceOnUse"><stop stopColor="#6C50C7"/><stop offset="1" stopColor="#29245C"/></linearGradient>
      <radialGradient id="glow"><stop stopColor="#A58AFF" stopOpacity=".4"/><stop offset="1" stopColor="#A58AFF" stopOpacity="0"/></radialGradient>
    </defs>
    <ellipse cx="238" cy="116" rx="177" ry="100" fill="url(#glow)"/>
    <g stroke="#C0AFFF" strokeOpacity=".19" strokeWidth="1">
      <ellipse cx="225" cy="143" rx="166" ry="49"/><ellipse cx="225" cy="143" rx="142" ry="40"/>
      <ellipse cx="225" cy="143" rx="113" ry="31"/><path d="M48 143h350M92 105l265 76M92 181l265-76"/>
    </g>
    <g stroke="#CFBFFF" strokeOpacity=".8" strokeLinejoin="round">
      <path d="m135 127 86-43 91 44-87 46-90-47Z" fill="url(#top)"/>
      <path d="m135 127 90 47v13l-90-47v-13Z" fill="url(#face)"/>
      <path d="m225 174 87-46v13l-87 46v-13Z" fill="url(#side)"/>
      <path d="m135 103 86-43 91 44-87 46-90-47Z" fill="url(#top)"/>
      <path d="m135 103 90 47v13l-90-47v-13Z" fill="url(#face)"/>
      <path d="m225 150 87-46v13l-87 46v-13Z" fill="url(#side)"/>
      <path d="m135 79 86-43 91 44-87 46-90-47Z" fill="url(#top)"/>
      <path d="m135 79 90 47v13l-90-47V79Z" fill="url(#face)"/>
      <path d="m225 126 87-46v13l-87 46v-13Z" fill="url(#side)"/>
      <path d="m158 79 63-32 67 33-63 34-67-35Z" stroke="#EEE6FF" strokeOpacity=".7"/>
      <path d="m183 79 38-19 40 20-38 20-40-21Z" fill="#4D3697" stroke="#E3D5FF"/>
      <path d="m197 79 24-12 25 13-24 12-25-13Z" fill="#BCA7FF"/>
    </g>
    <g fill="#E1D7FF"><circle cx="88" cy="117" r="2"/><circle cx="348" cy="95" r="2"/><path d="M111 51v12m-6-6h12M339 46v10m-5-5h10" stroke="#DDCFFF"/></g>
  </svg>;
}
const typeIcons = { Bug, Feature: Lightbulb, Task: CheckSquare2 };
export function TypeIcon({ type }) {
  const Icon = typeIcons[type] || CheckSquare2;
  return <span className={'type-icon type-' + type?.toLowerCase()}><Icon size={16}/></span>;
}
export function StatusBadge({ status }) {
  return <span className={'badge status-' + status?.toLowerCase().replaceAll(' ', '-')}><i/>{status}</span>;
}
export function PriorityBadge({ priority }) {
  const Icon = { Low: ArrowDown, Medium: Minus, High: ArrowUp, Critical: ChevronsUp }[priority] || Minus;
  return <span className={'priority priority-' + priority?.toLowerCase()}><Icon size={15} strokeWidth={2.5}/>{priority}</span>;
}
export function ProjectIcon({ color, size = 20 }) {
  return <span className={'project-icon color-' + color}><Layers3 size={size} strokeWidth={1.8}/></span>;
}
