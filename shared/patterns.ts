/**
 * /shared/patterns.ts
 * Padrões SVG temáticos de fundo aplicados aos cards de todos os 5 modelos.
 * Mantém o mesmo padrão geométrico e escala usados no modelo Árabe (fill: none, traço 1px, opacidade 0.06–0.12).
 */
import type { ThemeModel } from '../client/types.ts';

export const CARD_PATTERN_BY_THEME: Record<ThemeModel, string> = {
  japones:
    `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='24' viewBox='0 0 40 24'%3E%3Cpath d='M-0.3 16.0A20 20 0 0 1 16.2 24.2 M-0.3 21.5A14.5 14.5 0 0 1 8.7 24.4 M23.8 24.2A20 20 0 0 1 40.3 16.0 M31.3 24.4A14.5 14.5 0 0 1 40.3 21.5 M1.7 15.9A20 20 0 0 1 38.3 15.9 M7.2 17.2A14.5 14.5 0 0 1 32.8 17.2 M12.0 19.9A9 9 0 0 1 28.0 19.9 M15.8 -0.3A20 20 0 0 1 18.3 3.9 M7.5 -0.4A14.5 14.5 0 0 1 12.8 5.2 M-0.5 3.0A9 9 0 0 1 8.0 7.9 M21.7 3.9A20 20 0 0 1 24.2 -0.3 M27.2 5.2A14.5 14.5 0 0 1 32.5 -0.4 M32.0 7.9A9 9 0 0 1 40.5 3.0' fill='none' stroke='%23d4af37' stroke-width='1' stroke-opacity='0.085' stroke-linecap='round'/%3E%3C/svg%3E")`,
  brasileiro:
    `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='48' height='48' viewBox='0 0 48 48'%3E%3Cg fill='none' stroke='%23facc15' stroke-width='1' stroke-opacity='0.085' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M7 25Q15 16 24 8 M11 21Q7 15 9 10 M15 17Q12 11 15 7 M19 13Q17 8 20 6 M12 21Q18 22 22 18 M16 17Q22 17 25 13 M20 13Q24 12 26 9'/%3E%3Cpath d='M28 42Q35 34 42 26 M32 37Q28 31 30 27 M36 33Q33 27 36 24 M33 37Q39 38 43 35 M37 33Q42 33 44 30'/%3E%3Cpath d='M38 6L41 10L38 14L35 10Z M7 39Q11 33 15 37Q11 43 7 39Z'/%3E%3C/g%3E%3C/svg%3E")`,
  arabe:
    `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='36' height='36' viewBox='0 0 36 36'%3E%3Cpath d='M18 0L22 14L36 18L22 22L18 36L14 22L0 18L14 14Z' fill='none' stroke='%23d4a338' stroke-opacity='0.06'/%3E%3C/svg%3E")`,
  neutro:
    `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 40 40'%3E%3Cg fill='none' stroke='%231d4ed8' stroke-width='1' stroke-opacity='0.075' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M20 0L40 20L20 40L0 20Z M20 8Q25 15 32 20Q25 25 20 32Q15 25 8 20Q15 15 20 8Z M0 6L6 0 M34 0L40 6 M40 34L34 40 M6 40L0 34'/%3E%3Ccircle cx='20' cy='20' r='2.5'/%3E%3C/g%3E%3C/svg%3E")`,
  'bar-hamburgueria':
    `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='48' height='48' viewBox='0 0 48 48'%3E%3Cg fill='none' stroke='%23ff5a1f' stroke-width='1' stroke-opacity='0.09' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M12 5L13.8 10.2L19 12L13.8 13.8L12 19L10.2 13.8L5 12L10.2 10.2Z'/%3E%3Cpath d='M37 5L31.5 12.5L35.5 12.5L34.5 19L40.5 11.2L36.5 11.2Z'/%3E%3Cpath d='M12 29C14.5 32 16.5 34.2 16.5 37A4.5 4.5 0 1 1 7.5 37C7.5 34.5 9.2 32.8 10.2 31.2C10.4 33 11.4 33.6 12 29Z'/%3E%3Cpath d='M36 29.2L37.8 30.8L40.2 30.2L40.8 32.6L42.8 34.2L41.8 36.4L42.8 38.6L40.8 40.2L40.2 42.4L37.8 41.8L36 43.2L34.2 41.8L31.8 42.4L31.2 40.2L29.2 38.6L30.2 36.4L29.2 34.2L31.2 32.6L31.8 30.2L34.2 30.8Z'/%3E%3Ccircle cx='36' cy='36.2' r='3'/%3E%3C/g%3E%3C/svg%3E")`,
};
