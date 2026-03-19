import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class TiggerInTheCrowsNest extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '126_AZS',
            internalName: 'tigger_in the crow\'s nest',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[SWASH YOUR BUCKLES] Whenever you play an action, this character gets +1 <STRENGTH> and +1 <LORE> this turn.',
            when: {
                onCardPlayed: (event, context) =>
                    event.card.isAction() && event.player === context.source.owner,
            },
            immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                target: context.source,
                effect: AbilityHelper.ongoingEffects.modifyStats({
                    strength: 1,
                    willpower: 0,
                    lore: 1,
                    moveCost: 0,
                    singerValue: 0,
                }),
            })),
        });
    }
}
