import type { ICardDataJson } from '../../../utils/cardData/CardDataInterfaces';
import type { ActionAbility } from '../ability/ActionAbility';
import type { Player } from '../Player';
import { PlayableCard } from './baseClasses/PlayableCard';
import { WithCost } from './propertyMixins/Cost';
import { WithStandardAbilitySetup } from './propertyMixins/StandardAbilitySetup';


const CharacterCardParent = WithCost(WithStandardAbilitySetup(PlayableCard));


export class CharacterCard extends CharacterCardParent {
    private _eventAbility: ActionAbility;  // EventAbility;

    public constructor(owner: Player, cardData: ICardDataJson) {
        super(owner, cardData);
        // Contract.assertEqual(this.printedType, CardType.Character);

        // Contract.assertFalse(this.hasImplementationFile && !this._eventAbility, 'Event card\'s ability was not initialized');

        // currently the only constant abilities an event card can have are those that reduce cost, which are always active regardless of zone
        for (const constantAbility of this.constantAbilities) {
            constantAbility.registeredEffects = this.addEffectToEngine(constantAbility);
        }
    }
}