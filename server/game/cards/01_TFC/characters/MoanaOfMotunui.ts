import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction, Subtype } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class MoanaOfMotunui extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '14_TFC',
            internalName: 'moana_of motunui',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[WE CAN FIX IT] Whenever this character quests, you may ready your other Princess characters. They can\'t quest for the rest of this turn.',
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.sequential([
                AbilityHelper.immediateEffects.ready((context) => ({
                    target: context.player.getPlayCharacters({
                        condition: (card) => card !== context.source && card.hasSomeSubtype(Subtype.Princess)
                    })
                })),
                AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                    target: context.player.getPlayCharacters({
                        condition: (card) => card !== context.source && card.hasSomeSubtype(Subtype.Princess)
                    }),
                    effect: AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.Quest })
                }))
            ])
        });
    }
}
