// Hand-drawn icon set, shared between the compass, journal and island directory.
const sun='<circle cx="24" cy="24" r="11" fill="#ffce48"/><path d="M24 3v5m0 32v5M3 24h5m32 0h5M9 9l4 4m22 22 4 4m0-30-4 4M13 35l-4 4" stroke="#df8830" stroke-width="3"/>';
const icons={
 island:'<circle cx="24" cy="24" r="22" fill="#94dfdc" stroke="#fff6ce" stroke-width="2"/><circle cx="33" cy="13" r="6" fill="#ffd259" stroke="none"/><path fill="#55baca" stroke="none" d="M4 29h40Q37 46 24 45T4 29"/><path fill="#ffdc82" d="M8 33Q23 20 40 32Q25 39 8 33Z"/><path fill="#ad683b" d="M25 30Q26 21 19 15Q31 18 29 30Z"/><path fill="#509959" d="M21 15Q6 12 7 23Q12 19 18 18Q11 21 15 27Q17 20 22 18Q27 17 32 22Q34 13 21 15Z"/><path fill="#87c949" d="M21 16Q17 5 10 10Q14 10 21 16Q25 5 32 9Q24 12 21 16"/><path d="M13 38q4 2 7 0m6 2q4 2 8-1" stroke="white"/>',
 about:'<path fill="#ffe1a3" d="M8 22v18h32V22L24 8Z"/><path fill="#ef7951" d="m3 22 18-17q3-2 6 0l18 17-4 4L24 11 7 26Z"/><path fill="#72c4bc" d="M18 40V29a6 6 0 0 1 12 0v11Z"/><circle cx="26" cy="33" r="1.2" fill="#86563d"/><path d="M5 41h38"/>',
 experience:'<path fill="#77c3ac" d="M5 10h38v31H5Z"/><path fill="#fff2c4" d="M24 12Q16 6 4 8v28q12-2 20 3 8-5 20-3V8q-13-2-20 4Z"/><path d="M24 13v25M10 16l8 1m-8 6 8 1m12-7 8-1m-8 8 8-1" stroke="#b78355"/><path fill="#ec7457" d="M31 8v18l4-4 4 3V7Z"/>',
 skills:'<path d="m18 26-9 16m13-16 7 16m-10-7h6" stroke-width="3"/><path fill="#87c5d9" d="m3 21 31-14 6 13L8 31Z"/><path fill="#ffbf5d" d="m28 9 6 14 8-3-6-15Z"/><path d="m13 17 4 10m-9-8 5 11"/><circle fill="#f6bd46" cx="20" cy="26" r="4"/><path fill="#f7bd47" d="m40 28 2 5 5 2-5 2-2 5-2-5-5-2 5-2Z"/>',
 projects:'<path fill="#ffc757" d="M15 14H5q1 14 15 15m13-15h10q-1 14-15 15M22 27v9l-7 5h18l-7-5v-9"/><path fill="#ffd365" d="M12 8h24q0 23-12 23T12 8Z"/><path fill="#fff3bc" stroke="#d08937" d="m24 12 2 5 5 1-4 3 1 5-4-3-4 3 1-5-4-3 5-1Z"/><path d="M11 8h26M13 42h22" stroke-width="3"/>',
 contact:'<rect x="4" y="11" width="40" height="28" rx="4" fill="#ffdfa4"/><path fill="#fff0c6" d="m5 13 19 16 19-16"/><path d="m5 37 13-12m25 12L30 25"/><path fill="#f16f58" d="M24 23q-7-7-8 0 0 4 8 9 8-5 8-9-1-7-8 0Z"/>',
 sun,moon:'<path fill="#7187b1" d="M29 5A19 19 0 1 0 44 29 16 16 0 0 1 29 5Z"/><path fill="#ffd455" d="m35 8 2 5 5 2-5 2-2 5-2-5-5-2 5-2Z"/>',
 outfits:'<path fill="#79c2b7" d="m15 7-12 8 6 10 5-3v19h21V22l5 3 5-10-12-8Q24 18 15 7Z"/><path d="M15 7q9 21 18 0m-19 30h21" stroke="#fff2c6"/><path d="M16 7q8 11 16 0" />',
 sound:'<path fill="#f89a50" d="M16 32V11l23-6v26h-4V14l-15 4v14Z"/><ellipse cx="13" cy="35" rx="7" ry="5" fill="#f69651"/><ellipse cx="32" cy="31" rx="7" ry="5" fill="#f69651"/>',
 quiet:'<path fill="#82beb7" d="M5 18h8L25 9v30L13 30H5Z"/><path stroke-width="4" d="m32 18 11 12m0-12L32 30"/>',
 help:'<path stroke="#895c3c" stroke-width="6" d="M14 16C15 2 39 4 34 18c-2 5-10 5-10 13"/><circle cx="24" cy="40" r="3" fill="#895c3c"/>',
 journal:'<g transform="rotate(-9 24 24)"><rect x="9" y="6" width="32" height="38" rx="5" fill="#e99756"/><rect x="9" y="4" width="30" height="36" rx="4" fill="#ffcd68"/><path d="M14 4v36M6 12h6M6 22h6M6 32h6"/><path fill="#fff8ce" d="m27 11 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z"/></g>',
 map:'<path d="m5 12 12-5 14 5 12-5v30l-12 5-14-5-12 5Z" fill="#ffda80"/><path d="M17 7v30l14 5V12Z" fill="#8cd4b5"/><path fill="#f67756" d="M34 20q-14-15 0-18 14 3 0 18Z"/>',
 jump:'<path stroke-width="5" d="M24 37V9M12 21 24 9l12 12M11 41h26"/>',
 check:'<path stroke="#267f70" stroke-width="6" d="m9 24 10 10L40 13"/>'
};
export const icon=id=>'<svg aria-hidden="true" viewBox="0 0 48 48" stroke="#704731" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" fill="none">'+(icons[id]||icons.island)+'</svg>';
