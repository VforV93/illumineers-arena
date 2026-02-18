import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityType } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: HERE, PIGGY, PIGGY For each item named The Nephews' Piggy Bank you have in play, you pay 2 less to play this character. MONEY EVERYWHERE When you play this character, your other characters gain " — Draw a card" this turn.
export default class DonaldDuckCoinCollector extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '37_JAF',
            internalName: 'donald duck_coin collector',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addDecreaseCostAbility({
            title: '[HERE, PIGGY, PIGGY] For each item named The Nephews\' Piggy Bank you have in play, you pay 2 less to play this character.',
            amount: (_card, player) =>
                player.getPlayItems().filter((item) => item.title === 'The Nephews\' Piggy Bank').length * 2,
        });

        registrar.addWhenPlayedAbility({
            title: '[MONEY EVERYWHERE] When you play this character, your other characters gain "<EXERT> — Draw a card" this turn.',
            immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                target: context.player.getPlayCharacters().filter((card) => card !== context.source),
                effect: AbilityHelper.ongoingEffects.gainAbility({
                    type: AbilityType.Effect,
                    title: '<EXERT> — Draw a card.',
                    cost: AbilityHelper.costs.exhaustSelf(),
                    immediateEffect: AbilityHelper.immediateEffects.draw({ amount: 1 }),
                }),
            })),
        });
    }
}

