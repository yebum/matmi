import Svg, { Circle, Path, Rect } from 'react-native-svg';

export type IconName = 'home' | 'camera' | 'user' | 'back' | 'close' | 'bookmark' | 'check' | 'chevron' | 'play' | 'image' | 'rotate' | 'warn' | 'sparkle' | 'arrowRight' | 'arrowLeft' | 'search' | 'steam' | 'menu' | 'arrowUpRight' | 'compare';

export function Icon({ name, size = 22, color = '#17161B', fill = false }: { name: IconName; size?: number; color?: string; fill?: boolean }) {
  const common = { fill: 'none', stroke: color, strokeWidth: 1.9, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return <Svg width={size} height={size} viewBox="0 0 24 24">
    {name === 'home' && <Path d="M4 11l8-7 8 7v9H4z" {...common} />}
    {name === 'camera' && <><Rect x={3} y={7} width={18} height={13} rx={3} {...common} /><Circle cx={12} cy={13.5} r={3.5} {...common} /><Path d="M9 7l1.5-3h3L15 7" {...common} /></>}
    {name === 'user' && <><Circle cx={12} cy={8} r={4} {...common} /><Path d="M4 21c1-4 4-6 8-6s7 2 8 6" {...common} /></>}
    {name === 'back' && <Path d="M15 5l-7 7 7 7" {...common} strokeWidth={2.2} />}
    {name === 'close' && <Path d="M6 6l12 12M18 6L6 18" {...common} strokeWidth={2.2} />}
    {name === 'bookmark' && <Path d="M6 3h12v18l-6-4-6 4z" {...common} strokeWidth={2} fill={fill ? color : 'none'} />}
    {name === 'check' && <Path d="M5 12.5l4.5 4.5L19 7" {...common} strokeWidth={2.8} />}
    {name === 'chevron' && <Path d="M9 5l7 7-7 7" {...common} strokeWidth={2.2} />}
    {name === 'play' && <Path d="M7 4.5v15l13-7.5z" fill={color} />}
    {name === 'image' && <><Rect x={3} y={4} width={18} height={16} rx={3} {...common} /><Circle cx={9} cy={10} r={2} {...common} /><Path d="M21 16l-5-5-9 9" {...common} /></>}
    {name === 'rotate' && <><Path d="M20 12a8 8 0 1 1-2.3-5.7" {...common} strokeWidth={2.2} /><Path d="M20 4v5h-5" {...common} strokeWidth={2.2} /></>}
    {name === 'warn' && <><Circle cx={12} cy={12} r={9} {...common} strokeWidth={2} /><Path d="M12 7v6M12 16.5v.5" {...common} strokeWidth={2.2} /></>}
    {name === 'sparkle' && <Path d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z" fill={color} />}
    {name === 'arrowRight' && <Path d="M4 12h15M13 6l6 6-6 6" {...common} strokeWidth={2.6} />}
    {name === 'arrowLeft' && <Path d="M20 12H5M11 6l-6 6 6 6" {...common} strokeWidth={2.4} />}
    {name === 'search' && <><Circle cx={11} cy={11} r={7} {...common} strokeWidth={2.2} /><Path d="M20 20l-3.5-3.5" {...common} strokeWidth={2.2} /></>}
    {name === 'steam' && <Path d="M12 22c-4-3.5 4-5.5 0-10s4-6 0-10" {...common} strokeWidth={2.4} />}
    {name === 'menu' && <><Rect x={5} y={3} width={14} height={18} rx={2.5} {...common} /><Path d="M8.5 8h7M8.5 12h7M8.5 16h4" {...common} /></>}
    {name === 'arrowUpRight' && <Path d="M7 17L17 7M9 7h8v8" {...common} strokeWidth={2.4} />}
    {name === 'compare' && <Path d="M4 8h14M14 4l4 4-4 4M20 16H6M10 12l-4 4 4 4" {...common} strokeWidth={2} />}
  </Svg>;
}
