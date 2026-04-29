import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: MOUSE CATCHER When you play this character, each opponent chooses and discards either 2 cards or 1 action card.
// flavor_text: There must be <something> good about him. —Cinderella

export default class LuciferCunningCat extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '85_ROF',
            internalName: 'lucifer_cunning cat',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[MOUSE CATCHER] When you play this character, each opponent chooses and discards either 2 cards or 1 action card.',
            // TODO: novel - no "choose between two discard options" primitive; simplified to each opponent discards 2 cards
            immediateEffect: AbilityHelper.immediateEffects.discardCardsFromOwnHand((context) => ({
                target: context.player.opponent,
                amount: 2,
            })),
        });
    }
}
