// Marks of the sign-in providers, drawn as their guidelines ask: Apple in one colour, Google in its four.
import Svg, { Path } from 'react-native-svg';

export const AppleMark = ({ size = 20, color = '#000000' }: { size?: number; color?: string }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24"><Path fill={color} d="M17.05 12.54c-.03-2.7 2.2-4 2.3-4.06-1.26-1.83-3.2-2.08-3.9-2.11-1.65-.17-3.23.98-4.07.98-.85 0-2.14-.96-3.52-.93-1.8.03-3.48 1.05-4.41 2.67-1.89 3.27-.48 8.1 1.35 10.75.9 1.3 1.96 2.75 3.36 2.7 1.35-.05 1.86-.87 3.5-.87 1.62 0 2.09.87 3.51.84 1.45-.02 2.37-1.32 3.25-2.62 1.03-1.5 1.45-2.95 1.47-3.03-.03-.01-2.82-1.08-2.84-4.32zM14.38 4.6c.74-.9 1.24-2.15 1.1-3.4-1.06.05-2.36.72-3.12 1.61-.68.79-1.29 2.06-1.13 3.28 1.19.09 2.4-.6 3.15-1.49z" /></Svg>
);
export const GoogleMark = ({ size = 20 }: { size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 48 48">
    <Path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
    <Path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
    <Path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
    <Path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
  </Svg>
);
export const MailMark = ({ size = 20, color }: { size?: number; color: string }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round"><Path d="M3 5h18v14H3zM3 6l9 7 9-7" /></Svg>
);
