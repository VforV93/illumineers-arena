import type { ICharacterCard } from './propertyMixins/CharacterProperties';
import type { ILocationCard } from './propertyMixins/LocationProperties';


export type IAttackableCard = ICharacterCard | ILocationCard;
