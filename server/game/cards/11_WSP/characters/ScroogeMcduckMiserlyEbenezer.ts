import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import { CardType } from '../../../core/Constants';

export default class ScroogeMcduckMiserlyEbenezer extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '160_WSP',
            internalName: 'scrooge mcduck_miserly ebenezer'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[BAH, HUMBUG] During your turn, whenever a card is put into your inkwell, chosen character gets -1 <STRENGTH> this turn.',
            when: {
                onCardInked: (event, context) =>
                    event.player === context.player && context.source.owner === context.game.actionPhaseActivePlayer
            },
            targetResolver: {
                cardTypeFilter: CardType.Character,
                immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                    effect: AbilityHelper.ongoingEffects.modifyStats({
                        strength: -1,
                        willpower: 0,
                        lore: 0,
                        moveCost: 0,
                        singerValue: 0
                    })
                })
            }
        });
    }
}
