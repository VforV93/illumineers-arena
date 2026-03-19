import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class HoneyLemonChemicalGenius extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '74_AZS',
            internalName: 'honey lemon_chemical genius',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[HERE\'S THE BEST PART] When you play this character, you may pay 2 <INK_COST> to have each opponent choose and discard a card.',
            optional: true,
            cost: AbilityHelper.costs.abilityActivationResourceCost(2),
            immediateEffect: AbilityHelper.immediateEffects.discardCardsFromOwnHand((context) => ({
                amount: 1,
                target: context.player.opponent,
            })),
        });
    }
}
