import {createVuetify} from 'vuetify';
import {aliases, mdi} from 'vuetify/iconsets/mdi-svg';
import 'vuetify/styles';
import '@/styles/vuetify.css';
import {enableDarkTheme} from "@/states/enableDarkTheme";

const colors = {
  blue: '#2196F3',
  'light-blue': '#03A9F4',
  grey: '#9E9E9E',
  error: '#FF5252',
  info: '#2196F3',
  success: '#4CAF50',
  warning: '#FB8C00',
};

export default createVuetify({
  icons: {
    aliases,
    defaultSet: 'mdi',
    sets: {mdi},
  },
  theme: {
    defaultTheme: enableDarkTheme.value ? 'dark' : 'light',
    themes: {
      dark: {
        dark: true,
        colors: {...colors, background: '#303030', surface: '#424242', toolbar: '#424242', primary: '#2196F3'},
      },
      light: {
        dark: false,
        colors: {...colors, background: '#FAFAFA', surface: '#FFFFFF', toolbar: '#F5F5F5', primary: '#1976D2'},
      },
    },
  },
  defaults: {
    VAlert: {style: 'padding-block: 14px'},
    VAppBar: {color: 'toolbar'},
    VCombobox: {color: 'primary'},
    VDialog: {scrim: '#212121', opacity: 0.46},
    VSwitch: {color: 'primary'},
    VTable: {style: '--v-table-row-height: 48px'},
  },
});
