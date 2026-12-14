export const routes = {
  caseStudy: '/case-study',
  pawmemo: '/pawmemo',
  prototype: '/prototype',
  admin: '/admin',
} as const;

export const adminViews = ['policy', 'aigc', 'exceptions'] as const;
export type AdminView = (typeof adminViews)[number];
