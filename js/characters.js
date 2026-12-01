/**
 * Farm Stamp Tour - 3D Clay-Style SVG Characters & Props
 * PRD Section 7-2:
 * - guide: 토끼 농장 안내원 (밀짚모자와 멜빵바지)
 * - chick: 병아리 (환영존)
 * - rabbit: 아기 토끼 (토끼 체험장, 당근)
 * - pig: 아기 돼지 (채소 밭, 채소 바구니)
 * - calf: 송아지 (과일 정원, 사과)
 * - sheep: 아기 양 (포토존, 작은 카메라)
 */
(function (global) {
  let uidCounter = 0;
  function uid(prefix) {
    uidCounter += 1;
    return `${prefix}_${uidCounter}`;
  }

  function getCharacterSVG(type, size = 120) {
    const id = uid('clay');
    switch (type) {
      case 'guide':
        return `
        <svg width="${size}" height="${size}" viewBox="0 0 160 160" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <defs>
            <radialGradient id="${id}_fur" cx="40%" cy="35%" r="65%">
              <stop offset="0%" stop-color="#FFFFFF"/>
              <stop offset="70%" stop-color="#F7EFE5"/>
              <stop offset="100%" stop-color="#E6D7C3"/>
            </radialGradient>
            <linearGradient id="${id}_hat" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#FFE699"/>
              <stop offset="100%" stop-color="#E5B85C"/>
            </linearGradient>
            <linearGradient id="${id}_denim" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#7AB8E8"/>
              <stop offset="100%" stop-color="#4D8EC4"/>
            </linearGradient>
          </defs>
          <ellipse cx="80" cy="148" rx="38" ry="8" fill="rgba(59,50,44,0.12)"/>
          <!-- Ears -->
          <ellipse cx="58" cy="34" rx="11" ry="26" transform="rotate(-10 58 34)" fill="url(#${id}_fur)" stroke="#E2D2BE" stroke-width="1.5"/>
          <ellipse cx="58" cy="36" rx="5.5" ry="16" transform="rotate(-10 58 36)" fill="#F9C5C7"/>
          <ellipse cx="102" cy="34" rx="11" ry="26" transform="rotate(10 102 34)" fill="url(#${id}_fur)" stroke="#E2D2BE" stroke-width="1.5"/>
          <ellipse cx="102" cy="36" rx="5.5" ry="16" transform="rotate(10 102 36)" fill="#F9C5C7"/>
          <!-- Body & Overalls -->
          <rect x="52" y="96" width="56" height="44" rx="24" fill="url(#${id}_fur)"/>
          <path d="M54 114 C54 105 106 105 106 114 L104 134 C104 142 56 142 56 134 Z" fill="url(#${id}_denim)"/>
          <rect x="61" y="102" width="9" height="16" rx="4" fill="#5D9ED4"/>
          <rect x="90" y="102" width="9" height="16" rx="4" fill="#5D9ED4"/>
          <circle cx="65.5" cy="114" r="2.5" fill="#FFE699"/>
          <circle cx="94.5" cy="114" r="2.5" fill="#FFE699"/>
          <!-- Arms -->
          <ellipse cx="47" cy="115" rx="9" ry="14" transform="rotate(20 47 115)" fill="url(#${id}_fur)"/>
          <ellipse cx="113" cy="110" rx="9" ry="14" transform="rotate(-35 113 110)" fill="url(#${id}_fur)"/>
          <!-- Feet -->
          <ellipse cx="64" cy="142" rx="12" ry="7" fill="url(#${id}_fur)"/>
          <ellipse cx="96" cy="142" rx="12" ry="7" fill="url(#${id}_fur)"/>
          <!-- Big Round Head -->
          <ellipse cx="80" cy="74" rx="38" ry="33" fill="url(#${id}_fur)"/>
          <!-- Straw Hat -->
          <ellipse cx="80" cy="48" rx="42" ry="10" fill="url(#${id}_hat)"/>
          <path d="M55 46 C55 29 105 29 105 46 Z" fill="url(#${id}_hat)"/>
          <path d="M56 43 Q80 49 104 43" stroke="#E06D53" stroke-width="5" stroke-linecap="round" fill="none"/>
          <!-- Face -->
          <circle cx="66" cy="74" r="3.8" fill="#3B322C"/>
          <circle cx="64.8" cy="72.6" r="1.2" fill="#FFFFFF"/>
          <circle cx="94" cy="74" r="3.8" fill="#3B322C"/>
          <circle cx="92.8" cy="72.6" r="1.2" fill="#FFFFFF"/>
          <ellipse cx="57" cy="81" rx="6" ry="3.5" fill="#F9B8B8" opacity="0.65"/>
          <ellipse cx="103" cy="81" rx="6" ry="3.5" fill="#F9B8B8" opacity="0.65"/>
          <ellipse cx="80" cy="79" rx="4" ry="2.8" fill="#F29F9F"/>
          <path d="M74 84 Q80 89 86 84" stroke="#5A4A42" stroke-width="2.5" stroke-linecap="round" fill="none"/>
        </svg>`;

      case 'chick':
        return `
        <svg width="${size}" height="${size}" viewBox="0 0 140 140" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <defs>
            <radialGradient id="${id}_body" cx="38%" cy="32%" r="68%">
              <stop offset="0%" stop-color="#FFF5B8"/>
              <stop offset="65%" stop-color="#FFE169"/>
              <stop offset="100%" stop-color="#F2BD38"/>
            </radialGradient>
          </defs>
          <ellipse cx="70" cy="126" rx="34" ry="7" fill="rgba(59,50,44,0.12)"/>
          <!-- Tuft -->
          <path d="M68 24 C64 14 74 12 73 23 C79 14 86 19 76 26 Z" fill="#FFE169"/>
          <!-- Feet -->
          <path d="M55 118 L52 125 M55 118 L58 125" stroke="#F08A4B" stroke-width="4" stroke-linecap="round"/>
          <path d="M85 118 L82 125 M85 118 L88 125" stroke="#F08A4B" stroke-width="4" stroke-linecap="round"/>
          <!-- Chubby Body/Head -->
          <ellipse cx="70" cy="76" rx="42" ry="44" fill="url(#${id}_body)"/>
          <!-- Wings -->
          <ellipse cx="28" cy="82" rx="10" ry="16" transform="rotate(18 28 82)" fill="#FAD04C"/>
          <ellipse cx="112" cy="82" rx="10" ry="16" transform="rotate(-18 112 82)" fill="#FAD04C"/>
          <!-- Face -->
          <circle cx="54" cy="68" r="4" fill="#3B322C"/>
          <circle cx="52.8" cy="66.6" r="1.3" fill="#FFFFFF"/>
          <circle cx="86" cy="68" r="4" fill="#3B322C"/>
          <circle cx="84.8" cy="66.6" r="1.3" fill="#FFFFFF"/>
          <ellipse cx="45" cy="76" rx="6" ry="3.5" fill="#F99F8D" opacity="0.6"/>
          <ellipse cx="95" cy="76" rx="6" ry="3.5" fill="#F99F8D" opacity="0.6"/>
          <!-- Beak -->
          <path d="M64 74 Q70 70 76 74 Q70 83 64 74 Z" fill="#F48942"/>
          <!-- Little flower -->
          <circle cx="96" cy="40" r="6" fill="#FF9B85"/>
          <circle cx="96" cy="40" r="2.5" fill="#FFF5B8"/>
        </svg>`;

      case 'rabbit':
        return `
        <svg width="${size}" height="${size}" viewBox="0 0 140 140" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <defs>
            <radialGradient id="${id}_fur" cx="40%" cy="35%" r="65%">
              <stop offset="0%" stop-color="#FFFFFF"/>
              <stop offset="70%" stop-color="#FDEEE9"/>
              <stop offset="100%" stop-color="#ECCFC7"/>
            </radialGradient>
          </defs>
          <ellipse cx="70" cy="126" rx="34" ry="7" fill="rgba(59,50,44,0.12)"/>
          <!-- Ears -->
          <ellipse cx="52" cy="30" rx="10" ry="23" transform="rotate(-8 52 30)" fill="url(#${id}_fur)"/>
          <ellipse cx="52" cy="32" rx="5" ry="14" transform="rotate(-8 52 32)" fill="#F9B8B8"/>
          <ellipse cx="88" cy="30" rx="10" ry="23" transform="rotate(8 88 30)" fill="url(#${id}_fur)"/>
          <ellipse cx="88" cy="32" rx="5" ry="14" transform="rotate(8 88 32)" fill="#F9B8B8"/>
          <!-- Body -->
          <ellipse cx="70" cy="100" rx="26" ry="23" fill="url(#${id}_fur)"/>
          <!-- Head -->
          <ellipse cx="70" cy="64" rx="34" ry="30" fill="url(#${id}_fur)"/>
          <!-- Face -->
          <circle cx="56" cy="63" r="3.6" fill="#3B322C"/>
          <circle cx="54.8" cy="61.6" r="1.2" fill="#FFFFFF"/>
          <circle cx="84" cy="63" r="3.6" fill="#3B322C"/>
          <circle cx="82.8" cy="61.6" r="1.2" fill="#FFFFFF"/>
          <ellipse cx="48" cy="70" rx="5.5" ry="3" fill="#F9B8B8" opacity="0.65"/>
          <ellipse cx="92" cy="70" rx="5.5" ry="3" fill="#F9B8B8" opacity="0.65"/>
          <ellipse cx="70" cy="68" rx="3.5" ry="2.5" fill="#F29F9F"/>
          <path d="M65 73 Q70 77 75 73" stroke="#5A4A42" stroke-width="2.2" stroke-linecap="round" fill="none"/>
          <!-- Carrot -->
          <path d="M88 94 L106 108 L92 114 Z" fill="#F48942"/>
          <path d="M104 106 Q112 100 110 110 Q114 114 104 112" stroke="#62B57D" stroke-width="3" stroke-linecap="round" fill="none"/>
        </svg>`;

      case 'pig':
        return `
        <svg width="${size}" height="${size}" viewBox="0 0 140 140" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <defs>
            <radialGradient id="${id}_skin" cx="38%" cy="32%" r="68%">
              <stop offset="0%" stop-color="#FFE4E6"/>
              <stop offset="68%" stop-color="#FBC2C8"/>
              <stop offset="100%" stop-color="#EAA0A8"/>
            </radialGradient>
          </defs>
          <ellipse cx="70" cy="126" rx="34" ry="7" fill="rgba(59,50,44,0.12)"/>
          <!-- Ears -->
          <ellipse cx="42" cy="40" rx="11" ry="14" transform="rotate(-25 42 40)" fill="#F7AAB3"/>
          <ellipse cx="98" cy="40" rx="11" ry="14" transform="rotate(25 98 40)" fill="#F7AAB3"/>
          <!-- Body -->
          <ellipse cx="70" cy="98" rx="28" ry="24" fill="url(#${id}_skin)"/>
          <!-- Head -->
          <ellipse cx="70" cy="64" rx="35" ry="31" fill="url(#${id}_skin)"/>
          <!-- Snout -->
          <ellipse cx="70" cy="72" rx="13" ry="9" fill="#F79DA7"/>
          <circle cx="65.5" cy="72" r="2.2" fill="#8C4A52"/>
          <circle cx="74.5" cy="72" r="2.2" fill="#8C4A52"/>
          <!-- Eyes -->
          <circle cx="53" cy="59" r="3.6" fill="#3B322C"/>
          <circle cx="51.8" cy="57.6" r="1.2" fill="#FFFFFF"/>
          <circle cx="87" cy="59" r="3.6" fill="#3B322C"/>
          <circle cx="85.8" cy="57.6" r="1.2" fill="#FFFFFF"/>
          <!-- Veggie Basket -->
          <rect x="48" y="102" width="44" height="20" rx="8" fill="#D59A62"/>
          <circle cx="60" cy="100" r="8" fill="#62B57D"/>
          <circle cx="72" cy="98" r="9" fill="#77C98E"/>
          <circle cx="82" cy="101" r="7" fill="#F48942"/>
        </svg>`;

      case 'calf':
        return `
        <svg width="${size}" height="${size}" viewBox="0 0 140 140" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <defs>
            <radialGradient id="${id}_fur" cx="40%" cy="35%" r="68%">
              <stop offset="0%" stop-color="#FFFFFF"/>
              <stop offset="70%" stop-color="#F7F1E8"/>
              <stop offset="100%" stop-color="#E3D7C5"/>
            </radialGradient>
          </defs>
          <ellipse cx="70" cy="126" rx="34" ry="7" fill="rgba(59,50,44,0.12)"/>
          <!-- Horns -->
          <path d="M46 38 Q42 26 52 32" stroke="#E5C07B" stroke-width="6" stroke-linecap="round" fill="none"/>
          <path d="M94 38 Q98 26 88 32" stroke="#E5C07B" stroke-width="6" stroke-linecap="round" fill="none"/>
          <!-- Ears -->
          <ellipse cx="34" cy="54" rx="12" ry="7" transform="rotate(-15 34 54)" fill="#6D584B"/>
          <ellipse cx="106" cy="54" rx="12" ry="7" transform="rotate(15 106 54)" fill="url(#${id}_fur)"/>
          <!-- Body -->
          <ellipse cx="70" cy="99" rx="28" ry="23" fill="url(#${id}_fur)"/>
          <ellipse cx="82" cy="100" rx="10" ry="8" fill="#6D584B"/>
          <!-- Head -->
          <ellipse cx="70" cy="64" rx="34" ry="30" fill="url(#${id}_fur)"/>
          <path d="M40 46 Q56 36 62 52 Q52 60 39 54 Z" fill="#6D584B"/>
          <!-- Muzzle -->
          <ellipse cx="70" cy="76" rx="18" ry="12" fill="#F9D5CE"/>
          <circle cx="63" cy="75" r="2" fill="#8C5E58"/>
          <circle cx="77" cy="75" r="2" fill="#8C5E58"/>
          <path d="M65 81 Q70 85 75 81" stroke="#8C5E58" stroke-width="2" stroke-linecap="round" fill="none"/>
          <!-- Eyes -->
          <circle cx="54" cy="58" r="3.6" fill="#3B322C"/>
          <circle cx="52.8" cy="56.6" r="1.2" fill="#FFFFFF"/>
          <circle cx="86" cy="58" r="3.6" fill="#3B322C"/>
          <circle cx="84.8" cy="56.6" r="1.2" fill="#FFFFFF"/>
          <!-- Apple -->
          <circle cx="98" cy="108" r="10" fill="#E95D5D"/>
          <path d="M98 98 Q101 92 105 94" stroke="#62B57D" stroke-width="3" stroke-linecap="round" fill="none"/>
        </svg>`;

      case 'sheep':
      default:
        return `
        <svg width="${size}" height="${size}" viewBox="0 0 140 140" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <defs>
            <radialGradient id="${id}_wool" cx="40%" cy="35%" r="70%">
              <stop offset="0%" stop-color="#FFFFFF"/>
              <stop offset="75%" stop-color="#F4F1EA"/>
              <stop offset="100%" stop-color="#E2DDD2"/>
            </radialGradient>
          </defs>
          <ellipse cx="70" cy="126" rx="34" ry="7" fill="rgba(59,50,44,0.12)"/>
          <!-- Fluffy Wool Body -->
          <circle cx="52" cy="94" r="20" fill="url(#${id}_wool)"/>
          <circle cx="88" cy="94" r="20" fill="url(#${id}_wool)"/>
          <circle cx="70" cy="102" r="22" fill="url(#${id}_wool)"/>
          <!-- Ears -->
          <ellipse cx="36" cy="60" rx="11" ry="6" transform="rotate(-20 36 60)" fill="#F3D6C4"/>
          <ellipse cx="104" cy="60" rx="11" ry="6" transform="rotate(20 104 60)" fill="#F3D6C4"/>
          <!-- Head -->
          <ellipse cx="70" cy="64" rx="28" ry="26" fill="#FCE5D4"/>
          <!-- Top Fluffy Wool -->
          <circle cx="56" cy="40" r="13" fill="url(#${id}_wool)"/>
          <circle cx="70" cy="36" r="14" fill="url(#${id}_wool)"/>
          <circle cx="84" cy="40" r="13" fill="url(#${id}_wool)"/>
          <!-- Face -->
          <circle cx="58" cy="64" r="3.6" fill="#3B322C"/>
          <circle cx="56.8" cy="62.6" r="1.2" fill="#FFFFFF"/>
          <circle cx="82" cy="64" r="3.6" fill="#3B322C"/>
          <circle cx="80.8" cy="62.6" r="1.2" fill="#FFFFFF"/>
          <ellipse cx="50" cy="71" rx="5" ry="3" fill="#F9B8B8" opacity="0.65"/>
          <ellipse cx="90" cy="71" rx="5" ry="3" fill="#F9B8B8" opacity="0.65"/>
          <path d="M65 73 Q70 77 75 73" stroke="#5A4A42" stroke-width="2.2" stroke-linecap="round" fill="none"/>
          <!-- Mini Camera -->
          <rect x="78" y="96" width="26" height="19" rx="5" fill="#7AB8E8"/>
          <circle cx="91" cy="105.5" r="5.5" fill="#FFFFFF"/>
          <circle cx="91" cy="105.5" r="3" fill="#3B322C"/>
        </svg>`;
    }
  }

  function getGiftBoxSVG(size = 110) {
    return `
    <svg width="${size}" height="${size}" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <ellipse cx="60" cy="108" rx="36" ry="7" fill="rgba(59,50,44,0.14)"/>
      <rect x="24" y="48" width="72" height="54" rx="12" fill="#FF9B85"/>
      <rect x="53" y="48" width="14" height="54" fill="#FFE794"/>
      <rect x="18" y="34" width="84" height="20" rx="9" fill="#FF856B"/>
      <rect x="53" y="34" width="14" height="20" fill="#FFE794"/>
      <path d="M60 34 C44 16 32 28 48 34 Z" fill="#FFE794"/>
      <path d="M60 34 C76 16 88 28 72 34 Z" fill="#FFE794"/>
      <circle cx="60" cy="34" r="6" fill="#F6C343"/>
    </svg>`;
  }

  function getFarmScenerySVG() {
    return `
    <svg class="farm-scenery-svg" viewBox="0 0 420 130" fill="none" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none" aria-hidden="true">
      <!-- Clouds -->
      <g fill="#FFFFFF" opacity="0.88">
        <circle cx="58" cy="32" r="14"/><circle cx="74" cy="28" r="18"/><circle cx="92" cy="34" r="12"/>
        <circle cx="322" cy="26" r="12"/><circle cx="338" cy="22" r="16"/><circle cx="354" cy="28" r="11"/>
      </g>
      <!-- Sun -->
      <circle cx="210" cy="34" r="18" fill="#FFE794"/>
      <!-- Back Hills -->
      <path d="M0 102 Q105 58 220 96 Q320 62 420 94 L420 130 L0 130 Z" fill="#CFE9B4"/>
      <!-- Small Barn -->
      <g transform="translate(295, 52)">
        <rect x="8" y="20" width="44" height="32" rx="4" fill="#F2846B"/>
        <path d="M2 22 L30 2 L58 22 Z" fill="#D45D44"/>
        <rect x="22" y="30" width="16" height="22" rx="3" fill="#FFFDF6"/>
        <path d="M22 30 L38 52 M38 30 L22 52" stroke="#D45D44" stroke-width="2"/>
      </g>
      <!-- Trees -->
      <g transform="translate(38, 56)">
        <rect x="13" y="26" width="8" height="22" rx="4" fill="#B87B4B"/>
        <circle cx="17" cy="20" r="16" fill="#77C98E"/>
      </g>
      <!-- Front Meadow -->
      <path d="M0 112 Q140 84 260 108 Q350 92 420 106 L420 130 L0 130 Z" fill="#BFE6C8"/>
      <!-- Flowers -->
      <circle cx="96" cy="112" r="4" fill="#FFE794"/>
      <circle cx="152" cy="105" r="4" fill="#FF9B85"/>
      <circle cx="268" cy="114" r="4" fill="#FFE794"/>
    </svg>`;
  }

  global.FarmCharacters = {
    getCharacterSVG,
    getGiftBoxSVG,
    getFarmScenerySVG,
  };
})(window);
