import { InternalDetectionRule } from '../types';
import { emailRule } from './email';
import { macAddressRule } from './mac-address';
import { publicIpRule } from './public-ip';
import { phoneRule } from './phone';
import { idCardRule } from './id-card';
import { passwordRule } from './password';
import { tokenRule } from './token';
import { appSecretRule } from './app-secret';
import { coordinatesRule } from './coordinates';
import { vinRule } from './vin';
import { licensePlateRule } from './license-plate';
import { chineseNameRule } from './chinese-name';

export const allRules: InternalDetectionRule[] = [
  idCardRule,
  passwordRule,
  tokenRule,
  appSecretRule,
  chineseNameRule,
  phoneRule,
  emailRule,
  coordinatesRule,
  publicIpRule,
  macAddressRule,
  vinRule,
  licensePlateRule,
];
