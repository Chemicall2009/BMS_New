

  // === TVTHEMES_V1 ===
  // Self-contained theme DOM enhancer.
  useEffect(() => {
    const themeId = activeThemeId;
    const root = document.querySelector(`.tv-theme-${themeId}`) as HTMLElement | null;
    if (!root) return;

    // --- Leather: SVG seams, animated via stroke-dashoffset ---
    let seams = root.querySelector('.tv-leather-seams') as Element | null;
    if (themeId === 'leather' && !seams) {
      const markup =
        '<svg xmlns="http://www.w3.org/2000/svg" class="tv-leather-seams" ' +
        'viewBox="0 0 100 100" preserveAspectRatio="none">' +
        '<path d="M2 6 H98 M2 94 H98 M6 2 V98 M94 2 V98"/>' +
        '<path d="M10 10 H90 M10 90 H90"/></svg>';
      const doc  = new DOMParser().parseFromString(markup, 'image/svg+xml');
      const node = document.importNode(doc.documentElement, true);
      root.appendChild(node);
    } else if (themeId !== 'leather' && seams) {
      seams.remove();
    }

    // --- Circuit: scan-highlight current player's row ---
    root.querySelectorAll('.tv-circuit-current-row').forEach(
      (el) => el.classList.remove('tv-circuit-current-row')
    );
    if (themeId === 'circuit') {
      const table = root.querySelector('table');
      const rows  = table ? table.querySelectorAll('tbody tr') : null;
      const idx   = (lane as any)?.currentPlayerIndex ?? (lane as any)?.current_player_index ?? 0;
      const row   = rows && (rows[idx] as HTMLElement | undefined);
      if (row) row.classList.add('tv-circuit-current-row');
    }

    // --- Mechanism: rotating gears near pin-deck ---
    let gears = root.querySelector('.tv-gears') as HTMLElement | null;
    if (themeId === 'mechanism' && !gears) {
      const pd = root.querySelector('.tv-pin-deck, [class*="pin-deck"], [class*="pindeck"]') as HTMLElement | null;
      if (pd) {
        if (getComputedStyle(pd).position === 'static') pd.style.position = 'relative';
        const g = document.createElement('div');
        g.className = 'tv-gears';
        g.innerHTML =
          '<span class="tv-gear tv-gear-a"></span>' +
          '<span class="tv-gear tv-gear-b"></span>' +
          '<span class="tv-gear tv-gear-c"></span>';
        pd.appendChild(g);
      }
    } else if (themeId !== 'mechanism' && gears) {
      gears.remove();
    }
  }, [activeThemeId, (lane as any)?.currentPlayerIndex, (lane as any)?.current_player_index]);
  // === /TVTHEMES_V1 ===
