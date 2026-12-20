import React, { useId } from 'react';

export type AvatarState = 'idle' | 'wave' | 'talk' | 'think';

interface Props {
  state?: AvatarState;
  /** "full" shows the whole body (launcher), "bust" crops to head and shoulders (chat header). */
  view?: 'full' | 'bust';
  className?: string;
}

/**
 * Original semi-realistic illustrated assistant ("Kavi"): young developer, glasses, stubble, headphones.
 * Pure SVG + CSS (see kavi-assistant.css). States: idle, wave, talk, think.
 * Joint coordinates (shoulders 82/178,154 · elbows 76/184,210 · head pivot 130,108) are used by the CSS animations.
 */
export function Avatar({ state = 'idle', view = 'full', className = '' }: Props) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const id = (n: string) => `${n}${uid}`;
  const u = (n: string) => `url(#${id(n)})`;
  const vb = view === 'full' ? '0 0 260 470' : '56 22 148 150';
  return (
    <svg className={`kva-av kva-st-${state} ${className}`} viewBox={vb} role="img" aria-label="Kavi, the portfolio assistant" preserveAspectRatio="xMidYMax meet">
      <defs>
        <linearGradient id={id('skin')} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#e3ae82" /><stop offset=".6" stopColor="#cf9567" /><stop offset="1" stopColor="#b97c52" /></linearGradient>
        <linearGradient id={id('skinS')} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#a8683f" stopOpacity=".55" /><stop offset=".35" stopColor="#a8683f" stopOpacity="0" /><stop offset=".7" stopColor="#a8683f" stopOpacity="0" /><stop offset="1" stopColor="#8f5632" stopOpacity=".5" /></linearGradient>
        <linearGradient id={id('jk')} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#2f3a52" /><stop offset=".55" stopColor="#222b40" /><stop offset="1" stopColor="#171e30" /></linearGradient>
        <linearGradient id={id('sl')} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#1b2438" /><stop offset=".45" stopColor="#2d3850" /><stop offset="1" stopColor="#192135" /></linearGradient>
        <linearGradient id={id('tee')} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f2f4f8" /><stop offset="1" stopColor="#cfd5e2" /></linearGradient>
        <linearGradient id={id('jean')} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#1c2538" /><stop offset=".5" stopColor="#27324b" /><stop offset="1" stopColor="#18202f" /></linearGradient>
        <linearGradient id={id('hair')} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#3a2a20" /><stop offset=".5" stopColor="#1c130e" /><stop offset="1" stopColor="#0f0a07" /></linearGradient>
        <radialGradient id={id('beard')} cx=".5" cy=".25" r=".8"><stop offset="0" stopColor="#2a1d16" stopOpacity=".15" /><stop offset=".6" stopColor="#24180f" stopOpacity=".78" /><stop offset="1" stopColor="#1a100a" stopOpacity=".92" /></radialGradient>
        <radialGradient id={id('iris')} cx=".4" cy=".35" r=".7"><stop offset="0" stopColor="#7a4a2a" /><stop offset="1" stopColor="#2c1a0f" /></radialGradient>
        <radialGradient id={id('glow')} cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#6FF0CC" stopOpacity=".32" /><stop offset="1" stopColor="#6FF0CC" stopOpacity="0" /></radialGradient>
        <radialGradient id={id('cheek')} cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#d9785a" stopOpacity=".35" /><stop offset="1" stopColor="#d9785a" stopOpacity="0" /></radialGradient>
      </defs>

      <ellipse cx="130" cy="462" rx="72" ry="9" fill={u('glow')} className="floor" />
      <ellipse cx="130" cy="462" rx="50" ry="5" fill="rgba(0,0,0,.5)" />

      <g className="body">
        {/* legs: slim jeans */}
        <path d="M88 262 L129 262 L127 440 Q127 446 121 446 L98 446 Q92 446 92 440Z" fill={u('jean')} />
        <path d="M131 262 L172 262 L168 440 Q168 446 162 446 L139 446 Q133 446 133 440Z" fill={u('jean')} />
        <path d="M88 262 Q130 276 172 262 L172 280 Q130 292 88 280Z" fill="#161d2d" />
        <path d="M100 330 q8 4 18 0 M144 330 q8 4 18 0 M97 392 q10 5 24 0 M141 392 q10 5 24 0" stroke="rgba(255,255,255,.07)" strokeWidth="2" fill="none" strokeLinecap="round" />
        <path d="M110 270 L109 440 M150 270 L151 440" stroke="rgba(0,0,0,.25)" strokeWidth="1.2" />
        {/* sneakers */}
        <path d="M84 438 L124 438 Q130 440 131 448 L131 456 Q131 460 127 460 L88 460 Q80 460 80 452 L80 446 Q80 440 84 438Z" fill="#f2f4f8" />
        <path d="M82 453 L131 453 L131 457 Q131 461 127 461 L88 461 Q82 461 82 456Z" fill="#c9cfdc" />
        <path d="M93 439 q14 -3 27 0 L120 447 q-14 3 -27 0Z" fill="#d8dde8" />
        <path d="M136 438 L176 438 Q180 440 180 446 L180 452 Q180 460 172 460 L133 460 Q129 460 129 456 L129 448 Q130 440 136 438Z" fill="#f2f4f8" />
        <path d="M129 453 L180 453 L180 456 Q180 461 174 461 L133 461 Q129 461 129 457Z" fill="#c9cfdc" />
        <path d="M140 439 q14 -3 27 0 L167 447 q-14 3 -27 0Z" fill="#d8dde8" />

        {/* torso: tee + open overshirt/jacket */}
        <path d="M84 144 Q84 130 104 124 L116 120 L130 148 L144 120 L156 124 Q176 130 176 144 L180 266 Q180 280 164 282 L96 282 Q80 280 80 266Z" fill={u('jk')} />
        <path d="M113 121 L130 150 L147 121 L152 126 Q146 200 144 282 L116 282 Q114 200 108 126Z" fill={u('tee')} />
        <path d="M118 122 Q130 138 142 122" stroke="#aab2c5" strokeWidth="2" fill="none" />
        <path d="M109 126 L112 282 M151 126 L148 282" stroke="#10172a" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M84 150 Q104 142 114 124 M176 150 Q156 142 146 124" stroke="#3a4766" strokeWidth="2.2" fill="none" strokeLinecap="round" opacity=".8" />
        <path d="M92 190 Q100 220 96 270 M168 190 Q160 220 164 270" stroke="rgba(255,255,255,.06)" strokeWidth="5" fill="none" strokeLinecap="round" />
        <path d="M97 236 q16 8 34 4 M163 236 q-16 8 -34 4" stroke="rgba(0,0,0,.2)" strokeWidth="2" fill="none" strokeLinecap="round" />
        <rect x="150" y="205" width="15" height="2.6" rx="1.3" fill="#6FF0CC" opacity=".85" />
        <rect x="150" y="211" width="9" height="2.6" rx="1.3" fill="#7C9BFF" opacity=".85" />

        {/* headphones around neck */}
        <path d="M100 119 Q130 156 160 119" stroke="#1e2639" strokeWidth="6" fill="none" strokeLinecap="round" />
        <path d="M100 119 Q130 154 160 119" stroke="rgba(255,255,255,.12)" strokeWidth="1.5" fill="none" />
        <g>
          <rect x="82" y="116" width="19" height="28" rx="9" fill="#242d44" />
          <rect x="85" y="120" width="13" height="20" rx="6.5" fill="#161d2e" />
          <rect x="88" y="126" width="7" height="8" rx="3.5" fill="none" stroke="#6FF0CC" strokeWidth="1.4" opacity=".9" />
          <rect x="159" y="116" width="19" height="28" rx="9" fill="#242d44" />
          <rect x="162" y="120" width="13" height="20" rx="6.5" fill="#161d2e" />
          <rect x="165" y="126" width="7" height="8" rx="3.5" fill="none" stroke="#6FF0CC" strokeWidth="1.4" opacity=".9" />
        </g>

        {/* right arm (viewer's right), relaxed */}
        <g className="armR">
          <path d="M178 150 Q192 160 186 212" stroke={u('sl')} strokeWidth="25" strokeLinecap="round" fill="none" />
          <g className="foreR">
            <path d="M186 208 Q186 236 187 256" stroke={u('sl')} strokeWidth="21" strokeLinecap="round" fill="none" />
            <path d="M176 250 Q187 254 198 250 L198 258 Q187 262 176 258Z" fill="#e6eaf2" />
            <path d="M178 262 Q187 258 197 262 L198 276 Q198 288 189 289 Q179 289 178 278Z" fill={u('skin')} />
            <path d="M198 264 Q205 272 200 284" stroke="#cf9567" strokeWidth="5" fill="none" strokeLinecap="round" />
            <path d="M181 284 q1 8 3 11 M186 287 q0 9 2 12 M191 286 q1 8 2 11" stroke="#c28559" strokeWidth="4.6" fill="none" strokeLinecap="round" />
          </g>
        </g>

        {/* left arm (viewer's left): the waving arm */}
        <g className="armL">
          <path d="M82 150 Q68 160 74 212" stroke={u('sl')} strokeWidth="25" strokeLinecap="round" fill="none" />
          <g className="foreL">
            <path d="M74 208 Q74 236 73 256" stroke={u('sl')} strokeWidth="21" strokeLinecap="round" fill="none" />
            <path d="M62 250 Q73 254 84 250 L84 258 Q73 262 62 258Z" fill="#e6eaf2" />
            <g className="handL">
              <path d="M63.5 262 Q73 258 83 262 L84 278 Q84 289 74 290 Q64 290 63 279Z" fill={u('skin')} />
              <path d="M62 264 Q54 271 58 282" stroke="#cf9567" strokeWidth="5.4" fill="none" strokeLinecap="round" />
              <g className="fingers" stroke="#c28559" strokeWidth="4.8" strokeLinecap="round" fill="none">
                <path d="M66 285 L64 300" /><path d="M71 287 L70 304" /><path d="M76.5 287 L76.5 304" /><path d="M82 285 L83.5 299" />
              </g>
              <path d="M66 284 q8 3 17 0" stroke="rgba(120,70,40,.25)" strokeWidth="1.2" fill="none" />
            </g>
          </g>
        </g>

        {/* neck */}
        <path d="M118 96 L142 96 L144 124 Q130 134 116 124Z" fill="#c28559" />
        <path d="M118 112 Q130 124 142 112 L144 124 Q130 134 116 124Z" fill="rgba(90,50,28,.4)" />

        {/* head, scaled to human proportion */}
        <g transform="translate(130 108) scale(.93) translate(-130 -108)">
          <g className="head">
            {/* ears */}
            <path d="M105 62 Q97 60 98 72 Q99 82 107 82Z" fill="#c58a5c" />
            <path d="M155 62 Q163 60 162 72 Q161 82 153 82Z" fill="#c58a5c" />
            <path d="M102 66 q-1 6 3 10 M158 66 q1 6 -3 10" stroke="#a46a43" strokeWidth="1.6" fill="none" strokeLinecap="round" />
            {/* face */}
            <path d="M105 60 C105 40 116 32 130 32 C144 32 155 40 155 60 C155 74 153 88 147 97 C142 104 136 108 130 108 C124 108 118 104 113 97 C107 88 105 74 105 60Z" fill={u('skin')} />
            <path d="M105 60 C105 40 116 32 130 32 C144 32 155 40 155 60 C155 74 153 88 147 97 C142 104 136 108 130 108 C124 108 118 104 113 97 C107 88 105 74 105 60Z" fill={u('skinS')} />
            <ellipse cx="114" cy="83" rx="9" ry="6" fill={u('cheek')} />
            <ellipse cx="146" cy="83" rx="9" ry="6" fill={u('cheek')} />
            {/* stubble beard */}
            <path d="M105 70 C105 90 114 106 130 108 C146 106 155 90 155 70 C153 84 147 92 140 94 Q130 90 120 94 C113 92 107 84 105 70Z" fill={u('beard')} />
            <path d="M118 90 Q124 85 130 87 Q136 85 142 90 Q136 93 130 92 Q124 93 118 90Z" fill="#20150e" opacity=".85" />
            <path d="M112 78 C108 90 114 102 124 106 C116 100 112 90 112 78Z" fill="#20150e" opacity=".35" />
            {/* nose */}
            <path d="M130 60 Q127 74 124 79 Q130 83 136 79 Q133 74 130 60Z" fill="rgba(110,64,36,.22)" />
            <path d="M124.5 79 Q130 84 135.5 79" stroke="#8d5532" strokeWidth="1.8" fill="none" strokeLinecap="round" />
            <ellipse cx="126" cy="80" rx="1.6" ry="1" fill="#6f4126" opacity=".7" /><ellipse cx="134" cy="80" rx="1.6" ry="1" fill="#6f4126" opacity=".7" />
            {/* mouth */}
            <path className="smile" d="M121 91 Q130 97 139 91 Q130 94.5 121 91Z" fill="#fbfbfd" />
            <path className="smile" d="M120.5 90.5 Q130 95.5 139.5 90.5" stroke="#6b2f2a" strokeWidth="1.6" fill="none" strokeLinecap="round" />
            <g className="mouth">
              <ellipse cx="130" cy="93" rx="7" ry="5" fill="#34100f" />
              <path d="M124 90.5 Q130 92 136 90.5 L136 92 Q130 93.5 124 92Z" fill="#fbfbfd" />
              <ellipse cx="130" cy="96" rx="4" ry="1.8" fill="#bb4f55" />
            </g>
            {/* eyes */}
            <g className="eyes">
              <path d="M110.5 63 Q118 57.5 125.5 63 Q118 68.5 110.5 63Z" fill="#fff" />
              <path d="M134.5 63 Q142 57.5 149.5 63 Q142 68.5 134.5 63Z" fill="#fff" />
              <g className="pupils">
                <circle cx="118" cy="63" r="3.9" fill={u('iris')} /><circle cx="142" cy="63" r="3.9" fill={u('iris')} />
                <circle cx="118" cy="63" r="1.7" fill="#0b0705" /><circle cx="142" cy="63" r="1.7" fill="#0b0705" />
                <circle cx="119.4" cy="61.6" r="1.1" fill="#fff" /><circle cx="143.4" cy="61.6" r="1.1" fill="#fff" />
              </g>
              <path d="M110 63 Q118 56.6 126 63" stroke="#2a1a12" strokeWidth="1.8" fill="none" strokeLinecap="round" />
              <path d="M134 63 Q142 56.6 150 63" stroke="#2a1a12" strokeWidth="1.8" fill="none" strokeLinecap="round" />
            </g>
            <g className="brows" fill="#1c130e">
              <path d="M108.5 55.5 Q117 49.5 127 53.5 L126.5 56 Q117 53 109.5 58Z" />
              <path d="M133 53.5 Q143 49.5 151.5 55.5 L150.5 58 Q143 53 133.5 56Z" />
            </g>
            {/* glasses */}
            <g stroke="#1b2438" strokeWidth="2.2" fill="rgba(170,205,255,.08)">
              <rect x="107.5" y="55.5" width="21" height="16" rx="6.5" /><rect x="131.5" y="55.5" width="21" height="16" rx="6.5" />
            </g>
            <path d="M128.5 61 Q130 59 131.5 61" stroke="#1b2438" strokeWidth="2" fill="none" />
            <path d="M107.5 61 L102 62 M152.5 61 L158 62" stroke="#1b2438" strokeWidth="2" strokeLinecap="round" />
            <path d="M111 59 L117 57.4 M135 59 L141 57.4" stroke="rgba(255,255,255,.5)" strokeWidth="1.4" strokeLinecap="round" />
            {/* hair */}
            <path d="M103 62 C98 34 116 18 134 20 C154 22 165 40 157 64 C155 52 149 44 140 42 C128 40 112 44 103 62Z" fill={u('hair')} />
            <path d="M106 50 C112 30 138 22 156 40 C146 33 128 35 116 42Z" fill="#33251b" />
            <path d="M121 28 Q134 22 148 30 M114 36 Q126 29 140 34" stroke="rgba(255,255,255,.12)" strokeWidth="1.6" fill="none" strokeLinecap="round" />
            <path d="M103 62 C101 54 104 46 108 42 L110 56Z" fill="#150e09" />
            <path d="M157 64 C160 54 158 46 154 42 L152 56Z" fill="#150e09" />
          </g>
        </g>
      </g>
    </svg>
  );
}
