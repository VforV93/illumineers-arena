import type { IBaseCard } from './BaseCard';
import type { ICharacterCard } from './propertyMixins/CharacterProperties';


export type IAttackableCard = ICharacterCard | IBaseCard;
