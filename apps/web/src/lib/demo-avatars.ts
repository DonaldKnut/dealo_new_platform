/** Shared Cloudinary headshots for marketing / demo UI. Balance male & female use. */

export type DemoAvatar = {
  id: string;
  src: string;
  gender: 'female' | 'male';
  alt: string;
};

const BASE = 'https://res.cloudinary.com/dyaetoldv/image/upload';

export const DEMO_AVATARS = {
  // Female
  travelling: {
    id: 'travelling',
    src: `${BASE}/v1795455257/travelling_stuff_bf2blo.jpg`,
    gender: 'female',
    alt: 'Professional woman with braided hair',
  },
  afro: {
    id: 'afro',
    src: `${BASE}/v1795455257/AFRO_4C__BEAUTY_gxlmfj.jpg`,
    gender: 'female',
    alt: 'Professional woman with natural afro',
  },
  modelling: {
    id: 'modelling',
    src: `${BASE}/v1795455257/modelling_uuhsqe.jpg`,
    gender: 'female',
    alt: 'Professional woman in studio portrait',
  },
  zd9uyt: {
    id: 'zd9uyt',
    src: `${BASE}/v1795455257/1044061126124722011_zd9uyt.jpg`,
    gender: 'female',
    alt: 'Professional woman in striped top',
  },
  pidxae: {
    id: 'pidxae',
    src: `${BASE}/v1795455256/690458186664825825_pidxae.jpg`,
    gender: 'female',
    alt: 'Smiling professional woman in magenta blouse',
  },
  pkfexc: {
    id: 'pkfexc',
    src: `${BASE}/v1795455256/665618019958199145_pkfexc.jpg`,
    gender: 'female',
    alt: 'Professional woman portrait',
  },
  happySunday: {
    id: 'happySunday',
    src: `${BASE}/v1795455256/Happy_Sunday_my_Beauties___Which_side_are_you_gwbdzo.jpg`,
    gender: 'female',
    alt: 'Professional woman with sleek bun',
  },
  portraitEdit: {
    id: 'portraitEdit',
    src: `${BASE}/v1795455257/Photography_Editing_Portrait_ideas_photo_poses_editing_before-and-after_and_AI_image_prompts__aoqbje.jpg`,
    gender: 'female',
    alt: 'Professional woman with short natural hair',
  },
  // Male
  ncMan: {
    id: 'ncMan',
    src: `${BASE}/v1795455256/NC_man_spent_11_1_2_years_incarcerated__Now_he_s____uky92w.jpg`,
    gender: 'male',
    alt: 'Professional man with short curly hair',
  },
  dg9ctk: {
    id: 'dg9ctk',
    src: `${BASE}/v1795455257/99_99_of_relationships_are_transactional_nowadays_dg9ctk.jpg`,
    gender: 'male',
    alt: 'Professional man in mauve top',
  },
  download64: {
    id: 'download64',
    src: `${BASE}/v1795455262/download_64_kysahp.jpg`,
    gender: 'male',
    alt: 'Professional man in navy polo',
  },
  download63: {
    id: 'download63',
    src: `${BASE}/v1795455262/download_63_fmccpa.jpg`,
    gender: 'male',
    alt: 'Professional man in striped polo',
  },
  passport: {
    id: 'passport',
    src: `${BASE}/v1795455262/Passport_xryai7.jpg`,
    gender: 'male',
    alt: 'Professional man in navy suit',
  },
} as const satisfies Record<string, DemoAvatar>;

export type DemoAvatarId = keyof typeof DEMO_AVATARS;

/** Named personas used across homepage / marketing demos */
export const DEMO_PERSONAS = {
  chiamaka: { name: 'Chiamaka O.', firstName: 'Chiamaka', avatar: DEMO_AVATARS.afro.src, gender: 'female' as const },
  funke: { name: 'Funke A.', firstName: 'Funke', avatar: DEMO_AVATARS.happySunday.src, gender: 'female' as const },
  zainab: { name: 'Zainab M.', firstName: 'Zainab', avatar: DEMO_AVATARS.zd9uyt.src, gender: 'female' as const },
  adaeze: { name: 'Adaeze K.', firstName: 'Adaeze', avatar: DEMO_AVATARS.pidxae.src, gender: 'female' as const },
  amina: { name: 'Amina R.', firstName: 'Amina', avatar: DEMO_AVATARS.modelling.src, gender: 'female' as const },
  blessing: { name: 'Blessing T.', firstName: 'Blessing', avatar: DEMO_AVATARS.travelling.src, gender: 'female' as const },
  ngozi: { name: 'Ngozi E.', firstName: 'Ngozi', avatar: DEMO_AVATARS.portraitEdit.src, gender: 'female' as const },
  yetunde: { name: 'Yetunde S.', firstName: 'Yetunde', avatar: DEMO_AVATARS.pkfexc.src, gender: 'female' as const },
  ibrahim: { name: 'Ibrahim S.', firstName: 'Ibrahim', avatar: DEMO_AVATARS.passport.src, gender: 'male' as const },
  tunde: { name: 'Tunde B.', firstName: 'Tunde', avatar: DEMO_AVATARS.download64.src, gender: 'male' as const },
  kunle: { name: 'Kunle E.', firstName: 'Kunle', avatar: DEMO_AVATARS.ncMan.src, gender: 'male' as const },
  chukwudi: { name: 'Chukwudi E.', firstName: 'Chukwudi', avatar: DEMO_AVATARS.download63.src, gender: 'male' as const },
  musa: { name: 'Musa A.', firstName: 'Musa', avatar: DEMO_AVATARS.dg9ctk.src, gender: 'male' as const },
} as const;

export type DemoPersonaId = keyof typeof DEMO_PERSONAS;

export const FEMALE_DEMO_AVATARS = Object.values(DEMO_AVATARS).filter((a) => a.gender === 'female');
export const MALE_DEMO_AVATARS = Object.values(DEMO_AVATARS).filter((a) => a.gender === 'male');

export function demoAvatar(id: DemoAvatarId) {
  return DEMO_AVATARS[id].src;
}

export function demoPersona(id: DemoPersonaId) {
  return DEMO_PERSONAS[id];
}
