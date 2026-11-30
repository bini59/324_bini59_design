import { addons } from 'storybook/manager-api';
import { create } from 'storybook/theming/create';

// TOOTHPASTE light palette for the Storybook manager.
const indigo = '#4e60c0';
const surface = '#ffffff';
const border = '#e4e6ea';
const muted = '#66696c';

addons.setConfig({
  theme: create({
    base: 'light',
    brandTitle: 'bini59 Design',
    brandUrl: './',
    brandTarget: '_self',
    colorPrimary: indigo,
    colorSecondary: indigo,
    appBg: '#f1f4f8',
    appContentBg: surface,
    appHoverBg: '#e3eaff',
    appPreviewBg: surface,
    appBorderColor: border,
    textColor: '#191b1d',
    textMutedColor: muted,
    barBg: surface,
    barTextColor: muted,
    barHoverColor: indigo,
    barSelectedColor: indigo,
    inputBg: surface,
    inputBorder: border,
  }),
});
