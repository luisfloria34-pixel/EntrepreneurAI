import Svg, { Circle, Path } from 'react-native-svg';
import { C, Silver } from './ui';

export const Face = ({ size = 168 }: { size?: number }) => (
  <Silver style={{ width: size, height: size, borderRadius: size / 2, alignItems: 'center', justifyContent: 'center', alignSelf: 'center' }}>
    <Svg width={size * 0.65} height={size * 0.65} viewBox="0 0 100 100">
      <Circle cx={33} cy={40} r={9} fill={C.ink} /><Circle cx={67} cy={40} r={9} fill={C.ink} />
      <Path d="M26 63 Q50 86 74 63" stroke={C.ink} strokeWidth={8} fill="none" strokeLinecap="round" />
    </Svg>
  </Silver>
);

