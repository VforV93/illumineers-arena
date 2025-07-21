import type { ICardWithDamageProperty } from './propertyMixins/Damage';
import type { ICardWithActionAbilities } from './propertyMixins/EffectAbilityRegistration';
import type { ICardWithTriggeredAbilities } from './propertyMixins/TriggeredAbilityRegistration';


// export interface IBaseCard extends ICardWithDamageProperty, ICardWithActionAbilities, ICardWithTriggeredAbilities {
//     get epicActionSpent(): boolean;
// }
export type IBaseCard = ICardWithDamageProperty | ICardWithActionAbilities | ICardWithTriggeredAbilities;
// TODO: rename this to something else, there's no Base in Lorcana!
// Make this Location maybe?
