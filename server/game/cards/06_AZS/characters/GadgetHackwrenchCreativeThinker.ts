import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class GadgetHackwrenchCreativeThinker extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '139_AZS',
            internalName: 'gadget hackwrench_creative thinker',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[BRAINSTORM] Whenever you play an item, this character gets +1 <STRENGTH> this turn.',
            when: {
                onCardPlayed: (event, context) =>
                    event.card.isItem() && event.player === context.source.owner,
            },
            immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                target: context.source,
                effect: AbilityHelper.ongoingEffects.modifyStats({
                    strength: 1,
                    willpower: 0,
                    lore: 0,
                    moveCost: 0,
                    singerValue: 0,
                }),
            })),
        });
    }
}
