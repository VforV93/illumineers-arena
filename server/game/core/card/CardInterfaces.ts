import type { ZoneName } from '../Constants';
import type { Player } from '../Player';
import type { IBaseCard } from './BaseCard';
import type { ICharacterCard } from './propertyMixins/CharacterProperties';


export type IAttackableCard = ICharacterCard | IBaseCard;

//  TODO: remove completely this as controller does not change in Lorcana
export interface ICardCanChangeControllers {
    takeControl(newController: Player, moveTo?: ZoneName.Play | ZoneName.Inkwell);
}