import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { EventName, KeywordName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: A GREATER PURPOSE During your turn, whenever a card is put into your inkwell, this character gains Resist +1 until the start of your next turn. (Damage dealt to them is reduced by 1.)

export default class RayaGuidanceSeeker extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '186_ARI',
            internalName: 'raya_guidance seeker',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[A GREATER PURPOSE] During your turn, whenever a card is put into your inkwell, this character gains Resist +1 until the start of your next turn.',
            when: {
                [EventName.OnCardInked]: (event, context) =>
                    event.player === context.player && context.source.owner === context.game.actionPhaseActivePlayer
            },
            immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn((context) => ({
                targetPlayer: context.source.controller,
                target: context.source,
                effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Resist, amount: 1 })
            }))
        });
    }
}
