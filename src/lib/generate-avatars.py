import os

avatars = [
    ('avatar-1.svg', '#1E3A8A', '#3B82F6', 'JN', 'M', '#F1D4B6', '#1E293B', '#1E3A8A'),
    ('avatar-2.svg', '#0F172A', '#475569', 'JP', 'M_SENIOR', '#E8C5A5', '#64748B', '#0F172A'),
    ('avatar-3.svg', '#1D4ED8', '#60A5FA', 'SJ', 'M', '#FCD5B5', '#0F172A', '#2563EB'),
    ('avatar-4.svg', '#831843', '#EC4899', 'CM', 'F', '#EFC39F', '#37181F', '#BE185D'),
    ('avatar-5.svg', '#065F46', '#10B981', 'JP', 'M', '#D8A07A', '#1C1917', '#047857'),
    ('avatar-6.svg', '#1E1B4B', '#6366F1', 'CP', 'M', '#F6D2AF', '#2E1065', '#4338CA'),
    ('avatar-7.svg', '#312E81', '#818CF8', 'AA', 'F', '#FDDFCA', '#451A03', '#4F46E5'),
    ('avatar-8.svg', '#155E75', '#06B6D4', 'LT', 'M', '#E2A980', '#18181B', '#0E7490'),
    ('avatar-9.svg', '#701A75', '#D946EF', 'AN', 'F', '#F9DEC9', '#422006', '#A21CAF'),
    ('avatar-10.svg', '#064E3B', '#34D399', 'AA', 'F', '#F4D0B5', '#262626', '#059669')
]

out_dir = os.path.abspath(r'public/avatars')
os.makedirs(out_dir, exist_ok=True)

for name, bg_start, bg_end, initials, style, skin, hair, suit in avatars:
    is_female = 'F' in style
    is_senior = 'SENIOR' in style
    
    hair_svg = ""
    if is_female:
        hair_svg = f"""
        <path d='M30,55 C25,25 45,15 64,15 C83,15 103,25 98,55 C96,65 98,82 92,85 C85,88 84,72 84,65 C84,40 44,40 44,65 C44,72 43,88 36,85 C30,82 32,65 30,55 Z' fill='{hair}'/>
        <path d='M34,45 C38,30 50,22 64,22 C78,22 90,30 94,45 C86,35 74,32 64,32 C54,32 42,35 34,45 Z' fill='{hair}' opacity='0.7'/>
        """
    elif is_senior:
        hair_svg = f"""
        <path d='M38,40 C40,25 50,20 64,20 C78,20 88,25 90,40 C85,32 76,28 64,28 C52,28 43,32 38,40 Z' fill='{hair}'/>
        <circle cx='53' cy='52' r='8' fill='none' stroke='#94A3B8' stroke-width='2'/>
        <circle cx='75' cy='52' r='8' fill='none' stroke='#94A3B8' stroke-width='2'/>
        <line x1='61' y1='52' x2='67' y2='52' stroke='#94A3B8' stroke-width='2'/>
        """
    else:
        hair_svg = f"""
        <path d='M36,42 C38,24 50,18 64,18 C78,18 90,24 92,42 C85,32 75,27 64,27 C53,27 43,32 36,42 Z' fill='{hair}'/>
        """

    tie_svg = ""
    if not is_female and not is_senior:
        tie_svg = "<polygon points='62,86 66,86 65,108 63,108' fill='#DC2626'/>"
    elif is_senior:
        tie_svg = "<polygon points='62,86 66,86 65,108 63,108' fill='#0284C7'/>"

    svg_content = f"""<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 128 128' width='100%' height='100%'>
  <defs>
    <linearGradient id='bg_{initials}_{name[:7]}' x1='0%' y1='0%' x2='100%' y2='100%'>
      <stop offset='0%' stop-color='{bg_start}'/>
      <stop offset='100%' stop-color='{bg_end}'/>
    </linearGradient>
    <linearGradient id='suit_{initials}_{name[:7]}' x1='0%' y1='0%' x2='0%' y2='100%'>
      <stop offset='0%' stop-color='{suit}'/>
      <stop offset='100%' stop-color='#0F172A'/>
    </linearGradient>
  </defs>
  
  <circle cx='64' cy='64' r='62' fill='url(#bg_{initials}_{name[:7]})' stroke='rgba(255,255,255,0.15)' stroke-width='2'/>
  
  <g>
    {hair_svg if is_female else ''}
    <rect x='54' y='68' width='20' height='16' fill='{skin}' opacity='0.9'/>
    <ellipse cx='64' cy='52' rx='21' ry='25' fill='{skin}'/>
    {hair_svg if not is_female else ''}
    <ellipse cx='54' cy='51' rx='2.2' ry='2' fill='#1E293B'/>
    <ellipse cx='74' cy='51' rx='2.2' ry='2' fill='#1E293B'/>
    <path d='M50,45 Q54,43 58,45' stroke='#334155' stroke-width='1.5' fill='none'/>
    <path d='M70,45 Q74,43 78,45' stroke='#334155' stroke-width='1.5' fill='none'/>
    <path d='M58,62 Q64,67 70,62' stroke='#78350F' stroke-width='1.5' fill='none' stroke-linecap='round'/>
    <path d='M20,126 C20,96 38,82 64,82 C90,82 108,96 108,126 Z' fill='url(#suit_{initials}_{name[:7]})'/>
    <polygon points='54,82 64,102 74,82 68,82 64,92 60,82' fill='#FFFFFF'/>
    {tie_svg}
  </g>
  
  <circle cx='104' cy='104' r='14' fill='#0B132B' stroke='rgba(255,255,255,0.2)' stroke-width='1.5'/>
  <text x='104' y='108' text-anchor='middle' font-family='sans-serif' font-size='9' font-weight='700' fill='#38BDF8'>{initials}</text>
</svg>"""

    file_path = os.path.join(out_dir, name)
    with open(file_path, 'w', encoding='utf-8') as f:
        f.write(svg_content.strip())

print(f'Successfully generated {len(avatars)} corporate avatars.')

