import { type CSSProperties } from 'react';

export function Brody({className='',pose='wave',style}:{className?:string;pose?:'wave'|'cheer'|'rest';style?:CSSProperties}) {
  return <svg className={className} style={style} viewBox="0 0 330 390" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Brody, your friendly brown-skinned workout coach">
    <ellipse cx="171" cy="372" rx="111" ry="14" fill="#21130C" opacity=".19"/>
    <path d="M113 287L98 353C95 366 108 374 119 370L141 362L155 296" fill="#724027" stroke="#44271D" strokeWidth="5" strokeLinejoin="round"/>
    <path d="M188 296L210 360C214 371 226 373 237 368L252 360L225 282" fill="#724027" stroke="#44271D" strokeWidth="5" strokeLinejoin="round"/>
    <path d="M97 351C85 351 76 360 73 370C70 377 82 380 99 377L128 372C140 369 141 362 135 355L97 351ZM214 353C207 360 210 370 225 375L253 381C270 385 280 380 278 374C275 364 265 360 252 357L214 353Z" fill="#302522" stroke="#211814" strokeWidth="4"/>
    {pose==='rest' ? <>
      <path d="M97 215C63 223 50 246 36 257C23 266 23 283 33 288C48 295 55 279 69 272L112 251" fill="#965937" stroke="#5D311F" strokeWidth="6" strokeLinejoin="round"/>
      <path d="M229 217C266 221 281 243 294 258C303 269 310 283 301 290C288 301 277 281 263 273L219 251" fill="#965937" stroke="#5D311F" strokeWidth="6" strokeLinejoin="round"/>
    </> : <>
      <path d="M101 208C79 212 61 228 51 247L30 273C20 286 23 298 32 303C43 308 52 297 59 285L88 258L113 245" fill="#965937" stroke="#5D311F" strokeWidth="6" strokeLinejoin="round"/>
      {pose==='wave' ? <path d="M224 214C247 209 267 183 277 155L281 118C282 106 295 98 304 105C311 110 309 119 308 124L316 112C324 100 337 108 329 123L309 158C302 198 278 241 235 251" fill="#965937" stroke="#5D311F" strokeWidth="6" strokeLinejoin="round"/> : <path d="M222 216C252 208 270 194 281 166L291 132C295 118 310 115 316 125C322 134 312 147 307 160L304 178C296 226 266 249 231 255" fill="#965937" stroke="#5D311F" strokeWidth="6" strokeLinejoin="round"/>}
    </>}
    <path d="M103 209C123 194 212 195 231 211L241 295C207 314 133 320 93 293L103 209Z" fill="#EEC267" stroke="#65402B" strokeWidth="6" strokeLinejoin="round"/>
    <path d="M130 246C157 253 187 255 218 245" stroke="#B57638" strokeWidth="4" strokeLinecap="round"/>
    <path d="M157 264L169 275L183 263" stroke="#9F632F" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M142 189L141 211C146 225 188 226 194 209L188 187" fill="#965937" stroke="#5D311F" strokeWidth="5"/>
    <path d="M78 92C73 55 93 21 133 19C159 -2 208 9 228 38C252 52 264 88 248 114L231 156L101 153L78 92Z" fill="#30201B" stroke="#241814" strokeWidth="6" strokeLinejoin="round"/>
    <path d="M90 104C79 93 69 101 72 117C74 131 86 139 97 136L90 104ZM239 104C251 93 260 101 257 117C255 131 244 139 233 136L239 104Z" fill="#965937" stroke="#5D311F" strokeWidth="5"/>
    <path d="M90 84C90 45 119 32 164 34C209 34 241 54 241 94L233 139C228 170 199 193 166 196C127 194 103 173 96 144L90 84Z" fill="#A9673D" stroke="#5D311F" strokeWidth="6"/>
    <path d="M90 91C91 62 111 48 137 47C153 68 183 72 207 66C219 77 231 82 241 83C246 51 218 22 178 23C127 15 88 40 82 76L90 91Z" fill="#30201B"/>
    <path d="M107 110C118 102 128 103 136 110M191 109C202 102 213 103 221 110" stroke="#4A2A20" strokeWidth="6" strokeLinecap="round"/>
    <ellipse cx="124" cy="122" rx="5" ry="7" fill="#2B1B17"/><ellipse cx="207" cy="122" rx="5" ry="7" fill="#2B1B17"/>
    <path d="M164 120L157 143C161 148 168 149 173 144" stroke="#784427" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M139 161C152 174 182 174 195 159" stroke="#4B241D" strokeWidth="5" strokeLinecap="round"/>
    <ellipse cx="113" cy="146" rx="13" ry="7" fill="#CB7951" opacity=".65"/><ellipse cx="217" cy="145" rx="13" ry="7" fill="#CB7951" opacity=".65"/>
    <path d="M97 101C90 80 91 51 109 34M216 37C235 46 244 60 246 81" stroke="#4D3026" strokeWidth="5" strokeLinecap="round"/>
  </svg>;
}